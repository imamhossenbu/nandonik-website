import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, prefetch: vi.fn() }) }));
const toastSuccess = vi.fn();
vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: (m: string) => toastSuccess(m), error: vi.fn() }) }));

import { AddToCartActions } from "@/components/product/AddToCartActions";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";

const attar: Product = {
  id: "a", name: "মিশক আম্বার আতর", slug: "mishk", categoryId: "c", description: "", images: ["/products/attar-rose.jpg"],
  basePrice: 350, variantType: "size", stock: 0, isFeatured: false, isNew: false, createdAt: "2026-01-01",
  variants: [
    { id: "a-3", productId: "a", label: "3ml", price: 350, compareAtPrice: 500, stock: 0 },
    { id: "a-6", productId: "a", label: "6ml", price: 650, stock: 5 },
    { id: "a-12", productId: "a", label: "12ml", price: 1200, stock: 2 },
  ],
};
const plain: Product = { ...attar, id: "u", name: "রংধনু ছাতা", variantType: null, variants: [], basePrice: 550, stock: 4 };

describe("AddToCartActions", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
    push.mockReset();
    toastSuccess.mockReset();
  });

  it("preselects the first in-stock variant", () => {
    render(<AddToCartActions product={attar} />);
    expect(screen.getByRole("radio", { name: /6ml/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByTestId("product-price")).toHaveTextContent("৳650");
  });

  it("updates the price when another variant is chosen", () => {
    render(<AddToCartActions product={attar} />);
    fireEvent.click(screen.getByRole("radio", { name: /12ml/ }));
    expect(screen.getByTestId("product-price")).toHaveTextContent("৳1,200");
  });

  it("disables an out-of-stock variant and labels it", () => {
    render(<AddToCartActions product={attar} />);
    const chip = screen.getByRole("radio", { name: /3ml/ });
    expect(chip).toBeDisabled();
    expect(within(chip).getByText("স্টক শেষ")).toBeInTheDocument();
  });

  it("adds the selected variant and quantity to the cart with a toast", () => {
    render(<AddToCartActions product={attar} />);
    fireEvent.click(screen.getByRole("button", { name: "পরিমাণ বাড়ান" }));
    fireEvent.click(screen.getByRole("button", { name: /কার্টে যোগ করুন/ }));
    expect(useCartStore.getState().items).toMatchObject([{ productId: "a", variantId: "a-6", variantLabel: "6ml", qty: 2, price: 650 }]);
    expect(toastSuccess).toHaveBeenCalledWith("কার্টে যোগ হয়েছে");
  });

  it("buy now adds and goes to checkout", () => {
    render(<AddToCartActions product={attar} />);
    fireEvent.click(screen.getByRole("button", { name: /এখনই কিনুন/ }));
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(push).toHaveBeenCalledWith("/checkout");
  });

  it("adds a product without variants with variantId null", () => {
    render(<AddToCartActions product={plain} />);
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /কার্টে যোগ করুন/ }));
    expect(useCartStore.getState().items).toMatchObject([{ productId: "u", variantId: null, price: 550, stock: 4 }]);
  });

  it("disables both buttons when nothing is in stock", () => {
    render(<AddToCartActions product={{ ...plain, stock: 0 }} />);
    expect(screen.getByRole("button", { name: /কার্টে যোগ করুন/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /এখনই কিনুন/ })).toBeDisabled();
  });
});
