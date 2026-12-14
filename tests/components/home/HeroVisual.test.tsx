import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroVisual } from "@/components/home/HeroVisual";

describe("HeroVisual", () => {
  it("draws the banner's three products as illustrations, not photos", () => {
    const { container } = render(<HeroVisual scene="essentials" active />);
    expect(screen.getByRole("img", { name: "আতরের বোতল" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ছাতা" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "রিচার্জেবল মিনি ফ্যান" })).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });

  it("draws three attar bottles for the attar scene", () => {
    render(<HeroVisual scene="attar" active />);
    expect(screen.getAllByRole("img", { name: /আতর/ })).toHaveLength(3);
  });

  it("draws fans and an umbrella for the summer scene", () => {
    render(<HeroVisual scene="summer" active />);
    expect(screen.getAllByRole("img", { name: /ফ্যান/ })).toHaveLength(2);
    expect(screen.getByRole("img", { name: /ছাতা/ })).toBeInTheDocument();
  });
});
