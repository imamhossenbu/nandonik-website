import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/orders" }));

import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useUiStore } from "@/store/ui";

beforeEach(() => useUiStore.setState({ menuOpen: false, cartOpen: false }));

describe("MobileBottomNav", () => {
  it("has home, shop, menu, cart and account tabs", () => {
    render(<MobileBottomNav />);
    const nav = screen.getByRole("navigation", { name: "মোবাইল নেভিগেশন" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "হোম" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "শপ" })).toHaveAttribute("href", "/shop");
    expect(screen.getByRole("link", { name: "অ্যাকাউন্ট" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "অ্যাকাউন্ট" })).toHaveAttribute("aria-current", "page");
  });

  it("opens the menu drawer and the cart", () => {
    render(<MobileBottomNav />);
    fireEvent.click(screen.getByRole("button", { name: "মেনু" }));
    expect(useUiStore.getState().menuOpen).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /কার্ট/ }));
    expect(useUiStore.getState().cartOpen).toBe(true);
  });
});
