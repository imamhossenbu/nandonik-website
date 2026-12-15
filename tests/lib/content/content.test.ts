import { describe, expect, it } from "vitest";
import { DEFAULTS } from "@/lib/content/defaults";
import { SECTIONS, sectionSchema, type SectionKey } from "@/lib/content/fields";
import { fillCharges, fillPhone, paragraphs, readContent } from "@/lib/content/read";

const keys = Object.keys(SECTIONS) as SectionKey[];

describe("home page content", () => {
  it("accepts the starting text of every section", () => {
    for (const k of keys) expect(sectionSchema(k).safeParse(DEFAULTS[k]).error?.issues, k).toBeUndefined();
  });
  it("uses what was saved, and the starting text where nothing or something broken was saved", () => {
    const c = readContent([
      { section: "cta", data: { ...DEFAULTS.cta, title: "আজই কিনুন" } },
      { section: "faq", data: { items: "broken" } },
    ]);
    expect(c.cta.title).toBe("আজই কিনুন");
    expect(c.faq).toEqual(DEFAULTS.faq);
    expect(c.story).toEqual(DEFAULTS.story);
  });
  it("keeps the saved order, leaves out unknown sections and adds new ones at the end", () => {
    const { layout } = readContent([{ section: "layout", data: { order: [{ key: "faq", visible: true }, { key: "gone", visible: true }, { key: "hero", visible: false }] } }]);
    expect(layout.order.slice(0, 2)).toEqual([{ key: "faq", visible: true }, { key: "hero", visible: false }]);
    expect(new Set(layout.order.map((s) => s.key)).size).toBe(DEFAULTS.layout.order.length);
    expect(layout.order).toHaveLength(DEFAULTS.layout.order.length);
  });
  it("refuses links and pictures that lead out of the site in unsafe ways", () => {
    const cta = (href: string) => sectionSchema("cta").safeParse({ ...DEFAULTS.cta, href }).success;
    expect(cta("/shop")).toBe(true);
    expect(cta("https://www.facebook.com/x")).toBe(true);
    for (const bad of ["javascript:alert(1)", "//evil.example", "http://x.y", "shop", ""]) expect(cta(bad), bad).toBe(false);
    const story = (photo1: string) => sectionSchema("story").safeParse({ ...DEFAULTS.story, photo1 }).success;
    expect(story("/stock/a.webp")).toBe(true);
    expect(story("https://evil.example/a.png")).toBe(false);
  });
  it("puts the shop's number into a text, and leaves no gap when there is none", () => {
    expect(fillPhone("ফোন {phone} বা মেসেজে জানান।", "01712345678")).toBe("ফোন (01712345678) বা মেসেজে জানান।");
    expect(fillPhone("ফোন {phone} বা মেসেজে জানান।", "")).toBe("ফোন বা মেসেজে জানান।");
    expect(fillPhone("জানান {phone}।", "")).toBe("জানান।");
  });
  it("makes a paragraph of each part between empty lines", () => {
    expect(paragraphs("এক\n\n দুই\nতিন \n \n\nচার\n")).toEqual(["এক", "দুই\nতিন", "চার"]);
  });
  it("starts without claims about the goods that only the owner can make", () => {
    expect(JSON.stringify([DEFAULTS.aboutPage, DEFAULTS.returnPage])).not.toMatch(/প্রিজারভেটিভ|মৌয়াল|সরাসরি উৎস|অ্যালকোহলমুক্ত|নিঃশব্দ/);
  });
  it("puts the delivery charges of the settings into a text", () => {
    expect(fillCharges("ভেতরে {inside}, বাইরে {outside}", { inside_dhaka: 70, outside_dhaka: 1300 })).toBe("ভেতরে ৳70, বাইরে ৳1,300");
  });
});
