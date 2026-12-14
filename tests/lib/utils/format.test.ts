import { describe, expect, it } from "vitest";
import { discountPercent, formatNumber, formatPrice } from "@/lib/utils/format";

describe("formatPrice", () => {
  it("formats with taka sign and English digits (easier to read than Bangla digits)", () => {
    expect(formatPrice(1200)).toBe("৳1,200");
  });
  it("uses lakh grouping", () => {
    expect(formatPrice(120000)).toBe("৳1,20,000");
  });
});

describe("formatNumber", () => {
  it("keeps English digits", () => {
    expect(formatNumber(50)).toBe("50");
    expect(formatNumber("01712")).toBe("01712");
  });
});

describe("discountPercent", () => {
  it("returns rounded percent off", () => {
    expect(discountPercent(750, 1500)).toBe(50);
  });
  it("returns null without a compare price", () => {
    expect(discountPercent(750)).toBeNull();
  });
  it("returns null when compare price is not higher", () => {
    expect(discountPercent(1500, 1000)).toBeNull();
  });
});

import { formatDate } from "@/lib/utils/format";

describe("formatDate", () => {
  it("shows Dhaka time with a Bangla month and English digits", () => {
    expect(formatDate("2026-12-10T10:05:00.000Z")).toBe("10 ডিসেম্বর 2026");
    expect(formatDate("2026-12-10T19:30:00.000Z", true)).toBe("11 ডিসেম্বর 2026, 1:30 AM");
  });
});
