import { describe, expect, it } from "vitest";
import { addDays, addMonths, dayLabel, dayOf, daysBetween, monthGrid, rangeLabel } from "@/lib/utils/dates";

describe("calendar days", () => {
  it("takes the day in Dhaka, not in London", () => {
    expect(dayOf(Date.parse("2026-12-15T18:30:00Z"))).toBe("2026-12-16");
  });
  it("adds days and months across a year end, keeping the day inside the month", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
  });
  it("counts both ends of a range", () => {
    expect(daysBetween("2026-12-01", "2026-12-07")).toBe(7);
  });
  it("lays a month out in weeks that start on Saturday", () => {
    const g = monthGrid("2026-12-01");
    expect(g[0]).toBe("2026-11-28"); // 1 December 2026 is a Tuesday
    expect(g).toHaveLength(42);
    expect(g).toContain("2026-12-31");
  });
  it("names days and ranges shortly", () => {
    expect(dayLabel("2026-12-05")).toBe("5 ডিসেম্বর 2026");
    expect(rangeLabel("2026-12-01", "2026-12-07")).toBe("1 – 7 ডিসেম্বর 2026");
    expect(rangeLabel("2026-11-28", "2026-12-07")).toBe("28 নভেম্বর – 7 ডিসেম্বর 2026");
    expect(rangeLabel("2026-12-07", "2026-12-07")).toBe("7 ডিসেম্বর 2026");
    expect(rangeLabel("2026-12-07", "")).toBe("7 ডিসেম্বর 2026 থেকে");
    expect(rangeLabel("", "2026-12-07")).toBe("7 ডিসেম্বর 2026 পর্যন্ত");
  });
});
