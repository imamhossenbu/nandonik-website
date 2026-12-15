import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ saveProduct: vi.fn(), deleteProduct: vi.fn(), adjustStock: vi.fn(), saveOffer: vi.fn(), addToOptionSet: vi.fn(), push: vi.fn() }));
vi.mock("@/lib/admin/actions/catalog", () => h);
vi.mock("@/lib/admin/actions/options", () => ({ addToOptionSet: h.addToOptionSet }));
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
  const sets = [
    { id: "s1", kind: "size" as const, name: "জামা", items: ["S", "M", "L"].map((name) => ({ name, hex: null })) },
    { id: "c1", kind: "color" as const, name: "রং", items: [{ name: "কালো", hex: "#111827" }, { name: "সাদা", hex: "#ffffff" }] },
  ];
  const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
  const save = async () => { tap("সেভ করুন"); await waitFor(() => expect(h.push).toHaveBeenCalledWith("/admin/products")); return h.saveProduct.mock.calls[0][0]; };

  it("starts a colour with the price already typed, and puts pictures in order with the arrows", async () => {
    render(<ProductForm initial={{ ...EMPTY_PRODUCT, images: ["/a.jpg", "/b.jpg"] }} categories={categories} sets={sets} />);
    type("দাম (৳)", "500");
    fireEvent.click(screen.getByRole("radio", { name: "রং" }));
    tap("কালো");
    expect(screen.getByLabelText("কালো: দাম")).toHaveValue("500");
    tap("ছবি 2 আগে নিন");
    expect(await save()).toMatchObject({ variantType: "color", images: ["/b.jpg", "/a.jpg"], variants: [{ color: "কালো", colorHex: "#111827", price: "500" }] });
  });

  it("makes all pairs from a few taps, with one price for all, and can leave one pair out", async () => {
    render(<ProductForm initial={EMPTY_PRODUCT} categories={categories} sets={sets} />);
    fireEvent.click(screen.getByRole("radio", { name: "রং ও সাইজ দুটোই" }));
    tap("কালো"); tap("সাদা");
    fireEvent.click(within(screen.getByRole("group", { name: "জামা" })).getByRole("button", { name: "সবগুলো" }));
    expect(screen.getByText("6টি অপশন")).toBeInTheDocument();
    type("সবগুলোর দাম (৳)", "550"); type("প্রতিটির স্টক", "20");
    tap(/সবগুলোতে বসান/);
    type("সাদা / L: দাম", "600");
    tap("কালো / L মুছুন");
    expect(screen.getByRole("button", { name: "কালো / L ফিরিয়ে আনুন" })).toBeInTheDocument();
    const sent = await save();
    expect(sent.variants.map((v: { color: string; size: string; price: string; stock: string }) => [v.color, v.size, v.price, v.stock].join())).toEqual(["কালো,S,550,20", "কালো,M,550,20", "সাদা,S,550,20", "সাদা,M,550,20", "সাদা,L,600,20"]);
  });

  it("adds several typed sizes at once, and offers to keep them in the list", async () => {
    render(<ProductForm initial={EMPTY_PRODUCT} categories={categories} sets={sets} />);
    fireEvent.click(screen.getByRole("radio", { name: "সাইজ বা পরিমাণ" }));
    type("নতুন সাইজ", "XL, XXL");
    fireEvent.keyDown(screen.getByLabelText("নতুন সাইজ"), { key: "Enter" });
    expect(screen.getByText("2টি অপশন")).toBeInTheDocument();
    tap(/তালিকায় রাখুন/);
    await waitFor(() => expect(h.addToOptionSet).toHaveBeenCalledWith("s1", [{ name: "XL", hex: null }, { name: "XXL", hex: null }]));
    expect(h.saveProduct).not.toHaveBeenCalled();
  });

  it("loses nothing when another kind is tried, and warns before a saved option is deleted", () => {
    const row = { id: "v1", color: "", size: "S", colorHex: null, price: "500", compareAtPrice: "", stock: "7", seenStock: 7, image: null };
    render(<ProductForm initial={{ ...EMPTY_PRODUCT, id: "p", variantType: "size", variants: [row, { ...row, id: "v2", size: "M" }] }} categories={categories} sets={sets} />);
    expect(screen.queryByText(/মুছে যাবে/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "রং" }));
    fireEvent.click(screen.getByRole("radio", { name: "সাইজ বা পরিমাণ" }));
    expect(screen.getByLabelText("M: স্টক")).toHaveValue("7");
    tap("M মুছুন");
    expect(screen.getByText(/মুছে যাবে: M \(7টি\)/)).toBeInTheDocument();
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
