import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroSlider, HeroStatic } from "@/components/home/HeroSlider";
import { HERO_SLIDES } from "@/data/hero-slides";

afterEach(() => vi.useRealTimers());

describe("hero slides data", () => {
  it("uses the owner's four banners, one per category", () => {
    expect(HERO_SLIDES.map((s) => s.image)).toEqual(["/hero/banner-attar-v4.webp", "/hero/banner-honey-v4.webp", "/hero/banner-umbrella-v4.webp", "/hero/banner-fan-v4.webp"]);
    expect(HERO_SLIDES.map((s) => s.href)).toEqual(["/category/attar", "/category/honey", "/category/umbrella", "/category/mini-fan"]);
  });

  it("knows each banner's edge colours, so wide screens fill the sides seamlessly", () => {
    for (const s of HERO_SLIDES) for (const c of s.edges) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("HeroSlider", () => {
  it("shows each banner as a link to its category, described for screen readers", async () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    const names = [/খাঁটি ও দীর্ঘস্থায়ী আতর/, /খাঁটি ও প্রাকৃতিক মধু/, /নির্ভরযোগ্য ছাতা/, /শীতল বাতাস/];
    for (let i = 0; i < HERO_SLIDES.length; i++) {
      fireEvent.click(screen.getByRole("button", { name: `স্লাইড ${i + 1}` }));
      const link = await screen.findByRole("link", { name: names[i] });
      expect(link).toHaveAttribute("href", HERO_SLIDES[i].href);
    }
  });

  it("moves with the arrows", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    fireEvent.click(screen.getByRole("button", { name: "পরের অফার" }));
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("02/04");
    fireEvent.click(screen.getByRole("button", { name: "আগের অফার" }));
    fireEvent.click(screen.getByRole("button", { name: "আগের অফার" }));
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("04/04");
  });

  it("advances on its own", async () => {
    vi.useFakeTimers();
    render(<HeroSlider slides={HERO_SLIDES} />);
    await act(async () => {
      vi.advanceTimersByTime(6500);
    });
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("02/04");
  });

  it("keeps advancing while the mouse is over it", async () => {
    vi.useFakeTimers();
    render(<HeroSlider slides={HERO_SLIDES} />);
    const frame = document.querySelector("[data-hero-frame]") as HTMLElement;
    fireEvent.mouseEnter(frame.parentElement!);
    fireEvent.mouseOver(frame);
    await act(async () => {
      vi.advanceTimersByTime(6500);
    });
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("02/04");
  });

  it("has a counter and dots that jump to a banner", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("01/04");
    fireEvent.click(screen.getByRole("button", { name: "স্লাইড 3" }));
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("03/04");
    expect(screen.getByRole("button", { name: "স্লাইড 3" })).toHaveAttribute("aria-current", "true");
  });

  it("spans the full width with square corners", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    const section = screen.getByRole("region", { name: "অফার ব্যানার" });
    expect(section.className).not.toMatch(/max-w-|px-/);
    const frame = section.querySelector("[data-hero-frame]") as HTMLElement;
    expect(frame.className).not.toMatch(/rounded/);
    expect(frame.querySelector("[class*=rounded]")).toBeNull();
  });

  it("static fallback shows the first banner", () => {
    render(<HeroStatic slides={HERO_SLIDES} />);
    expect(screen.getByRole("link", { name: /খাঁটি ও দীর্ঘস্থায়ী আতর/ })).toHaveAttribute("href", "/category/attar");
  });
});
