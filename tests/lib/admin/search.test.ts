import { describe, expect, it } from "vitest";
import { textFilter } from "@/lib/admin/search";
import { dayRange } from "@/lib/admin/search";

describe("admin search", () => {
  it("looks in every column", () => {
    expect(textFilter(["name", "phone"], "রহিম")).toBe('name.imatch."রহিম",phone.imatch."রহিম"');
  });
  it("takes special characters literally", () => {
    // One backslash for the pattern, doubled because it travels inside quotes.
    expect(textFilter(["name"], "50%,(a)")).toBe('name.imatch."50%,\\\\(a\\\\)"');
    expect(textFilter(["name"], 'a"*')).toBe('name.imatch."a\\"\\\\*"');
  });
  it("finds a mobile typed with Bangla digits, spaces or a country code", () => {
    expect(textFilter(["phone"], "+৮৮ ০১৭১২-৩৪৫৬৭৮")).toBe('phone.imatch."01712345678"');
  });
  it("turns Dhaka days into times", () => {
    expect(dayRange("2026-12-01", "2026-12-02")).toEqual({ from: "2026-12-01T00:00:00+06:00", to: "2026-12-02T23:59:59.999+06:00" });
    expect(dayRange("x", "2026-13-45")).toEqual({ from: null, to: null });
  });
});
