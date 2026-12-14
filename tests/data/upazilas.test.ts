import { describe, expect, it } from "vitest";
import { DISTRICTS } from "@/data/districts";
import { UPAZILAS } from "@/data/upazilas";

const nfc = (s: string) => s.normalize("NFC");
const names = (d: string) => UPAZILAS[d].map(([bn]) => nfc(bn));
const city = (d: string) => UPAZILAS[d].filter((u) => u[2] === "city").map(([bn]) => nfc(bn));

describe("upazilas", () => {
  it("covers every district without duplicates", () => {
    for (const d of DISTRICTS) {
      expect(UPAZILAS[d]?.length, d).toBeGreaterThan(0);
      expect(new Set(names(d)).size, d).toBe(names(d).length);
    }
  });

  it("lists the metropolitan thanas of the four city corporations", () => {
    expect(city("ঢাকা")).toContain("ধানমন্ডি");
    // CMP has 16 thanas; Karnaphuli is already an upazila. RMP has 12; Paba is already an upazila. KMP has 8.
    expect(city("চট্টগ্রাম")).toHaveLength(15);
    expect(city("চট্টগ্রাম")).toEqual(expect.arrayContaining(["পাঁচলাইশ", "ডবলমুরিং", "খুলশী", "পতেঙ্গা"]));
    expect(city("রাজশাহী")).toHaveLength(11);
    expect(city("রাজশাহী")).toEqual(expect.arrayContaining([nfc("বোয়ালিয়া"), nfc("রাজপাড়া"), "শাহ মখদুম"]));
    expect(city("খুলনা")).toHaveLength(8);
    expect(city("খুলনা")).toEqual(expect.arrayContaining(["খালিশপুর", "সোনাডাঙ্গা", "দৌলতপুর", "খানজাহান আলী"]));
    for (const d of ["চট্টগ্রাম", "রাজশাহী", "খুলনা"]) expect(names(d).some((n) => n.includes("মহানগর")), d).toBe(false);
  });
});
