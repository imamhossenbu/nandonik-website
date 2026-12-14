import { beforeEach, describe, expect, it } from "vitest";
import { useWishlistStore } from "@/store/wishlist";

describe("wishlist store", () => {
  beforeEach(() => useWishlistStore.setState({ ids: [] }));

  it("toggles a product in and out", () => {
    expect(useWishlistStore.getState().toggle("p1")).toBe(true);
    expect(useWishlistStore.getState().has("p1")).toBe(true);
    expect(useWishlistStore.getState().toggle("p1")).toBe(false);
    expect(useWishlistStore.getState().ids).toEqual([]);
  });
});
