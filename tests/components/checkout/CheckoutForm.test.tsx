import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: push, prefetch: vi.fn() }) }));
const server = vi.hoisted(() => ({ placeOrder: vi.fn(), saveAddress: vi.fn() }));
vi.mock("@/lib/actions/orders", () => ({ placeOrder: server.placeOrder }));
vi.mock("@/lib/actions/account", () => ({ saveAddress: server.saveAddress }));

import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { useCartStore } from "@/store/cart";
import { defaultAddress, useAddressStore } from "@/store/addresses";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore } from "@/store/profile";
import { makeOrder } from "../orders/fixtures";

const line = { productId: "p1", variantId: "v1", slug: "p1", name: "মিশক আম্বার আতর", variantLabel: "6ml", image: "/products/attar-rose.jpg", price: 650, stock: 5 };

function pickDistrict(name: string) {
  fireEvent.click(screen.getByLabelText("জেলা"));
  fireEvent.click(screen.getByRole("option", { name: new RegExp(name) }));
}

function pickUpazila(name: string) {
  fireEvent.click(screen.getByLabelText("উপজেলা / থানা"));
  fireEvent.click(screen.getByRole("option", { name: new RegExp(name) }));
}

function fill() {
  fireEvent.change(screen.getByLabelText("আপনার নাম"), { target: { value: "রহিম উদ্দিন" } });
  fireEvent.change(screen.getByLabelText("মোবাইল নম্বর"), { target: { value: "01712345678" } });
  pickDistrict("^ঢাকা");
  pickUpazila("^ধানমন্ডি");
  fireEvent.change(screen.getByLabelText("পূর্ণ ঠিকানা"), { target: { value: "বাড়ি ১২, রোড ৫, ধানমন্ডি" } });
}

describe("CheckoutForm", () => {
  it("offers the upazilas of the chosen district and resets them when the district changes", async () => {
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    const upazila = screen.getByLabelText("উপজেলা / থানা");
    expect(upazila).toBeDisabled();
    expect(upazila).toHaveTextContent("আগে জেলা বাছাই করুন");

    pickDistrict("^খুলনা");
    expect(upazila).toBeEnabled();
    fireEvent.click(upazila);
    expect(screen.getByRole("option", { name: /দাকোপ/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /ধানমন্ডি/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/উপজেলা খুঁজুন/), { target: { value: "daco" } });
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    fireEvent.click(screen.getByRole("option", { name: /দাকোপ/ }));
    expect(upazila).toHaveTextContent("দাকোপ");

    pickDistrict("^ঢাকা");
    await waitFor(() => expect(upazila).toHaveTextContent("উপজেলা / থানা বাছাই করুন"));
  });


  beforeEach(() => {
    useCartStore.setState({ items: [] });
    useProfileStore.setState({ profile: null });
    useOrdersStore.setState({ orders: [] });
    useAddressStore.setState({ addresses: [], defaultId: null, seeded: false });
    push.mockReset();
    server.placeOrder.mockReset().mockImplementation(() => new Promise((r) => setTimeout(() => r({ ok: true, order: makeOrder() }), 20)));
    sessionStorage.clear();
  });

  it("shows the empty state without a form when the cart is empty", () => {
    render(<CheckoutForm />);
    expect(screen.getByText("আপনার কার্ট খালি")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /শপিং করুন/ })).toHaveAttribute("href", "/shop");
    expect(screen.queryByRole("button", { name: /অর্ডার কনফার্ম/ })).not.toBeInTheDocument();
  });

  it("updates delivery charge from the district", () => {
    useCartStore.getState().addItem(line, 2);
    render(<CheckoutForm />);
    expect(screen.getByTestId("delivery-charge")).toHaveTextContent("জেলা বাছাই করুন");
    pickDistrict("^ঢাকা");
    expect(screen.getByTestId("delivery-charge")).toHaveTextContent("৳60");
    expect(screen.getByTestId("district-zone")).toHaveTextContent("ঢাকার ভেতরে");
    expect(screen.getByTestId("order-total")).toHaveTextContent("৳1,360");
    pickDistrict("^খুলনা");
    expect(screen.getByTestId("delivery-charge")).toHaveTextContent("৳120");
    expect(screen.getByTestId("district-zone")).toHaveTextContent("ঢাকার বাইরে");
  });

  it("shows validation errors", async () => {
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    expect(await screen.findByText("সঠিক মোবাইল নম্বর দিন")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("places the order once, clears the cart and goes to the success page", async () => {
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    fill();
    const btn = screen.getByRole("button", { name: /অর্ডার কনফার্ম/ });
    fireEvent.click(btn);
    fireEvent.click(btn);
    await waitFor(() => expect(screen.getByRole("button", { name: /অর্ডার হচ্ছে/ })).toBeDisabled());
    await waitFor(() => expect(push).toHaveBeenCalledWith("/order/success"));
    expect(push).toHaveBeenCalledTimes(1);
    expect(useCartStore.getState().items).toEqual([]);
  });

  it("does not flash the empty cart while navigating to the success page", async () => {
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    await waitFor(() => expect(useCartStore.getState().items).toEqual([]));
    expect(screen.queryByText("আপনার কার্ট খালি")).not.toBeInTheDocument();
    expect(screen.getByText("মিশক আম্বার আতর")).toBeInTheDocument();
    expect(screen.getByTestId("order-total")).toHaveTextContent("৳710");
  });

  it("fills the form from the default saved address", () => {
    useAddressStore.getState().add({ label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" });
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    expect(screen.getByLabelText("আপনার নাম")).toHaveValue("করিম মিয়া");
    expect(screen.getByLabelText("মোবাইল নম্বর")).toHaveValue("01812345678");
    expect(screen.getByLabelText("জেলা")).toHaveTextContent("খুলনা");
    expect(screen.getByLabelText("উপজেলা / থানা")).toHaveTextContent("দাকোপ");
    expect(screen.getByLabelText("পূর্ণ ঠিকানা")).toHaveValue("বাড়ি 9, বাজার রোড");
    expect(screen.getByTestId("delivery-charge")).toHaveTextContent("৳120");
  });

  it("switches to another saved address in one tap", () => {
    useAddressStore.getState().add({ label: "বাসা", name: "করিম মিয়া", phone: "01812345678", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড" });
    useAddressStore.getState().add({ label: "অফিস", name: "করিম মিয়া", phone: "01812345678", district: "ঢাকা", upazila: "ধানমন্ডি", address: "রোড 5, বাড়ি 12" });
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    const picker = screen.getByRole("radiogroup", { name: "সেভ করা ঠিকানা" });
    expect(within(picker).getByRole("radio", { name: /বাসা/ })).toBeChecked();
    fireEvent.click(within(picker).getByRole("radio", { name: /অফিস/ }));
    expect(screen.getByLabelText("জেলা")).toHaveTextContent("ঢাকা");
    expect(screen.getByLabelText("উপজেলা / থানা")).toHaveTextContent("ধানমন্ডি");
    expect(screen.getByLabelText("পূর্ণ ঠিকানা")).toHaveValue("রোড 5, বাড়ি 12");
    expect(screen.getByTestId("delivery-charge")).toHaveTextContent("৳60");
  });

  it("saves a new order's address to the address book and the name to the profile", async () => {
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    expect(screen.queryByRole("radiogroup", { name: "সেভ করা ঠিকানা" })).not.toBeInTheDocument();
    fill();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(useProfileStore.getState().profile).toMatchObject({ name: "রহিম উদ্দিন", phone: "01712345678" });
    expect(useAddressStore.getState().addresses).toHaveLength(1);
    expect(defaultAddress(useAddressStore.getState())).toMatchObject({ name: "রহিম উদ্দিন", district: "ঢাকা", upazila: "ধানমন্ডি" });
  });

  it("shows a changed price and waits for a second confirmation", async () => {
    server.placeOrder.mockResolvedValueOnce({ ok: false, reason: "changed", lines: [{ productId: "p1", variantId: "v1", price: 700, stock: 5, available: true }] });
    useCartStore.getState().addItem(line, 1);
    render(<CheckoutForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    const notice = await screen.findByTestId("cart-changes");
    expect(notice).toHaveTextContent("মিশক আম্বার আতর");
    expect(notice).toHaveTextContent("৳650");
    expect(notice).toHaveTextContent("৳700");
    expect(screen.getByTestId("order-total")).toHaveTextContent("৳760");
    expect(push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/order/success"));
    expect(server.placeOrder.mock.calls[1][0].items[0].seenPrice).toBe(700);
  });

  it("lowers the quantity to what is left", async () => {
    server.placeOrder.mockResolvedValueOnce({ ok: false, reason: "changed", lines: [{ productId: "p1", variantId: "v1", price: 650, stock: 2, available: true }] });
    useCartStore.getState().addItem(line, 4);
    render(<CheckoutForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    expect(await screen.findByTestId("cart-changes")).toHaveTextContent("2টি");
    expect(useCartStore.getState().items[0].qty).toBe(2);
  });

  it("names a product that is no longer sold and lets the customer remove it", async () => {
    server.placeOrder.mockResolvedValueOnce({ ok: false, reason: "changed", lines: [{ productId: "old", variantId: null, price: null, stock: null, available: false }] });
    useCartStore.getState().addItem(line, 1);
    useCartStore.getState().addItem({ ...line, productId: "old", variantId: null, variantLabel: undefined, name: "পুরোনো পণ্য" }, 1);
    render(<CheckoutForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ }));
    expect(await screen.findByTestId("cart-changes")).toHaveTextContent("পুরোনো পণ্য");
    expect(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "পুরোনো পণ্য বাদ দিন" }));
    expect(useCartStore.getState().items.map((i) => i.productId)).toEqual(["p1"]);
    expect(screen.getByRole("button", { name: /অর্ডার কনফার্ম/ })).toBeEnabled();
  });
});
