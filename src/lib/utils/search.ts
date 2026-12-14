import type { Category, Product } from "@/types";

/**
 * Multilingual product search: Bangla ("মধু"), English ("honey") and Banglish typed any
 * way ("modhu", "moddhu", "madhu"). Both sides are reduced to a consonant "skeleton"
 * (vowels dropped, sound-alike letters merged), so spelling differences stop mattering.
 */

/** Extra words people type for each category. */
const CATEGORY_KEYWORDS: Record<string, string> = {
  attar: "attar ator atar itor itr ator perfume fragrance sugondhi",
  honey: "modhu modu madhu moddhu honey",
  umbrella: "chata chhata chati chhati umbrella",
  "mini-fan": "fan pakha pakkha mini fan",
};

const BN_SKELETON: Record<string, string> = {
  "ক": "k", "খ": "k", "গ": "g", "ঘ": "g", "ঙ": "ng", "চ": "c", "ছ": "c", "জ": "j", "ঝ": "j", "ঞ": "n",
  "ট": "t", "ঠ": "t", "ড": "d", "ঢ": "d", "ণ": "n", "ত": "t", "থ": "t", "দ": "d", "ধ": "d", "ন": "n",
  "প": "p", "ফ": "f", "ব": "b", "ভ": "b", "ম": "m", "য": "j", "র": "r", "ল": "l", "শ": "s", "ষ": "s",
  "স": "s", "হ": "h", "ৎ": "t", "ং": "ng",
};

const collapse = (s: string) => s.replace(/(.)\1+/g, "$1");

function latinSkeleton(word: string): string {
  const s = word
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/chh|ch/g, "c")
    .replace(/sh/g, "s")
    .replace(/kh|ck|q/g, "k")
    .replace(/gh/g, "g")
    .replace(/ph/g, "f")
    .replace(/bh|v/g, "b")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/jh|z/g, "j")
    .replace(/x/g, "ks")
    .replace(/[aeiouwy]/g, "");
  return collapse(s);
}

function banglaSkeleton(word: string): string {
  const s = word
    .normalize("NFD")
    .replace(/ড়|ঢ়/g, "r") // ড় ঢ়
    .replace(/য়/g, "") // য় is a vowel glide
    .replace(/্য/g, ""); // য-ফলা
  let out = "";
  for (const ch of s) out += BN_SKELETON[ch] ?? "";
  return collapse(out);
}

const isBangla = (s: string) => /[ঀ-৿]/.test(s);
export const skeleton = (word: string) => (isBangla(word) ? banglaSkeleton(word) : latinSkeleton(word));

const words = (s: string) => s.toLowerCase().split(/[\s\-(),/]+/).filter(Boolean);

interface Indexed {
  product: Product;
  nameText: string;
  otherText: string;
  nameSk: string[];
  otherSk: string[];
}

function index(p: Product, cat: Category | undefined): Indexed {
  const name = p.name.toLowerCase();
  const other = `${p.slug.replace(/-/g, " ")} ${cat?.name ?? ""} ${cat?.slug.replace(/-/g, " ") ?? ""} ${cat ? (CATEGORY_KEYWORDS[cat.slug] ?? "") : ""}`.toLowerCase();
  return {
    product: p,
    nameText: name,
    otherText: other,
    nameSk: words(name).map(skeleton).filter(Boolean),
    otherSk: words(other).map(skeleton).filter(Boolean),
  };
}

/** Higher is better: whole-word hits beat prefix hits, and name hits beat category/keyword hits. 0 = no match. */
function tokenScore(token: string, item: Indexed): number {
  const sk = skeleton(token);
  const exact = (text: string, list: string[]) => text.includes(token) || words(text).some((w) => w.startsWith(token)) || (sk.length > 0 && list.includes(sk));
  // Short skeletons ("md", "tr") must equal a whole word; longer ones may be a prefix (typing in progress).
  const prefix = (list: string[]) => sk.length >= 3 && list.some((w) => w.startsWith(sk));
  if (exact(item.nameText, item.nameSk)) return 4;
  if (exact(item.otherText, item.otherSk)) return 3;
  if (prefix(item.nameSk)) return 2;
  if (prefix(item.otherSk)) return 1;
  return 0;
}

/** Products matching every word of `query`, best (name) matches first. */
export function searchProducts(products: Product[], categories: Category[], query: string): Product[] {
  const tokens = words(query.normalize("NFC"));
  if (tokens.length === 0) return [];
  const catById = new Map(categories.map((c) => [c.id, c]));
  const scored: { p: Product; score: number; i: number }[] = [];
  products.forEach((p, i) => {
    const item = index(p, catById.get(p.categoryId));
    let score = 0;
    for (const t of tokens) {
      const s = tokenScore(t, item);
      if (s === 0) return;
      score += s;
    }
    scored.push({ p, score, i });
  });
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).map((x) => x.p);
}

/** Categories whose name or keywords match the query (for suggestion chips). */
export function searchCategories(categories: Category[], query: string): Category[] {
  const tokens = words(query.normalize("NFC"));
  if (tokens.length === 0) return [];
  return categories.filter((c) => {
    const text = `${c.name} ${c.slug.replace(/-/g, " ")} ${CATEGORY_KEYWORDS[c.slug] ?? ""}`.toLowerCase();
    const sks = words(text).map(skeleton).filter(Boolean);
    return tokens.every((t) => {
      const sk = skeleton(t);
      return text.includes(t) || words(text).some((w) => w.startsWith(t)) || (sk.length > 0 && sks.some((w) => (sk.length >= 3 ? w.startsWith(sk) : w === sk)));
    });
  });
}
