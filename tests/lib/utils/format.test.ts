import { describe, expect, it } from "vitest";
import { discountPercent, formatPrice, toBanglaDigits } from "@/lib/utils/format";

describe("formatPrice", () => {
  it("formats with taka sign and Bangla digits", () => {
    expect(formatPrice(1200)).toBe("৳১,২০০");
  });
  it("uses lakh grouping", () => {
    expect(formatPrice(120000)).toBe("৳১,২০,০০০");
  });
});

describe("toBanglaDigits", () => {
  it("converts digits", () => {
    expect(toBanglaDigits(50)).toBe("৫০");
    expect(toBanglaDigits("01712")).toBe("০১৭১২");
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
