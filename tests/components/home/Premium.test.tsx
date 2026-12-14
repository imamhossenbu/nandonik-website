import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandStory } from "@/components/home/BrandStory";
import { CollectionSpotlight } from "@/components/home/CollectionSpotlight";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";

describe("CollectionSpotlight", () => {
  it("shows one collection at a time with its products, switchable by tabs", async () => {
    render(<CollectionSpotlight categories={CATEGORIES} products={PRODUCTS} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(CATEGORIES.length);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    const panel = () => screen.getByRole("tabpanel");
    const attarCount = Math.min(4, PRODUCTS.filter((p) => p.categoryId === CATEGORIES[0].id).length);
    expect(within(panel()).getAllByRole("listitem")).toHaveLength(attarCount);
    expect(within(panel()).getByRole("link", { name: new RegExp(`সব ${CATEGORIES[0].name} দেখুন`) })).toHaveAttribute("href", `/category/${CATEGORIES[0].slug}`);

    fireEvent.click(tabs[1]);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    const second = PRODUCTS.filter((p) => p.categoryId === CATEGORIES[1].id);
    expect(await within(panel()).findByText(second[0].name)).toBeInTheDocument();
  });
});

describe("BrandStory", () => {
  it("tells the brand story with three promises", () => {
    render(<BrandStory />);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    const promises = screen.getByRole("list", { name: "আমাদের প্রতিশ্রুতি" });
    expect(within(promises).getAllByRole("listitem")).toHaveLength(3);
    expect(promises).toHaveTextContent("64 জেলায়");
    expect(screen.getByRole("link", { name: /আমাদের সম্পর্কে/ })).toHaveAttribute("href", "/about");
  });
});
