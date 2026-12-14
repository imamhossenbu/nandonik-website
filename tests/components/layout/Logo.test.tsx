import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/layout/Logo";

describe("Logo", () => {
  it("shows the bag-and-star mark with the store name, linking home", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: /Nandonik/ });
    expect(link).toHaveAttribute("href", "/");
    expect(screen.getByRole("img", { name: "Nandonik লোগো" })).toBeInTheDocument();
  });
});
