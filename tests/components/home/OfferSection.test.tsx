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
    render(<OfferSection products={PRODUCTS} endsAt={null} />);
    expect(screen.getByRole("link", { name: /নিত্যপ্রয়োজনীয় সব পণ্য একসাথে/ })).toHaveAttribute("href", "/shop?sort=discount");
    const top = screen.getByTestId("top-deal");
    expect(top).toHaveTextContent(deals[0].name);
    expect(top).toHaveTextContent(`-${getMaxDiscount(deals[0])}%`);
    expect(within(screen.getByRole("list", { name: "অফারের আরও পণ্য" })).getAllByRole("listitem").length).toBe(Math.min(8, deals.length - 1));
    expect(screen.queryByTestId("offer-countdown")).not.toBeInTheDocument();
  });

  it("counts down to the end date when the owner sets one", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-14T10:00:00Z"));
    render(<OfferSection products={PRODUCTS} endsAt="2026-12-16T12:30:15Z" />);
    act(() => vi.advanceTimersByTime(1000));
    const c = screen.getByTestId("offer-countdown");
    expect(c).toHaveTextContent("2দিন");
    expect(c).toHaveTextContent("02:30:14");
  });

  it("hides the countdown once the offer has ended", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
    render(<OfferSection products={PRODUCTS} endsAt="2026-12-16T12:30:15Z" />);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByTestId("offer-countdown")).not.toBeInTheDocument();
  });
});
