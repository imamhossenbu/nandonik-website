import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroVisual, HERO_PRODUCTS } from "@/components/home/HeroVisual";

describe("HeroVisual", () => {
  it("shows the banner's three real product photos", () => {
    render(<HeroVisual scene="essentials" active />);
    expect(screen.getByRole("img", { name: "আতর" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ছাতা" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "রিচার্জেবল মিনি ফ্যান" })).toBeInTheDocument();
  });

  it("spotlights the attar in the attar scene", () => {
    render(<HeroVisual scene="attar" active />);
    expect(screen.getAllByRole("img", { name: /আতর/ }).length).toBeGreaterThanOrEqual(1);
  });

  it("shows two fans and an umbrella in the summer scene", () => {
    render(<HeroVisual scene="summer" active />);
    expect(screen.getAllByRole("img", { name: /ফ্যান/ })).toHaveLength(2);
    expect(screen.getByRole("img", { name: /ছাতা/ })).toBeInTheDocument();
  });

  it("uses transparent cut-out photos that exist in public/hero", () => {
    for (const p of Object.values(HERO_PRODUCTS)) {
      expect(p.src.startsWith("/hero/")).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "public", p.src)), p.src).toBe(true);
    }
  });
});
