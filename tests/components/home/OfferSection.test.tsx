import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OfferSection, offerDeals } from "@/components/home/OfferSection";
import { PRODUCTS } from "@/data/products";
import { getMaxDiscount } from "@/lib/utils/catalog";

afterEach(() => vi.useRealTimers());

describe("offer deals", () => {
  it("keeps only discounted products, biggest discount first", () => {
    const deals = offerDeals(PRODUCTS);
    expect(deals.length).toBeGreaterThan(1);
    expect(deals.every((p) => getMaxDiscount(p) > 0)).toBe(true);
    for (let i = 1; i < deals.length; i++) expect(getMaxDiscount(deals[i - 1])).toBeGreaterThanOrEqual(getMaxDiscount(deals[i]));
  });
});

describe("OfferSection", () => {
  it("shows the offer banner, the top deal and the other deals", () => {
    const deals = offerDeals(PRODUCTS);
    render(<OfferSection products={PRODUCTS} />);
    expect(screen.getByRole("link", { name: /নিত্যপ্রয়োজনীয় সব পণ্য একসাথে/ })).toHaveAttribute("href", "/shop?sort=discount");
    const top = screen.getByTestId("top-deal");
    expect(top).toHaveTextContent(deals[0].name);
    expect(top).toHaveTextContent(`-${getMaxDiscount(deals[0])}%`);
    expect(within(screen.getByRole("list", { name: "অফারের আরও পণ্য" })).getAllByRole("listitem").length).toBe(Math.min(8, deals.length - 1));
    expect(screen.queryByTestId("offer-countdown")).not.toBeInTheDocument();
  });

  const timed = (countdown: boolean) => {
    const last = offerDeals(PRODUCTS).at(-1)!;
    return PRODUCTS.map((p) => (p.id === last.id ? { ...p, offer: { endsAt: "2026-12-16T12:30:15Z", countdown } } : p));
  };
  const at = (time: string) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(time));
  };

  it("puts a timed offer first and counts down to its end", () => {
    at("2026-12-14T10:00:00Z");
    const products = timed(true);
    render(<OfferSection products={products} />);
    act(() => vi.advanceTimersByTime(1000));
    const top = screen.getByTestId("top-deal");
    expect(top).toHaveTextContent(products.find((p) => p.offer)!.name);
    expect(within(top).getByRole("timer")).toHaveTextContent("2দিন02ঘণ্টা30মিনিট14সেকেন্ড");
  });

  it("shows no countdown when the owner switched it off", () => {
    at("2026-12-14T10:00:00Z");
    render(<OfferSection products={timed(false)} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  });

  it("hides the countdown once the offer has ended", () => {
    at("2026-12-16T12:30:14Z");
    render(<OfferSection products={timed(true)} />);
    act(() => vi.advanceTimersByTime(0));
    expect(screen.getByRole("timer")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  });
});
