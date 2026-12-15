import { z } from "zod";
import { imageField } from "@/lib/validation/image";
import type { SiteContent } from "./defaults";

export const ICON_NAMES = { truck: "ট্রাক", badge: "গ্যারান্টি", return: "ফেরত", zap: "দ্রুত", bag: "ব্যাগ", phone: "ফোন", hand: "টাকা", gift: "উপহার", shield: "নিরাপদ", clock: "সময়", heart: "ভালোবাসা", star: "তারা", leaf: "প্রাকৃতিক", box: "প্যাকেট", chat: "কথা", pin: "ঠিকানা", camera: "ক্যামেরা", calendar: "তারিখ" } as const;
export type IconName = keyof typeof ICON_NAMES;

interface Base {
  name: string;
  label: string;
  hint?: string;
}
export type ContentField = Base &
  (
    | { kind: "text" | "area"; max: number; placeholder?: string; optional?: boolean }
    | { kind: "link" | "image" | "banner" | "icon" | "category" }
    | { kind: "switch" }
    | { kind: "choice"; options: { value: string; label: string }[] }
    | { kind: "list"; fields: ContentField[]; min: number; maxItems: number; /** One item, as in "আরেকটি প্রশ্ন". */ item: string; /** The field that names a closed item. */ title: string }
  );

interface Section {
  name: string;
  /** What it is, in the list of sections. */
  about: string;
  fields: ContentField[];
}

const text = (name: string, label: string, max = 120, o: { hint?: string; optional?: boolean; placeholder?: string } = {}): ContentField => ({ kind: "text", name, label, max, ...o });
const area = (name: string, label: string, max = 600, o: { hint?: string; optional?: boolean; placeholder?: string } = {}): ContentField => ({ kind: "area", name, label, max, ...o });
const kicker = text("kicker", "শিরোনামের ওপরের ছোট লেখা", 40, { optional: true, placeholder: "যেমন: OUR STORY" });
const title = text("title", "শিরোনাম", 120, { placeholder: "বড় করে যা লেখা থাকবে" });
const subtitle = text("subtitle", "শিরোনামের নিচের লেখা", 160, { optional: true, placeholder: "এক লাইনে ছোট করে" });
const CHARGES = "{inside} আর {outside} লিখলে সেখানে সেটিংসের ডেলিভারি চার্জ বসে যাবে";
const questions: ContentField = {
  kind: "list", name: "items", label: "প্রশ্ন ও উত্তর", item: "প্রশ্ন", title: "q", min: 1, maxItems: 20,
  fields: [text("q", "প্রশ্ন", 160, { placeholder: "যেমন: ডেলিভারি চার্জ কত?" }), area("a", "উত্তর", 1000, { placeholder: "ক্রেতাকে যেভাবে বলতেন, সেভাবেই লিখুন", hint: CHARGES })],
};

const intro = area("intro", "শিরোনামের নিচের লেখা", 300, { placeholder: "এক বা দুই লাইনে পাতার কথা" });
const EMPTY = "সব মুছে দিলে এই অংশটি দেখাবে না";
const points = (name: string, label: string, item: string, maxItems: number, hint?: string): ContentField => ({
  kind: "list", name, label, item, title: "title", min: 0, maxItems,
  fields: [{ kind: "icon", name: "icon", label: "আইকন" }, text("title", "শিরোনাম", 60, { placeholder: "অল্প কথায়" }), area("text", "লেখা", 300, { placeholder: "এক বা দুই লাইনে", hint })],
});
const lines = (name: string, label: string): ContentField => ({ kind: "list", name, label, item: "লাইন", title: "text", min: 1, maxItems: 12, fields: [text("text", "লেখা", 200, { placeholder: "একটি কারণ" })] });

export const SECTIONS = {
  hero: {
    name: "ওপরের বড় ব্যানার",
    about: "সবার আগে দেখা যায়, নিজে থেকে বদলায়",
    fields: [{
      kind: "list", name: "slides", label: "ব্যানার", item: "ব্যানার", title: "alt", min: 1, maxItems: 8,
      fields: [
        { kind: "banner", name: "banner", label: "ছবি", hint: "চওড়া ছবি দিন (16:9), সবচেয়ে ভালো 2400×1350" },
        text("alt", "ব্যানারে কী আছে", 250, { placeholder: "যেমন: প্রিমিয়াম আতর, এখনই কিনুন", hint: "ছবি না এলে, আর Google-এ এই লেখাটি কাজে লাগে" }),
        { kind: "link", name: "href", label: "চাপ দিলে কোথায় যাবে" },
        { kind: "switch", name: "visible", label: "এই ব্যানার দেখান" },
      ],
    }],
  },
  trust: {
    name: "বিশ্বাসের চারটি কারণ",
    about: "ক্যাশ অন ডেলিভারি, রিটার্ন ইত্যাদি। পণ্যের পাতাতেও থাকে",
    fields: [{ kind: "list", name: "points", label: "কারণ", item: "কারণ", title: "title", min: 2, maxItems: 4, fields: [{ kind: "icon", name: "icon", label: "আইকন" }, text("title", "লেখা", 60, { placeholder: "যেমন: সহজ রিটার্ন" }), text("text", "ছোট লেখা", 80, { placeholder: "যেমন: সমস্যা হলে 7 দিনের মধ্যে" })] }],
  },
  categories: { name: "ক্যাটাগরি", about: "ছবি আর নাম আসে ক্যাটাগরির পাতা থেকে", fields: [title, subtitle] },
  offers: {
    name: "স্পেশাল অফার",
    about: "ছাড়ের পণ্য নিজে থেকে আসে। কোনো ছাড় না থাকলে দেখায় না",
    fields: [kicker, title, subtitle, { kind: "image", name: "image", label: "ব্যানারের ছবি", hint: "চওড়া ছবি (16:9)" }, text("alt", "ব্যানারে কী আছে", 250, { placeholder: "যেমন: ঈদ অফার, 30% পর্যন্ত ছাড়" }), { kind: "link", name: "href", label: "চাপ দিলে কোথায় যাবে" }],
  },
  steps: {
    name: "কীভাবে অর্ডার করবেন",
    about: "তিন ধাপে বোঝানো",
    fields: [kicker, title, { kind: "switch", name: "showCharges", label: "ডেলিভারি চার্জ দেখান", hint: "টাকার অঙ্ক সেটিংস থেকে আসে" }, { kind: "list", name: "items", label: "ধাপ", item: "ধাপ", title: "title", min: 2, maxItems: 3, fields: [{ kind: "icon", name: "icon", label: "আইকন" }, text("title", "ধাপের নাম", 80, { placeholder: "যেমন: পণ্য বেছে অর্ডার করুন" }), area("text", "বিস্তারিত", 200, { placeholder: "এই ধাপে ক্রেতা কী করবেন" })] }],
  },
  spotlight: {
    name: "কালেকশন স্পটলাইট",
    about: "ক্যাটাগরি ধরে বড় ছবি আর চারটি পণ্য",
    fields: [kicker, title, { kind: "list", name: "items", label: "কালেকশন", item: "কালেকশন", title: "category", min: 0, maxItems: 20, fields: [{ kind: "category", name: "category", label: "ক্যাটাগরি" }, area("text", "ছবির ওপরের লেখা", 200, { placeholder: "এই কালেকশন নিয়ে এক লাইন" }), { kind: "image", name: "photo", label: "ছবি" }] }],
  },
  newest: { name: "নতুন পণ্য", about: "“নতুন” চালু থাকা পণ্য নিজে থেকে আসে", fields: [title, subtitle, { kind: "choice", name: "count", label: "কয়টি দেখাবে", options: [{ value: "4", label: "4টি" }, { value: "8", label: "8টি" }, { value: "12", label: "12টি" }] }] },
  reviews: {
    name: "গ্রাহকদের রিভিউ",
    about: "আপনি যে রিভিউ অনুমোদন করেন সেগুলো আসে",
    fields: [kicker, title, subtitle, { kind: "switch", name: "showSamples", label: "আসল রিভিউ না থাকলে নমুনা দেখান", hint: "“নমুনা রিভিউ” লেখা থাকে। একটি আসল রিভিউ অনুমোদন করলেই নমুনাগুলো চলে যায়" }],
  },
  story: {
    name: "আমাদের গল্প",
    about: "দুটি ছবি, লেখা আর তিনটি প্রতিশ্রুতি",
    fields: [kicker, title, area("text", "গল্প", 1000, { placeholder: "দোকানটা কেন, কাদের জন্য" }), { kind: "image", name: "photo1", label: "বড় ছবি" }, { kind: "image", name: "photo2", label: "ছোট ছবি" }, { kind: "list", name: "promises", label: "প্রতিশ্রুতি", item: "প্রতিশ্রুতি", title: "value", min: 1, maxItems: 3, fields: [text("value", "বড় লেখা", 20, { placeholder: "যেমন: 7 দিন" }), text("text", "ছোট লেখা", 60, { placeholder: "যেমন: সহজ রিটার্ন" })] }, text("button", "লিংকের লেখা", 60, { placeholder: "যেমন: আরও জানুন" }), { kind: "link", name: "href", label: "লিংক কোথায় যাবে" }],
  },
  faq: { name: "সাধারণ প্রশ্ন (FAQ)", about: "হোম পেজের প্রশ্ন ও উত্তর", fields: [title, text("asideTitle", "পাশের শিরোনাম", 80, { placeholder: "যেমন: কিছু জানার আছে?" }), area("asideText", "পাশের লেখা", 250, { placeholder: "এক বা দুই লাইনে" }), questions] },
  newsletter: { name: "নিউজলেটার", about: "ইমেইল নেওয়ার বাক্স", fields: [title, area("text", "লেখা", 250, { placeholder: "ইমেইল দিলে কী পাবেন" }), text("placeholder", "বাক্সের ভেতরের হালকা লেখা", 60, { placeholder: "যেমন: আপনার ইমেইল" }), text("button", "বাটনের লেখা", 30, { placeholder: "যেমন: খবর চাই" })] },
  cta: { name: "শেষের ডাক", about: "পাতার নিচে কেনার বাটন", fields: [title, text("text", "লেখা", 200, { placeholder: "এক লাইনে" }), text("button", "প্রথম বাটন", 40, { placeholder: "যেমন: এখনই শপিং করুন" }), { kind: "link", name: "href", label: "প্রথম বাটন কোথায় যাবে" }, text("button2", "দ্বিতীয় বাটন", 40, { placeholder: "যেমন: অর্ডার ট্র্যাক করুন" }), { kind: "link", name: "href2", label: "দ্বিতীয় বাটন কোথায় যাবে" }] },
  site: { name: "ওপরের সরু লাইন ও ফুটার", about: "সব পাতায় থাকে", fields: [text("strip", "একেবারে ওপরের লাইন", 80, { placeholder: "যেমন: দেশজুড়ে ক্যাশ অন ডেলিভারি" }), area("about", "ফুটারে দোকানের পরিচয়", 250, { placeholder: "দোকান নিয়ে এক বা দুই লাইন" }), text("badge1", "ফুটারের প্রথম চিহ্ন", 30, { placeholder: "যেমন: ক্যাশ অন ডেলিভারি" }), text("badge2", "ফুটারের দ্বিতীয় চিহ্ন", 30, { placeholder: "যেমন: 100% কোয়ালিটি" })] },
  aboutPage: {
    name: "“আমাদের সম্পর্কে” পাতা",
    about: "দোকানের গল্প আর পরিচয়। ছবিগুলো ক্যাটাগরির পাতা থেকে আসে",
    fields: [
      kicker, title, intro,
      text("storyKicker", "গল্পের ওপরের ছোট লেখা", 60, { optional: true, placeholder: "যেমন: কেন নান্দনিক?" }),
      text("storyTitle", "গল্পের শিরোনাম", 80, { placeholder: "যেমন: আমাদের গল্প" }),
      area("story", "গল্প", 3000, { placeholder: "দোকানটা কীভাবে শুরু হলো, কাদের জন্য", hint: "ফাঁকা লাইন দিলে নতুন প্যারা হবে" }),
      { kind: "list", name: "stats", label: "বড় সংখ্যা", item: "সংখ্যা", title: "label", min: 0, maxItems: 4, hint: EMPTY, fields: [text("value", "সংখ্যা", 20, { placeholder: "যেমন: 64", hint: "{categories} লিখলে সেখানে ক্যাটাগরির সংখ্যা বসে যাবে" }), text("label", "নিচের লেখা", 40, { placeholder: "যেমন: জেলায় ডেলিভারি" })] },
      text("valuesTitle", "মূল্যবোধের শিরোনাম", 80, { placeholder: "যেমন: আমাদের মূল্যবোধ" }),
      text("valuesSubtitle", "মূল্যবোধের ছোট লেখা", 160, { optional: true, placeholder: "এক লাইনে" }),
      { ...points("values", "মূল্যবোধ", "মূল্যবোধ", 8), hint: EMPTY },
      text("notesTitle", "ক্যাটাগরির শিরোনাম", 80, { placeholder: "যেমন: আমরা যা বিক্রি করি" }),
      text("notesSubtitle", "ক্যাটাগরির ছোট লেখা", 160, { optional: true, placeholder: "এক লাইনে" }),
      { kind: "list", name: "notes", label: "ক্যাটাগরি নিয়ে কথা", item: "কথা", title: "category", min: 0, maxItems: 20, hint: "সব ক্যাটাগরি নিজে থেকেই দেখায়, এখানে শুধু তাদের লেখা", fields: [{ kind: "category", name: "category", label: "ক্যাটাগরি" }, area("text", "লেখা", 200, { placeholder: "এই পণ্যগুলো কেমন", hint: "শুধু সত্যি কথা লিখুন, ক্রেতা এটা দেখেই ভরসা করেন" })] },
      text("ctaTitle", "শেষের শিরোনাম", 80, { placeholder: "যেমন: আজই কেনাকাটা শুরু করুন" }),
      text("ctaText", "শেষের লেখা", 200, { optional: true, placeholder: "এক লাইনে" }),
      text("ctaButton", "বাটনের লেখা", 40, { placeholder: "যেমন: শপিং শুরু করুন" }),
      { kind: "link", name: "ctaHref", label: "বাটন কোথায় যাবে" },
    ],
  },
  returnPage: {
    name: "“রিটার্ন পলিসি” পাতা",
    about: "ফেরতের নিয়ম। যা লিখবেন, সেটাই ক্রেতাকে দেওয়া কথা",
    fields: [
      kicker, title, intro,
      { ...points("highlights", "মূল কথা", "কথা", 3), hint: EMPTY },
      text("stepsTitle", "ধাপের শিরোনাম", 80, { placeholder: "যেমন: কীভাবে রিটার্ন করবেন" }),
      { ...points("steps", "ধাপ", "ধাপ", 8, "{phone} লিখলে সেখানে সেটিংসের ফোন নম্বর বসে যাবে"), hint: EMPTY },
      text("yesTitle", "“যাবে” তালিকার শিরোনাম", 60, { placeholder: "যেমন: রিটার্ন করা যাবে" }),
      lines("yes", "কখন রিটার্ন করা যাবে"),
      text("noTitle", "“যাবে না” তালিকার শিরোনাম", 60, { placeholder: "যেমন: রিটার্ন করা যাবে না" }),
      lines("no", "কখন রিটার্ন করা যাবে না"),
      text("notesTitle", "পণ্যভেদে নিয়মের শিরোনাম", 80, { placeholder: "যেমন: ক্যাটাগরি অনুযায়ী নিয়ম" }),
      { kind: "list", name: "notes", label: "পণ্যভেদে নিয়ম", item: "নিয়ম", title: "name", min: 0, maxItems: 20, hint: EMPTY, fields: [text("name", "কোন পণ্য", 60, { placeholder: "যেমন: মধু" }), area("text", "নিয়ম", 400, { placeholder: "এই পণ্য ফেরতের নিয়ম" })] },
      text("refundTitle", "রিফান্ডের শিরোনাম", 60, { placeholder: "যেমন: রিফান্ড" }),
      area("refundText", "রিফান্ডের নিয়ম", 800, { placeholder: "কত দিনে, কীভাবে টাকা ফেরত দেন" }),
      text("refundButton", "বাটনের লেখা", 40, { placeholder: "যেমন: রিটার্নের অনুরোধ করুন", hint: "বাটনটি যোগাযোগ পাতায় নিয়ে যায়" }),
    ],
  },
  contactFaq: { name: "যোগাযোগ পাতার প্রশ্ন", about: "“যোগাযোগ” পাতার প্রশ্ন ও উত্তর", fields: [questions] },
  returnFaq: { name: "রিটার্ন পাতার প্রশ্ন", about: "“রিটার্ন পলিসি” পাতার প্রশ্ন ও উত্তর", fields: [questions] },
} satisfies Record<Exclude<keyof SiteContent, "layout">, Section> as Record<Exclude<keyof SiteContent, "layout">, Section>;

export type SectionKey = keyof typeof SECTIONS;
export const isSection = (key: string): key is SectionKey => Object.hasOwn(SECTIONS, key);
/** Sections outside the home page: always shown, so not in its order. */
export const ELSEWHERE: SectionKey[] = ["site", "aboutPage", "returnPage", "returnFaq", "contactFaq"];

/** A page of this site, or a full https address. */
export const linkField = z.string().trim().max(500).regex(/^(\/(?![/\\])|https:\/\/[^\s/])\S*$/, "সাইটের কোনো পাতা, বা https:// দিয়ে পুরো লিংক দিন");

function fieldSchema(f: ContentField): z.ZodType {
  switch (f.kind) {
    case "text":
    case "area": {
      const s = z.string().trim().max(f.max, `${f.max} অক্ষরের মধ্যে রাখুন`);
      return f.optional ? s : s.min(1, "এটি খালি রাখা যাবে না");
    }
    case "link": return linkField;
    case "image": return imageField;
    case "banner": return z.object({ src: imageField, edges: z.array(z.string().regex(/^#[0-9a-f]{6}$/)).length(2) });
    case "icon": return z.enum(Object.keys(ICON_NAMES));
    case "category": return z.string().min(1, "ক্যাটাগরি বেছে নিন").max(100);
    case "switch": return z.boolean();
    case "choice": return z.enum(f.options.map((o) => o.value));
    case "list": return z.array(objectSchema(f.fields)).min(f.min, `কমপক্ষে ${f.min}টি রাখুন`).max(f.maxItems, `সর্বোচ্চ ${f.maxItems}টি রাখা যায়`);
  }
}
const objectSchema = (fields: ContentField[]) => z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])));

export const sectionSchema = (key: SectionKey) => objectSchema(SECTIONS[key].fields);
export const layoutSchema = z.object({ order: z.array(z.object({ key: z.string().max(40), visible: z.boolean() })).max(40) });

/** An empty item for a list. */
export function blank(fields: ContentField[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.name, f.kind === "switch" ? true : f.kind === "list" ? [] : f.kind === "icon" ? "star" : f.kind === "choice" ? f.options[0].value : f.kind === "banner" ? { src: "", edges: ["#f5f5f7", "#f5f5f7"] } : ""]));
}
