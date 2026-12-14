import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroSlider, HeroStatic } from "@/components/home/HeroSlider";
import { HERO_SLIDES } from "@/data/hero-slides";

describe("HeroSlider", () => {
  it("uses the owner's banner images", () => {
    expect(HERO_SLIDES.map((s) => s.image)).toEqual(["/hero/slide-attar-v2.webp", "/hero/slide-honey-v2.webp", "/hero/slide-umbrella-v2.webp", "/hero/slide-fan-v2.webp"]);
  });

  it("shows each banner as a link to its category with descriptive alt text", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    const attar = screen.getAllByRole("link", { name: /খাঁটি ও দীর্ঘস্থায়ী আতর/ })[0];
    expect(attar).toHaveAttribute("href", "/category/attar");
    expect(screen.getAllByRole("link", { name: /নির্ভরযোগ্য ছাতা/ })[0]).toHaveAttribute("href", "/category/umbrella");
    expect(screen.getAllByRole("link", { name: /শীতল বাতাস/ })[0]).toHaveAttribute("href", "/category/mini-fan");
    expect(screen.getAllByRole("link", { name: /খাঁটি ও প্রাকৃতিক মধু/ })[0]).toHaveAttribute("href", "/category/honey");
    expect(screen.getAllByRole("img", { name: /খাঁটি ও দীর্ঘস্থায়ী আতর/ }).length).toBeGreaterThan(0);
  });

  it("renders one dot per slide", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getAllByRole("button", { name: /স্লাইড/ })).toHaveLength(HERO_SLIDES.length);
  });

  it("static fallback shows the first banner", () => {
    render(<HeroStatic slides={HERO_SLIDES} />);
    expect(screen.getByRole("link", { name: /খাঁটি ও দীর্ঘস্থায়ী আতর/ })).toHaveAttribute("href", "/category/attar");
  });
});
