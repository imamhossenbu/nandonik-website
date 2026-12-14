import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

const item = { productId: "p1", variantId: "v1", slug: "p1", name: "মিশক আম্বার আতর", variantLabel: "6ml", image: "/products/attar-rose.jpg", price: 650, stock: 5 };

describe("CartDrawer", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
    useUiStore.setState({ cartOpen: true });
  });

  it("lists items with subtotal and a checkout link", () => {
    useCartStore.getState().addItem(item, 2);
    useCartStore.getState().addItem({ ...item, productId: "p2", variantId: null, name: "রংধনু ছাতা", price: 550 }, 1);
    render(<CartDrawer />);
    expect(screen.getByText("মিশক আম্বার আতর")).toBeInTheDocument();
    expect(screen.getByText("রংধনু ছাতা")).toBeInTheDocument();
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("৳১,৮৫০");
    expect(screen.getByRole("link", { name: /চেকআউট/ })).toHaveAttribute("href", "/checkout");
  });

  it("shows the empty state", () => {
    render(<CartDrawer />);
    expect(screen.getByText("আপনার কার্ট খালি")).toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    useUiStore.setState({ cartOpen: false });
    render(<CartDrawer />);
    expect(screen.queryByText("আপনার কার্ট খালি")).not.toBeInTheDocument();
  });
});
