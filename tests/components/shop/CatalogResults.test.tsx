import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogResults } from "@/components/shop/CatalogResults";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";

let params = new URLSearchParams();
const router = { push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() };
vi.mock("next/navigation", () => ({
  useSearchParams: () => params,
  useRouter: () => router,
  usePathname: () => "/shop",
}));

describe("CatalogResults (reads filters in the browser, works on a static host)", () => {
  beforeEach(() => {
    params = new URLSearchParams();
  });

  it("shop starts with the newest products when there is no filter", () => {
    render(<CatalogResults kind="shop" />);
    expect(screen.getByRole("heading", { level: 1, name: "সব পণ্য" })).toBeInTheDocument();
    expect(screen.getByText([...PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].name)).toBeInTheDocument();
  });

  it("search filters by the q in the URL", () => {
    params = new URLSearchParams("q=modhu");
    render(<CatalogResults kind="search" />);
    expect(screen.getByRole("heading", { level: 1, name: /“modhu” এর ফলাফল/ })).toBeInTheDocument();
    const honey = PRODUCTS.find((p) => p.categoryId === CATEGORIES.find((c) => c.slug === "honey")?.id);
    const attar = PRODUCTS.find((p) => p.categoryId === CATEGORIES.find((c) => c.slug === "attar")?.id);
    expect(screen.getByText(honey!.name)).toBeInTheDocument();
    expect(screen.queryByText(attar!.name)).not.toBeInTheDocument();
  });

  it("splits a long list into pages, keeps the filters in the links, and shows the last page for one past the end", () => {
    const names = () => screen.getAllByRole("link", { name: /অপশন বাছুন/ }).length + screen.queryAllByRole("button", { name: "কার্টে যোগ করুন" }).length;
    params = new URLSearchParams("sort=price_asc");
    const { unmount } = render(<CatalogResults kind="shop" />);
    expect(names()).toBeLessThanOrEqual(12);
    expect(screen.getByRole("link", { name: "পৃষ্ঠা 2" })).toHaveAttribute("href", "/shop?sort=price_asc&page=2");
    unmount();
    params = new URLSearchParams("page=99");
    render(<CatalogResults kind="shop" />);
    expect(screen.getByRole("link", { name: "পৃষ্ঠা 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "পৃষ্ঠা 1" })).toHaveAttribute("href", "/shop");
  });

  it("search without q shows the search prompt", () => {
    render(<CatalogResults kind="search" />);
    expect(screen.getByText("কী খুঁজছেন?")).toBeInTheDocument();
  });

  it("category page keeps to its category", () => {
    const honey = CATEGORIES.find((c) => c.slug === "honey")!;
    render(<CatalogResults kind="category" slug="honey" />);
    expect(screen.getByRole("heading", { level: 1, name: honey.name })).toBeInTheDocument();
    const attar = PRODUCTS.find((p) => p.categoryId === CATEGORIES.find((c) => c.slug === "attar")?.id);
    expect(screen.queryByText(attar!.name)).not.toBeInTheDocument();
  });
});
