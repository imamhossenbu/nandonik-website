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

describe("ProductDetail layout", () => {
  const attar = PRODUCTS.find((p) => p.id === "p-attar-mishk-amber")!;

  it("lists description bullet points as a checklist", () => {
    render(<ProductDetail product={fan} category={null} />);
    const list = screen.getByRole("list", { name: "বৈশিষ্ট্য" });
    expect(list.querySelectorAll("li")).toHaveLength(3);
    expect(list).toHaveTextContent("3 স্পিড মোড");
  });

  it("shows delivery charges and opens delivery & return details in an accordion", () => {
    render(<ProductDetail product={fan} category={null} />);
    expect(screen.getByTestId("delivery-info")).toHaveTextContent("ঢাকার ভেতরে");
    expect(screen.getByTestId("delivery-info")).toHaveTextContent("৳60");
    const details = screen.getByRole("button", { name: "পণ্যের বিবরণ" });
    expect(details).toHaveAttribute("aria-expanded", "true");
    const delivery = screen.getByRole("button", { name: "ডেলিভারি ও রিটার্ন" });
    expect(delivery).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(delivery);
    expect(delivery).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "ডেলিভারি ও রিটার্ন" })).toHaveTextContent("7 দিনের মধ্যে");
  });

  it("puts a short tagline from the description under the name", () => {
    render(<ProductDetail product={attar} category={{ id: "cat-attar", name: "আতর", slug: "attar", image: "/x.jpg" } as never} />);
    expect(screen.getByRole("heading", { level: 1, name: attar.name })).toBeInTheDocument();
    expect(screen.getByTestId("product-tagline")).toHaveTextContent("মিশক ও আম্বারের উষ্ণ, মিষ্টি মিশ্রণ।");
    expect(screen.getByRole("link", { name: "আতর" })).toHaveAttribute("href", "/category/attar");
  });

  it("lets the shopper ask about this product on WhatsApp, with its name already typed", () => {
    render(<ProductDetail product={attar} category={null} />);
    const link = screen.getByRole("link", { name: /WhatsApp-এ জিজ্ঞেস করুন/ });
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
    expect(decodeURIComponent(link.getAttribute("href")!)).toContain(attar.name);
  });

  it("shows dots to move between photos on small screens", async () => {
    render(<ProductDetail product={attar} category={null} />);
    const dots = screen.getAllByRole("button", { name: /ছবি \d/ });
    expect(dots.length).toBeGreaterThanOrEqual(2);
  });

  it("shows how much the shopper saves and the price on each size", () => {
    render(<ProductDetail product={attar} category={null} />);
    expect(screen.getByText(/৳150 সাশ্রয়/)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /6ml/ })).toHaveTextContent("৳650");
  });

  it("gallery arrows move between photos", async () => {
    render(<ProductDetail product={attar} category={null} />);
    expect(screen.getByText("1/2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "পরের ছবি" }));
    await waitFor(() => expect(screen.getByText("2/2")).toBeInTheDocument());
  });
});
