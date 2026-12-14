import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HERO_SLIDES } from "@/data/hero-slides";

describe("HeroSlider", () => {
  it("renders the first slide's headline as real text", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getAllByRole("heading", { name: "সব দরকারি পণ্য এক ঠিকানায়!" }).length).toBeGreaterThan(0);
  });

  it("has a CTA linking to the shop", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    const cta = screen.getAllByRole("link", { name: /এখনই কিনুন/ })[0];
    expect(cta).toHaveAttribute("href", "/shop");
  });

  it("renders one dot per slide", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getAllByRole("button", { name: /স্লাইড/ })).toHaveLength(HERO_SLIDES.length);
  });

  it("shows the banner's trust points and discount", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getAllByText("দেশজুড়ে ক্যাশ অন ডেলিভারি").length).toBeGreaterThan(0);
    expect(screen.getAllByText("50%").length).toBeGreaterThan(0);
  });
});
