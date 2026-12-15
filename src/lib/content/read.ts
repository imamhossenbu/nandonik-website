import { formatPrice } from "@/lib/utils/format";
import type { StoreSettings } from "@/types";
import { DEFAULTS, type SiteContent } from "./defaults";
import { isSection, layoutSchema, sectionSchema } from "./fields";

export interface ContentRow {
  section: string;
  data: unknown;
}

/** The stored sections over the starting text. A missing or broken one falls back, so the shop always has a home page. */
export function readContent(rows: ContentRow[]): SiteContent {
  const content: Record<string, unknown> = { ...DEFAULTS };
  for (const { section, data } of rows) {
    if (section === "layout") {
      const v = layoutSchema.safeParse(data);
      if (!v.success) continue;
      const known = new Map(DEFAULTS.layout.order.map((s) => [s.key, s]));
      const saved = v.data.order.filter((s) => known.delete(s.key));
      content.layout = { order: [...saved, ...known.values()] };
    } else if (isSection(section)) {
      const v = sectionSchema(section).safeParse(data);
      if (v.success) content[section] = v.data;
      else console.error(`content "${section}" ignored:`, v.error.issues[0]?.path.join("."), v.error.issues[0]?.message);
    }
  }
  return content as SiteContent;
}

export const fillCharges = (text: string, charges: StoreSettings["deliveryCharge"]) =>
  text.replaceAll("{inside}", formatPrice(charges.inside_dhaka)).replaceAll("{outside}", formatPrice(charges.outside_dhaka));
export const fillFaq = (items: { q: string; a: string }[], charges: StoreSettings["deliveryCharge"]) => items.map(({ q, a }) => ({ q: fillCharges(q, charges), a: fillCharges(a, charges) }));

/** "{phone}" becomes the shop's number in brackets, or nothing while the settings have none. */
export const fillPhone = (text: string, phone: string) => text.replace(/\s*\{phone\}/g, phone && ` (${phone})`).trim();
/** An empty line starts a new paragraph. */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
