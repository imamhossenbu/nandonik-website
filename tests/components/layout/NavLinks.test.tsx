import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavLinksView } from "@/components/layout/NavLinks";

describe("NavLinks", () => {
  it("marks the category link active on its page", () => {
    render(<NavLinksView pathname="/category/attar" />);
    expect(screen.getByRole("link", { name: "আতর" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "হোম" })).not.toHaveAttribute("aria-current");
  });

  it("marks home only on the home page and shop on product listing", () => {
    const { rerender } = render(<NavLinksView pathname="/" />);
    expect(screen.getByRole("link", { name: "হোম" })).toHaveAttribute("aria-current", "page");
    rerender(<NavLinksView pathname="/shop" />);
    expect(screen.getByRole("link", { name: "শপ" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "হোম" })).not.toHaveAttribute("aria-current");
  });
});
