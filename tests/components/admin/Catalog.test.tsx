import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ saveProduct: vi.fn(), deleteProduct: vi.fn(), adjustStock: vi.fn(), saveOffer: vi.fn(), push: vi.fn() }));
vi.mock("@/lib/admin/actions/catalog", () => h);
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: h.push, refresh: vi.fn() }) }));

import { EMPTY_PRODUCT, ProductForm } from "@/components/admin/ProductForm";
import { OfferForm } from "@/components/admin/OfferForm";
import { StockButton } from "@/components/admin/StockButton";
import type { AdminProduct, StockRow } from "@/lib/admin/catalog";

beforeEach(() => Object.values(h).forEach((f) => f.mockReset().mockResolvedValue({ ok: true, data: {} })));
const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("ProductForm", () => {
  const categories = [{ id: "c", name: "ছাতা" }];
  it("keeps what was typed when the server refuses, and shows the reason under the field", async () => {
    h.saveProduct.mockResolvedValue({ ok: false, error: "x", fields: { slug: "আগে ব্যবহার হয়েছে" } });
    render(<ProductForm initial={EMPTY_PRODUCT} categories={categories} />);
    type("নাম", "লাল ছাতা");
    fireEvent.click(screen.getByRole("button", { name: "সেভ করুন" }));
    expect(await screen.findByText("আগে ব্যবহার হয়েছে")).toBeInTheDocument();
    expect(screen.getByLabelText("নাম")).toHaveValue("লাল ছাতা");
    expect(h.push).not.toHaveBeenCalled();
  });
  it("starts the first colour with the price already typed, and puts pictures in order with the arrows", async () => {
    render(<ProductForm initial={{ ...EMPTY_PRODUCT, images: ["/a.jpg", "/b.jpg"] }} categories={categories} />);
    type("দাম (৳)", "500");
    fireEvent.click(screen.getByRole("radio", { name: "রং আছে" }));
    expect(screen.getByLabelText("দাম (৳)")).toHaveValue("500");
    fireEvent.click(screen.getByRole("button", { name: "ছবি 2 আগে নিন" }));
    fireEvent.click(screen.getByRole("button", { name: "সেভ করুন" }));
    await waitFor(() => expect(h.push).toHaveBeenCalledWith("/admin/products"));
    expect(h.saveProduct.mock.calls[0][0]).toMatchObject({ variantType: "color", images: ["/b.jpg", "/a.jpg"], variants: [{ price: "500" }] });
  });
});

describe("saving twice", () => {
  const button = () => screen.getByRole("button", { name: "সেভ করুন" });
  it("sends the same new id again after a lost reply, and stays closed once saved", async () => {
    h.saveProduct.mockRejectedValueOnce(new Error("offline"));
    render(<ProductForm initial={EMPTY_PRODUCT} categories={[]} />);
    fireEvent.click(button());
    await waitFor(() => expect(h.saveProduct).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(button()).toBeEnabled());
    fireEvent.click(button());
    await waitFor(() => expect(h.push).toHaveBeenCalled());
    expect(button()).toBeDisabled();
    const [a, b] = h.saveProduct.mock.calls.map((c) => c[0].newId);
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
    expect(b).toBe(a);
  });
  it("sends the same stock change under one key, and a different one under a new key", async () => {
    h.adjustStock.mockRejectedValue(new Error("offline"));
    render(<StockButton row={{ productId: "p", variantId: null, name: "ছাতা", label: null, image: "", category: "", stock: 4, lowAt: 5, price: 100, visible: true, sold: 0 }} />);
    fireEvent.click(screen.getByRole("button", { name: /স্টক বদলান/ }));
    const send = async (n: number) => { await waitFor(() => expect(button()).toBeEnabled()); fireEvent.click(button()); await waitFor(() => expect(h.adjustStock).toHaveBeenCalledTimes(n)); };
    type("কয়টি", "5");
    await send(1);
    await send(2);
    await waitFor(() => expect(button()).toBeEnabled());
    type("কয়টি", "6");
    await send(3);
    const keys = h.adjustStock.mock.calls.map((c) => c[0].key);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });
});

describe("StockButton", () => {
  const row: StockRow = { productId: "p", variantId: "v", name: "ছাতা", label: "কালো", image: "", category: "ছাতা", stock: 4, lowAt: 5, price: 100, visible: true, sold: 0 };
  it("shows the stock that will result, and does not allow removing more than there is", async () => {
    render(<StockButton row={row} />);
    fireEvent.click(screen.getByRole("button", { name: /স্টক বদলান/ }));
    const save = () => screen.getByRole("button", { name: "সেভ করুন" });
    expect(save()).toBeDisabled();
    type("কয়টি", "৬");
    expect(screen.getByText("নতুন স্টক হবে 10টি")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "কমান" }));
    expect(save()).toBeDisabled();
    type("কয়টি", "3");
    fireEvent.click(save());
    await waitFor(() => expect(h.adjustStock).toHaveBeenCalledWith({ productId: "p", variantId: "v", mode: "remove", qty: "3", seen: 4, reason: "damage", note: "", key: expect.any(String) }));
  });
});

describe("OfferForm", () => {
  const p = (id: string, name: string, price: number): AdminProduct => ({ id, slug: id, name, image: "", categoryId: "c", category: "ক", price, priceNow: price, low: false, stock: 1, variants: 0, visible: true, offer: null });
  it("previews the new price, and sends the times as shown in Dhaka", async () => {
    render(<OfferForm products={[p("a", "মধু", 500), p("b", "আতর", 300)]} selected={["a"]} now={Date.parse("2026-12-15T04:00:00Z")} />);
    type("কত শতাংশ", "20");
    expect(within(screen.getByText("মধু").closest("label")!).getByText("৳400")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "24 ঘণ্টা" }));
    fireEvent.click(screen.getByRole("button", { name: "অফার সেভ করুন" }));
    await waitFor(() => expect(h.saveOffer).toHaveBeenCalledWith({ products: ["a"], kind: "percent", value: "20", starts: "2026-12-15T10:00", ends: "2026-12-16T10:00", countdown: true }));
  });
});
