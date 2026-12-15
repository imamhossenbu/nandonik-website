import { describe, expect, it } from "vitest";
import { getDeliveryCharge, getDeliveryZone } from "@/lib/utils/delivery";
import { DISTRICTS } from "@/data/districts";

const charges = { inside_dhaka: 60, outside_dhaka: 120 };

describe("delivery", () => {
  it("charges 60 inside Dhaka", () => {
    expect(getDeliveryCharge("ঢাকা", charges)).toBe(60);
    expect(getDeliveryZone("ঢাকা")).toBe("inside_dhaka");
  });
  it("charges 120 outside Dhaka", () => {
    expect(getDeliveryCharge("চট্টগ্রাম", charges)).toBe(120);
    expect(getDeliveryZone("চট্টগ্রাম")).toBe("outside_dhaka");
  });
  it("lists all 64 districts including Dhaka, without duplicates", () => {
    expect(DISTRICTS).toHaveLength(64);
    expect(new Set(DISTRICTS).size).toBe(64);
    expect(DISTRICTS).toContain("ঢাকা");
  });
});
