import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }) }));

import { MobileFilterSheet } from "@/components/shop/MobileFilterSheet";
import { CATEGORIES } from "@/data/categories";

const facets = { categories: [], price: null, prices: [], inStock: 0, onSale: 0, sizes: [], sizeCategories: [], colors: [], colorCategories: [] };

describe("MobileFilterSheet", () => {
  it("focuses inside, locks scroll, closes on Escape and returns focus to the trigger", async () => {
    render(<MobileFilterSheet basePath="/shop" categories={CATEGORIES} facets={facets} current={{}} />);
    const trigger = screen.getByRole("button", { name: /ফিল্টার/ });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });
});
