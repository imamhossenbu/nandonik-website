import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const refreshOffers = vi.hoisted(() => vi.fn(async () => true));
const refresh = vi.hoisted(() => vi.fn());
vi.mock("@/lib/actions/offers", () => ({ refreshOffers }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
const router = { refresh };

import { OfferClock } from "@/components/layout/OfferClock";

const T = Date.parse("2026-12-15T10:00:00Z");
const at = (ms: number) => new Date(T + ms).toISOString();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T);
  refresh.mockClear();
  refreshOffers.mockClear().mockResolvedValue(true);
});
afterEach(() => vi.useRealTimers());

it("asks for new prices the moment an offer starts or ends", async () => {
  render(<OfferClock changesAt={at(60_000)} />);
  await act(() => vi.advanceTimersByTimeAsync(59_000));
  expect(refreshOffers).not.toHaveBeenCalled();
  await act(() => vi.advanceTimersByTimeAsync(2_000));
  expect(refreshOffers).toHaveBeenCalledExactlyOnceWith(at(60_000));
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("asks at once when a saved page is older than the change", async () => {
  render(<OfferClock changesAt={at(-5_000)} />);
  await act(() => vi.advanceTimersByTimeAsync(1_000));
  expect(refreshOffers).toHaveBeenCalledTimes(1);
});

it("does not keep asking when this device's clock is ahead", async () => {
  refreshOffers.mockResolvedValue(false);
  render(<OfferClock changesAt={at(-5_000)} />);
  await act(() => vi.advanceTimersByTimeAsync(3600_000));
  expect(refreshOffers.mock.calls.length).toBeLessThanOrEqual(5);
});

it("does nothing when no offer is planned", async () => {
  render(<OfferClock changesAt={null} />);
  await act(() => vi.advanceTimersByTimeAsync(3600_000));
  expect(refreshOffers).not.toHaveBeenCalled();
});
