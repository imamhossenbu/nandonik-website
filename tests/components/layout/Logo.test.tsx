import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/layout/Logo";

describe("Logo", () => {
  it("shows the owner's mark and Bangla wordmark, linking home", () => {
    const { container } = render(<Logo />);
    const link = screen.getByRole("link", { name: /নান্দনিক/ });
    expect(link).toHaveAttribute("href", "/");
    expect(screen.getByRole("img", { name: "নান্দনিক লোগো" })).toHaveStyle({ maskImage: "url(/brand/mark.png)" });
    expect(screen.getByRole("img", { name: "নান্দনিক" })).toHaveStyle({ maskImage: "url(/brand/wordmark-nandonik.png)" });
    // the old typed Latin name is gone
    expect(container).not.toHaveTextContent("Nandonik");
  });
});
