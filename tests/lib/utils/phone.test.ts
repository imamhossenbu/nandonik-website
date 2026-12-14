import { describe, expect, it } from "vitest";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";

describe("normalizePhone", () => {
  it("strips +88 country code", () => {
    expect(normalizePhone("+8801712345678")).toBe("01712345678");
  });
  it("strips 88 country code", () => {
    expect(normalizePhone("8801712345678")).toBe("01712345678");
  });
  it("strips spaces and dashes", () => {
    expect(normalizePhone("01712 345-678")).toBe("01712345678");
  });
  it("converts Bangla digits", () => {
    expect(normalizePhone("০১৭১২৩৪৫৬৭৮")).toBe("01712345678");
  });
});

describe("isValidBdPhone", () => {
  it("accepts a valid number in any accepted format", () => {
    expect(isValidBdPhone("01712345678")).toBe(true);
    expect(isValidBdPhone("+8801912345678")).toBe(true);
  });
  it("rejects 10 digits", () => {
    expect(isValidBdPhone("0171234567")).toBe(false);
  });
  it("rejects invalid operator prefix", () => {
    expect(isValidBdPhone("01212345678")).toBe(false);
  });
});
