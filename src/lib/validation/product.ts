import { z } from "zod";
import { toEnglishDigits } from "@/lib/utils/digits";
import { isValidBdPhone, normalizePhone } from "@/lib/utils/phone";
import { emailField } from "./account";
import { imageField as image } from "./image";

const MAX = 9_999_999;
/** A whole number from a text box, also typed with Bangla digits; empty is null. */
const typed = (v: unknown) => {
  if (typeof v !== "string") return v;
  const s = toEnglishDigits(v).replace(/[,\s৳]/g, "");
  return s === "" ? null : Number(s);
};
const whole = (min: number, max: number, message: string) => z.preprocess(typed, z.number({ error: message }).int(message).min(min, message).max(max, message));
const price = whole(1, MAX, "সঠিক দাম দিন");
const oldPrice = z.preprocess(typed, z.number({ error: "সঠিক দাম দিন" }).int("সঠিক দাম দিন").max(MAX, "সঠিক দাম দিন").nullable());
const units = whole(0, 99_999, "0 বা তার বেশি পূর্ণ সংখ্যা দিন");
const slug = z.string().trim().toLowerCase().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ইংরেজি ছোট অক্ষর, সংখ্যা আর - দিন, যেমন red-umbrella");


const HIGHER = "আগের দাম এখনকার দামের চেয়ে বেশি হতে হবে";

/** Without a comma, because the shop's links list several options with commas. */
const optionName = z.string().trim().min(1, "নাম দিন").max(30, "30 অক্ষরের মধ্যে রাখুন").regex(/^[^,]*$/, "নামে কমা দেওয়া যাবে না");
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);

const variantSchema = z
  .object({
    id: z.string().nullable(),
    color: optionName.or(z.literal("")),
    size: optionName.or(z.literal("")),
    colorHex: hex.nullable(),
    price,
    compareAtPrice: oldPrice,
    stock: units,
    seenStock: z.number().int(),
    image: image.nullable(),
  })
  .refine((v) => v.compareAtPrice === null || v.compareAtPrice > v.price, { path: ["compareAtPrice"], message: HIGHER });

const common = {
  id: z.string().nullable(),
  /** Made by the form of a new product, so sending it twice cannot make two. */
  newId: z.uuid().nullable(),
  /** When the product was last saved, as the form saw it; an older form is refused. */
  version: z.string().nullable(),
  name: z.string().trim().min(2, "পণ্যের নাম দিন").max(150, "নাম 150 অক্ষরের মধ্যে রাখুন"),
  slug: z.union([z.literal(""), slug]),
  categoryId: z.string().min(1, "ক্যাটাগরি বেছে নিন"),
  description: z.string().trim().max(5000, "বিবরণ 5000 অক্ষরের মধ্যে রাখুন"),
  images: z.array(image).max(12, "সর্বোচ্চ 12টি ছবি"),
  seenStock: z.number().int(),
  lowAt: whole(0, 9999, "0 বা তার বেশি পূর্ণ সংখ্যা দিন"),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
  isVisible: z.boolean(),
};

export const productSchema = z.discriminatedUnion("variantType", [
  z
    .object({ ...common, variantType: z.null(), basePrice: price, compareAtPrice: oldPrice, stock: units, variants: z.array(z.unknown()).transform(() => []) })
    .refine((v) => v.compareAtPrice === null || v.compareAtPrice > v.basePrice, { path: ["compareAtPrice"], message: HIGHER }),
  z
    .object({
      ...common,
      variantType: z.enum(["size", "color", "both"]),
      // Each variant has its own price and stock, so whatever is left in these boxes is ignored.
      basePrice: z.unknown().transform(() => null),
      compareAtPrice: z.unknown().transform(() => null),
      stock: z.unknown().transform(() => 0),
      variants: z.array(variantSchema).min(1, "অন্তত একটি অপশন দিন").max(100, "সর্বোচ্চ 100টি অপশন"),
    })
    .superRefine((v, ctx) => {
      const seen = new Set<string>();
      if (v.variantType !== "size" && v.variants.some((x) => !x.color)) return ctx.addIssue({ code: "custom", path: ["variants"], message: "অন্তত একটি রং বেছে নিন" });
      if (v.variantType !== "color" && v.variants.some((x) => !x.size)) return ctx.addIssue({ code: "custom", path: ["variants"], message: "অন্তত একটি সাইজ বেছে নিন" });
      v.variants.forEach((x, i) => {
        const key = `${v.variantType === "size" ? "" : x.color},${v.variantType === "color" ? "" : x.size}`.toLowerCase();
        if (seen.has(key)) ctx.addIssue({ code: "custom", path: ["variants", i, "label"], message: "এই নামটি আগে আছে" });
        seen.add(key);
      });
    })
    .transform((v) => {
      const both = v.variantType === "both";
      return {
        ...v,
        variants: v.variants.map(({ color, size, colorHex, ...x }) => ({
          ...x, label: both ? `${color} / ${size}` : v.variantType === "color" ? color : size, color: both ? color : null, size: both ? size : null, colorHex: v.variantType === "size" ? null : colorHex,
        })),
      };
    }),
]);

/** Values as they sit in the form: numbers are still text. */
export interface VariantForm {
  id: string | null;
  /** Empty when the product does not have this kind of option. */
  color: string;
  size: string;
  colorHex: string | null;
  price: string;
  compareAtPrice: string;
  stock: string;
  seenStock: number;
  image: string | null;
}

export interface ProductForm {
  id: string | null;
  newId: string | null;
  version: string | null;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  images: string[];
  variantType: "size" | "color" | "both" | null;
  basePrice: string;
  compareAtPrice: string;
  stock: string;
  seenStock: number;
  lowAt: string;
  isFeatured: boolean;
  isNew: boolean;
  isVisible: boolean;
  variants: VariantForm[];
}

/** A list of sizes or colours that is made once and used on every product. */
export const optionSetSchema = z
  .object({
    id: z.uuid().nullable(),
    kind: z.enum(["size", "color"]),
    name: z.string().trim().min(1, "তালিকার নাম দিন").max(40, "40 অক্ষরের মধ্যে রাখুন"),
    items: z.array(z.object({ name: optionName, hex: hex.nullable() })).min(1, "অন্তত একটি যোগ করুন").max(60, "সর্বোচ্চ 60টি"),
  })
  .refine((v) => v.kind === "size" || v.items.every((i) => i.hex), { path: ["items"], message: "প্রতিটির রং বেছে নিন" })
  .refine((v) => new Set(v.items.map((i) => i.name.toLowerCase())).size === v.items.length, { path: ["items"], message: "একই নাম দুবার আছে" });

export interface OptionSetForm {
  id: string | null;
  kind: "size" | "color";
  name: string;
  items: { name: string; hex: string | null }[];
}

/** "2026-12-15T10:00" from a date box is a time in Dhaka. */
const dhakaTime = z.string().transform((s, ctx) => {
  const t = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) ? new Date(`${s}:00+06:00`) : null;
  if (t && !Number.isNaN(t.getTime())) return t.toISOString();
  ctx.addIssue({ code: "custom", message: "তারিখ ও সময় দিন" });
  return z.NEVER;
});

export const offerSchema = z
  .object({
    products: z.array(z.string()).min(1, "অন্তত একটি পণ্য বেছে নিন").max(500),
    kind: z.enum(["percent", "amount"]),
    value: whole(1, MAX, "ছাড়ের পরিমাণ দিন"),
    starts: dhakaTime,
    ends: dhakaTime,
    countdown: z.boolean(),
  })
  .refine((v) => v.kind !== "percent" || v.value <= 90, { path: ["value"], message: "সর্বোচ্চ 90% ছাড় দেওয়া যায়" })
  .refine((v) => v.ends > v.starts, { path: ["ends"], message: "শেষের সময় শুরুর পরে হতে হবে" });

export interface OfferForm {
  products: string[];
  kind: "percent" | "amount";
  value: string;
  starts: string;
  ends: string;
  countdown: boolean;
}

export const STOCK_REASONS = { restock: "নতুন মাল এসেছে", return: "ক্রেতা ফেরত দিয়েছেন", damage: "নষ্ট বা হারিয়েছে", correct: "গুনে ঠিক করা" } as const;

export const stockSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable(),
  mode: z.enum(["add", "remove", "set"]),
  qty: units,
  seen: z.number().int(),
  reason: z.enum(["restock", "return", "damage", "correct"]),
  note: z.string().trim().max(200, "নোট 200 অক্ষরের মধ্যে রাখুন"),
  /** Names this change, so sending it twice counts once. */
  key: z.uuid(),
});
export type StockForm = Omit<z.input<typeof stockSchema>, "qty"> & { qty: string };

export const categorySchema = z.object({
  id: z.string().nullable(),
  name: z.string().trim().min(2, "ক্যাটাগরির নাম দিন").max(60, "নাম 60 অক্ষরের মধ্যে রাখুন"),
  slug,
  image: z.union([z.literal(""), image]),
  isVisible: z.boolean(),
});
export type CategoryForm = z.input<typeof categorySchema>;

const blank = z.literal("");
const phone = z.union([blank, z.string().refine(isValidBdPhone, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone)], { error: "সঠিক মোবাইল নম্বর দিন" });
const email = z.union([blank, emailField], { error: "সঠিক ইমেইল দিন" });
const charge = whole(0, 10_000, "ডেলিভারি চার্জ দিন");

export const settingsSchema = z.object({
  phone,
  email,
  address: z.string().trim().max(300, "ঠিকানা 300 অক্ষরের মধ্যে রাখুন"),
  whatsapp: phone,
  facebookPage: z
    .string()
    .trim()
    .max(300)
    .transform((s) => s.match(/profile\.php\?id=(\d+)/)?.[1] ?? s.replace(/^(https?:\/\/)?([a-z-]+\.)?facebook\.com\//i, "").replace(/[/?#].*$/, "").replace(/^@/, ""))
    .refine((s) => /^[\w.-]*$/.test(s), "পেজের নাম বা লিংক দিন"),
  inside: charge,
  outside: charge,
  alertEmail: email,
});
export type SettingsForm = { [K in keyof z.input<typeof settingsSchema>]: string };
