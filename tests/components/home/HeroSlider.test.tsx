import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroSlider, HeroStatic } from "@/components/home/HeroSlider";
import { HERO_SLIDES, startingPrice } from "@/data/hero-slides";

afterEach(() => vi.useRealTimers());

describe("hero slides data", () => {
  it("covers every category with its own palette and real product photos", () => {
    expect(HERO_SLIDES.map((s) => s.href)).toEqual(["/category/attar", "/category/honey", "/category/umbrella", "/category/mini-fan"]);
    for (const s of HERO_SLIDES) {
      expect(s.palette.bg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(s.palette.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(s.images.length).toBeGreaterThanOrEqual(2);
      expect(s.word).toMatch(/^[A-Z ]+$/);
      for (const img of s.images) expect(img).toMatch(/^\/products\/.+\.jpg$/);
    }
  });

  it("starts each category at its cheapest product", () => {
    expect(startingPrice("cat-attar")).toBeGreaterThan(0);
    expect(startingPrice("cat-honey")).toBeLessThanOrEqual(450);
  });
});

describe("HeroSlider", () => {
  it("shows the active slide's headline and a link to its category", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getByRole("heading", { level: 2, name: HERO_SLIDES[0].title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: new RegExp(HERO_SLIDES[0].cta) })).toHaveAttribute("href", "/category/attar");
  });

  it("moves with the arrows and dots", async () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    fireEvent.click(screen.getByRole("button", { name: "পরের অফার" }));
    expect(await screen.findByRole("heading", { level: 2, name: HERO_SLIDES[1].title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "স্লাইড 4" }));
    expect(await screen.findByRole("heading", { level: 2, name: HERO_SLIDES[3].title })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "স্লাইড 4" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByRole("button", { name: "পরের অফার" }));
    expect(await screen.findByRole("heading", { level: 2, name: HERO_SLIDES[0].title })).toBeInTheDocument();
  });

  it("advances on its own", async () => {
    vi.useFakeTimers();
    render(<HeroSlider slides={HERO_SLIDES} />);
    await act(async () => {
      vi.advanceTimersByTime(7000);
    });
    expect(screen.getByRole("button", { name: "স্লাইড 2" })).toHaveAttribute("aria-current", "true");
  });

  it("counts slides and previews the next one", () => {
    render(<HeroSlider slides={HERO_SLIDES} />);
    expect(screen.getByTestId("hero-counter")).toHaveTextContent("01/04");
    expect(screen.getByRole("button", { name: new RegExp(`পরের: ${HERO_SLIDES[1].eyebrow}`) })).toBeInTheDocument();
  });

  it("static fallback shows the first slide", () => {
    render(<HeroStatic slides={HERO_SLIDES} />);
    expect(screen.getByRole("heading", { level: 2, name: HERO_SLIDES[0].title })).toBeInTheDocument();
  });
});
