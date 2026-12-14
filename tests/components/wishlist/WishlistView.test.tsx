import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/delay", () => ({ delay: () => Promise.resolve() }));

import { WishlistView } from "@/components/wishlist/WishlistView";
import { PRODUCTS } from "@/data/products";
import { useWishlistStore } from "@/store/wishlist";

describe("WishlistView", () => {
  beforeEach(() => useWishlistStore.setState({ ids: [] }));

  it("lists saved products", async () => {
    useWishlistStore.setState({ ids: [PRODUCTS[0].id, PRODUCTS[7].id] });
    render(<WishlistView products={PRODUCTS} />);
    expect(await screen.findByText(PRODUCTS[0].name)).toBeInTheDocument();
    expect(screen.getByText(PRODUCTS[7].name)).toBeInTheDocument();
    expect(screen.queryByText(PRODUCTS[1].name)).not.toBeInTheDocument();
  });

  it("shows the empty state", () => {
    render(<WishlistView products={PRODUCTS} />);
    expect(screen.getByText("আপনার উইশলিস্ট খালি")).toBeInTheDocument();
  });
});
