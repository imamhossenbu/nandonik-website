import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }) }));

import { ProductDetail } from "@/components/product/ProductDetail";
import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types";

const fan = PRODUCTS.find((p) => p.id === "p-fan-handheld")!;
const mainImage = (p: Product) => screen.getAllByRole("img", { name: p.name })[0];

describe("ProductDetail gallery follows the chosen colour", () => {
  it("starts on the preselected variant's photo", () => {
    render(<ProductDetail product={fan} category={null} />);
    expect(mainImage(fan).getAttribute("src")).toContain("fan-handheld-pink");
  });

  it("switches the main photo when another colour is chosen", async () => {
    render(<ProductDetail product={fan} category={null} />);
    fireEvent.click(screen.getByRole("radio", { name: /মিন্ট/ }));
    await waitFor(() => expect(mainImage(fan).getAttribute("src")).toContain("fan-handheld-mint"));
    fireEvent.click(screen.getByRole("radio", { name: /সাদা/ }));
    await waitFor(() => expect(mainImage(fan).getAttribute("src")).toContain("fan-handheld-white"));
  });

  it("falls back to the main product photo for a variant without its own photo", async () => {
    const p: Product = {
      ...fan,
      images: ["/products/fan-handheld-pink.jpg"],
      variants: [
        { ...fan.variants[0], image: "/products/fan-handheld-mint.jpg" },
        { ...fan.variants[1], id: "x", label: "নীল", image: undefined },
      ],
    };
    render(<ProductDetail product={p} category={null} />);
    expect(mainImage(p).getAttribute("src")).toContain("fan-handheld-mint");
    fireEvent.click(screen.getByRole("radio", { name: /নীল/ }));
    await waitFor(() => expect(mainImage(p).getAttribute("src")).toContain("fan-handheld-pink"));
  });
});
