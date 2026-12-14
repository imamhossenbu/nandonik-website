import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: push, prefetch: vi.fn() }) }));

import { ActiveFilters } from "@/components/shop/ActiveFilters";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { SortSelect } from "@/components/shop/SortSelect";
import { CATEGORIES } from "@/data/categories";
import type { Facets } from "@/lib/utils/catalog";

const facets: Facets = {
  categories: [
    { slug: "attar", name: "আতর", count: 6 },
    { slug: "umbrella", name: "ছাতা", count: 4 },
  ],
  price: { min: 300, max: 1500 },
  inStock: 12,
  onSale: 7,
  sizes: [{ label: "3ml", count: 3 }, { label: "6ml", count: 6 }],
  sizeCategories: ["আতর"],
  colors: [{ label: "মিন্ট", colorHex: "#9fd8c8", count: 2 }],
  colorCategories: ["ছাতা", "মিনি ফ্যান"],
};

const base = { basePath: "/shop", categories: CATEGORIES, facets };

describe("shop filters", () => {
  beforeEach(() => push.mockReset());

  it("sort is a styled dropdown that keeps the category and offers discount sort", async () => {
    render(<SortSelect basePath="/shop" current={{ category: "attar" }} />);
    const trigger = screen.getByRole("button", { name: /সাজান/ });
    expect(trigger).toHaveTextContent("নতুন আগে");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole("option", { name: "নতুন আগে" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("option", { name: "বেশি ছাড় আগে" }));
    expect(push).toHaveBeenCalledWith("/shop?category=attar&sort=discount", { scroll: false });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("sort dropdown works with the keyboard", async () => {
    render(<SortSelect basePath="/shop" current={{}} />);
    const trigger = screen.getByRole("button", { name: /সাজান/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const list = screen.getByRole("listbox");
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/shop?sort=price_asc", { scroll: false });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it("names which category the size and colour filters belong to", () => {
    render(<ShopFilters {...base} current={{}} />);
    expect(screen.getByText("সাইজ · আতর")).toBeInTheDocument();
    expect(screen.getByText("রং · ছাতা, মিনি ফ্যান")).toBeInTheDocument();
  });

  it("choosing a category sets it, keeps sort, and shows counts", () => {
    render(<ShopFilters {...base} current={{ sort: "price_desc" }} />);
    const umbrella = screen.getByRole("radio", { name: /ছাতা/ });
    expect(umbrella).toHaveTextContent("4");
    fireEvent.click(umbrella);
    expect(push).toHaveBeenCalledWith("/shop?category=umbrella&sort=price_desc", { scroll: false });
  });

  it("applies a typed price range, accepting Bangla digits", () => {
    render(<ShopFilters {...base} current={{}} />);
    fireEvent.change(screen.getByLabelText("সর্বনিম্ন দাম"), { target: { value: "৩০০" } });
    fireEvent.change(screen.getByLabelText("সর্বোচ্চ দাম"), { target: { value: "900" } });
    fireEvent.click(screen.getByRole("button", { name: "দাম প্রয়োগ করুন" }));
    expect(push).toHaveBeenCalledWith("/shop?min=300&max=900", { scroll: false });
  });

  it("applies a price preset", () => {
    render(<ShopFilters {...base} current={{}} />);
    fireEvent.click(screen.getByRole("button", { name: /৳500 এর নিচে/ }));
    expect(push).toHaveBeenCalledWith("/shop?max=500", { scroll: false });
  });

  it("toggles in-stock and on-sale", () => {
    render(<ShopFilters {...base} current={{ onSale: true }} />);
    fireEvent.click(screen.getByRole("checkbox", { name: /স্টকে আছে/ }));
    expect(push).toHaveBeenLastCalledWith("/shop?stock=1&sale=1", { scroll: false });
    fireEvent.click(screen.getByRole("checkbox", { name: /ছাড়ে আছে/ }));
    expect(push).toHaveBeenLastCalledWith("/shop", { scroll: false });
  });

  it("toggles a size option", () => {
    render(<ShopFilters {...base} current={{ options: ["3ml"] }} />);
    expect(screen.getByRole("checkbox", { name: /3ml/ })).toBeChecked();
    fireEvent.click(screen.getByRole("checkbox", { name: /6ml/ }));
    expect(push).toHaveBeenCalledWith("/shop?opt=3ml%2C6ml", { scroll: false });
  });

  it("reset goes back to the bare path but keeps the search query", () => {
    render(<ShopFilters {...base} basePath="/search" current={{ q: "আতর", sort: "price_asc", minPrice: 100, inStock: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "সব রিসেট" }));
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("আতর")}`, { scroll: false });
  });

  it("hides the category list on a category page", () => {
    render(<ShopFilters {...base} basePath="/category/attar" current={{}} lockCategory />);
    expect(screen.queryByRole("radio", { name: /ছাতা/ })).not.toBeInTheDocument();
  });
});

describe("active filter chips", () => {
  beforeEach(() => push.mockReset());

  it("lists each active filter and removes one", () => {
    render(<ActiveFilters basePath="/shop" categories={CATEGORIES} current={{ category: "attar", minPrice: 500, maxPrice: 1000, inStock: true, options: ["6ml"] }} />);
    expect(screen.getByRole("button", { name: /আতর সরান/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /৳500 – ৳1,000 সরান/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /স্টকে আছে সরান/ }));
    expect(push).toHaveBeenCalledWith("/shop?category=attar&min=500&max=1000&opt=6ml", { scroll: false });
  });

  it("clear all keeps the search query", () => {
    render(<ActiveFilters basePath="/search" categories={CATEGORIES} current={{ q: "ছাতা", onSale: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "সব মুছুন" }));
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("ছাতা")}`, { scroll: false });
  });

  it("renders nothing without filters", () => {
    const { container } = render(<ActiveFilters basePath="/shop" categories={CATEGORIES} current={{ sort: "newest" }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
