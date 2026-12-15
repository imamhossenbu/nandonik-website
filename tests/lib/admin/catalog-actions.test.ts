import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ admin: null as { id: string } | null, rpc: vi.fn(), from: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ getAdmin: async () => m.admin, requireAdmin: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ adminClient: () => ({ rpc: m.rpc, from: m.from }) }));
vi.mock("next/cache", () => ({ updateTag: m.updateTag }));

import { adjustStock, clearOffer, deleteCategory, deleteProduct, saveCategory, saveOffer, saveProduct, saveSettings, sortCategories } from "@/lib/admin/actions/catalog";

const product = {
  id: null, newId: "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b11", version: null, name: "ছাতা", slug: "", categoryId: "c", description: "", images: [], variantType: null, basePrice: "550", compareAtPrice: "", stock: "10", seenStock: 0,
  lowAt: "5", isFeatured: false, isNew: false, isVisible: true, variants: [],
};
const offer = { products: ["p"], kind: "percent" as const, value: "20", starts: "2026-12-15T10:00", ends: "2099-12-16T10:00", countdown: true };
const stock = { productId: "p", variantId: null, mode: "add" as const, qty: "5", seen: 3, reason: "restock" as const, note: "", key: "6f1c1e5e-6d1e-4c38-9a0c-0d0f5c3c2b12" };
const category = { id: null, name: "আতর", slug: "attar", image: "", isVisible: true };
const settings = { phone: "", email: "", address: "", whatsapp: "", facebookPage: "", inside: "80", outside: "120", alertEmail: "" };
/** A chain that answers every step with itself and resolves to `result`. */
const chain = (result: object) => {
  const c: Record<string, unknown> = { then: (f: (v: unknown) => unknown) => Promise.resolve(result).then(f) };
  for (const k of ["insert", "update", "delete", "eq", "select", "single", "maybeSingle"]) c[k] = vi.fn(() => c);
  return c;
};

beforeEach(() => {
  m.admin = { id: "a1" };
  m.rpc.mockReset().mockResolvedValue({ data: { ok: true, id: "p1" }, error: null });
  m.from.mockReset().mockReturnValue(chain({ data: null, error: null }));
  m.updateTag.mockReset();
});

describe("catalogue actions", () => {
  it("refuse anyone who is not an admin before touching data", async () => {
    m.admin = null;
    const all = [saveProduct(product), deleteProduct("p"), adjustStock(stock), saveOffer(offer), clearOffer(["p"]), saveCategory(category), deleteCategory("c"), sortCategories(["c"]), saveSettings(settings)];
    for (const r of await Promise.all(all)) expect(r.ok).toBe(false);
    expect(m.rpc).not.toHaveBeenCalled();
    expect(m.from).not.toHaveBeenCalled();
  });

  it("saves a product, makes a link name when none is given, and refreshes the shop", async () => {
    expect(await saveProduct(product)).toEqual({ ok: true, data: { id: "p1" } });
    const [fn, args] = m.rpc.mock.calls[0];
    expect(fn).toBe("save_product");
    expect(args.p_actor).toBe("a1");
    expect(args.p.slug).toMatch(/^p-[a-z0-9]{6}$/);
    expect(m.updateTag).toHaveBeenCalledWith("catalog");
  });

  it("puts a link name in use under its field", async () => {
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "slug" }, error: null });
    expect(await saveProduct({ ...product, slug: "chata" })).toMatchObject({ ok: false, fields: { slug: expect.any(String) } });
    expect(m.updateTag).not.toHaveBeenCalled();
  });

  it("passes on what makes a repeated save harmless", async () => {
    await saveProduct({ ...product, id: "p", version: "2026-12-15T10:00:00.123456+00:00" });
    expect(m.rpc.mock.calls[0][1].p).toMatchObject({ newId: product.newId, version: "2026-12-15T10:00:00.123456+00:00" });
    await adjustStock(stock);
    expect(m.rpc.mock.calls[1][1].p_key).toBe(stock.key);
  });

  it("says when a new product was already saved", async () => {
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "saved" }, error: null });
    expect(await saveProduct(product)).toMatchObject({ ok: false, error: expect.stringContaining("আগেই যোগ হয়েছে") });
  });

  it("says whether a product was deleted or only hidden", async () => {
    m.rpc.mockResolvedValue({ data: { ok: true, hidden: true }, error: null });
    expect(await deleteProduct("p")).toEqual({ ok: true, data: { hidden: true } });
  });

  it("names what is left when there is not enough stock to remove", async () => {
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "stock", stock: 2 }, error: null });
    const r = await adjustStock({ ...stock, mode: "remove", reason: "damage" });
    expect(!r.ok && r.error).toContain("2");
    expect(m.updateTag).toHaveBeenCalledWith("catalog");
  });

  it("refuses an offer that is already over, and names a product cheaper than the discount", async () => {
    expect(await saveOffer({ ...offer, starts: "2020-01-01T00:00", ends: "2020-01-02T00:00" })).toMatchObject({ ok: false, fields: { ends: expect.any(String) } });
    expect(m.rpc).not.toHaveBeenCalled();
    m.rpc.mockResolvedValue({ data: { ok: false, reason: "amount", name: "মধু" }, error: null });
    const r = await saveOffer({ ...offer, kind: "amount", value: "500" });
    expect(!r.ok && r.error).toContain("মধু");
  });

  it("does not delete a category that still has products", async () => {
    m.from.mockReturnValue(chain({ data: null, error: { code: "23503", message: "fk" } }));
    const r = await deleteCategory("c");
    expect(!r.ok && r.error).toContain("পণ্য");
    expect(m.updateTag).not.toHaveBeenCalled();
  });

  it("puts a category link in use under its field", async () => {
    m.from.mockReturnValue(chain({ data: null, error: { code: "23505", message: "dup" } }));
    expect(await saveCategory(category)).toMatchObject({ ok: false, fields: { slug: expect.any(String) } });
  });

  it("saves the settings and refreshes them in the shop", async () => {
    expect((await saveSettings(settings)).ok).toBe(true);
    expect(m.updateTag).toHaveBeenCalledWith("settings");
  });
});
