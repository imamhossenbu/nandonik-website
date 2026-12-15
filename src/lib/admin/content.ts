import "server-only";
import type { ComboOption } from "@/components/ui/Combobox";
import { readContent, type ContentRow } from "@/lib/content/read";
import type { SiteContent } from "@/lib/content/defaults";
import { listAllProducts, listCategories } from "./catalog";
import { adminDb } from "./db";

/** The content as stored now, and which sections the owner has changed. */
export async function getContentForAdmin(): Promise<{ content: SiteContent; changed: Set<string> }> {
  const { data, error } = await (await adminDb()).from("site_content").select("section, data");
  if (error) throw new Error(`site_content: ${error.message}`);
  const rows = data as ContentRow[];
  return { content: readContent(rows), changed: new Set(rows.map((r) => r.section)) };
}

const PAGES: ComboOption[] = [
  { value: "/shop", label: "সব পণ্য", keywords: "shop" },
  { value: "/shop?sort=discount", label: "ছাড়ের পণ্য", keywords: "offer discount" },
  { value: "/shop?sort=newest", label: "নতুন পণ্য", keywords: "new" },
  { value: "/about", label: "আমাদের সম্পর্কে", keywords: "about" },
  { value: "/contact", label: "যোগাযোগ", keywords: "contact" },
  { value: "/return-policy", label: "রিটার্ন পলিসি", keywords: "return" },
  { value: "/order/track", label: "অর্ডার ট্র্যাক", keywords: "track order" },
];

/** Everything a button or picture can lead to, and the categories by their link name. */
export async function getPickers(): Promise<{ links: ComboOption[]; categories: ComboOption[] }> {
  const [categories, products] = await Promise.all([listCategories(), listAllProducts()]);
  return {
    links: [
      ...PAGES,
      ...categories.map((c) => ({ value: `/category/${c.slug}`, label: c.name, keywords: c.slug, hint: "ক্যাটাগরি" })),
      ...products.filter((p) => p.visible).map((p) => ({ value: `/product/${p.slug}`, label: p.name, keywords: p.slug, hint: "পণ্য" })),
    ],
    categories: categories.map((c) => ({ value: c.slug, label: c.name })),
  };
}
