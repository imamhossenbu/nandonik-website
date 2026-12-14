import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));

import { AccountMenu } from "@/components/layout/AccountMenu";
import { categoryStats } from "@/components/home/CategoryGrid";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ProductRail } from "@/components/home/ProductRail";
import { PRODUCTS } from "@/data/products";

describe("category stats", () => {
  it("counts products and finds the starting price per category", () => {
    const s = categoryStats(PRODUCTS);
    expect(s.get("cat-attar")!.count).toBe(PRODUCTS.filter((p) => p.categoryId === "cat-attar").length);
    expect(s.get("cat-attar")!.from).toBeGreaterThan(0);
  });
});

describe("ProductRail", () => {
  it("shows products in a scrollable row with arrows", () => {
    render(<ProductRail products={PRODUCTS.slice(0, 6)} label="বিশেষ ছাড়" />);
    const rail = screen.getByRole("list", { name: "বিশেষ ছাড়" });
    expect(within(rail).getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "আগের পণ্য" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "পরের পণ্য" })).toBeInTheDocument();
  });
});

describe("HowItWorks", () => {
  it("explains cash on delivery in three steps with the delivery charges", () => {
    render(<HowItWorks />);
    expect(screen.getByRole("heading", { level: 2, name: /অগ্রিম টাকা লাগবে না/ })).toBeInTheDocument();
    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(steps[2]).toHaveTextContent("হাতে পেয়ে টাকা দিন");
    expect(screen.getByText(/৳60/)).toBeInTheDocument();
    expect(screen.getByText(/৳120/)).toBeInTheDocument();
  });
});

describe("AccountMenu", () => {
  it("opens a menu that leads to the dashboard and its sections", async () => {
    render(<AccountMenu />);
    const button = screen.getByRole("button", { name: /আমার অ্যাকাউন্ট/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    const menu = screen.getByRole("menu");
    for (const [name, href] of [["ড্যাশবোর্ড", "/dashboard"], ["আমার অর্ডার", "/dashboard/orders"], ["অর্ডার ট্র্যাক", "/dashboard/track"], ["উইশলিস্ট", "/dashboard/wishlist"], ["প্রোফাইল", "/dashboard/profile"], ["লগইন / রেজিস্টার", "/account"]]) {
      expect(within(menu).getByRole("menuitem", { name: new RegExp(name) })).toHaveAttribute("href", href);
    }
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
});
