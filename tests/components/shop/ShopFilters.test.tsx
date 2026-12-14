import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: push, prefetch: vi.fn() }) }));

import { ShopFilters } from "@/components/shop/ShopFilters";
import { SortSelect } from "@/components/shop/SortSelect";
import { CATEGORIES } from "@/data/categories";

describe("shop filters", () => {
  beforeEach(() => push.mockReset());

  it("sort keeps the existing category in the URL", () => {
    render(<SortSelect basePath="/shop" current={{ category: "attar" }} />);
    fireEvent.change(screen.getByLabelText("সাজান"), { target: { value: "price_asc" } });
    expect(push).toHaveBeenCalledWith("/shop?category=attar&sort=price_asc", { scroll: false });
  });

  it("choosing a category sets it and keeps sort", () => {
    render(<ShopFilters basePath="/shop" categories={CATEGORIES} current={{ sort: "price_desc" }} />);
    fireEvent.click(screen.getByRole("radio", { name: "ছাতা" }));
    expect(push).toHaveBeenCalledWith("/shop?category=umbrella&sort=price_desc", { scroll: false });
  });

  it("applies a price range", () => {
    render(<ShopFilters basePath="/shop" categories={CATEGORIES} current={{}} />);
    fireEvent.change(screen.getByLabelText("সর্বনিম্ন দাম"), { target: { value: "300" } });
    fireEvent.change(screen.getByLabelText("সর্বোচ্চ দাম"), { target: { value: "900" } });
    fireEvent.click(screen.getByRole("button", { name: "দাম প্রয়োগ করুন" }));
    expect(push).toHaveBeenCalledWith("/shop?min=300&max=900", { scroll: false });
  });

  it("reset goes back to the bare path but keeps the search query", () => {
    render(<ShopFilters basePath="/search" categories={CATEGORIES} current={{ q: "আতর", sort: "price_asc", minPrice: 100 }} />);
    fireEvent.click(screen.getByRole("button", { name: "রিসেট" }));
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("আতর")}`, { scroll: false });
  });

  it("hides the category list on a category page", () => {
    render(<ShopFilters basePath="/category/attar" categories={CATEGORIES} current={{}} lockCategory />);
    expect(screen.queryByRole("radio", { name: "ছাতা" })).not.toBeInTheDocument();
  });
});
