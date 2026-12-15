import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  user: { id: "u1", email: "a@example.com" } as { id: string; email: string } | null,
  account: null as unknown,
  allow: vi.fn(),
  rpc: vi.fn(),
  inserted: [] as Record<string, unknown>[],
}));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => m.user }));
vi.mock("@/lib/rate-limit", () => ({ allow: m.allow }));
vi.mock("@/lib/api/account", () => ({ getAccount: async () => m.account, loadAddressBook: async () => ({ addresses: m.inserted, defaultId: null }) }));
vi.mock("@/lib/supabase/admin", () => ({ adminClient: () => ({ rpc: m.rpc }) }));
vi.mock("@/lib/supabase/server", () => {
  const chain: Record<string, unknown> = {};
  for (const k of ["update", "eq", "neq", "select"]) chain[k] = () => chain;
  chain.then = (r: (v: unknown) => void) => r({ error: null });
  chain.insert = (row: Record<string, unknown>) => (m.inserted.push(row), { select: () => ({ single: async () => ({ data: { id: "x" }, error: null }) }) });
  return { serverClient: async () => ({ from: () => chain }) };
});

import { importDevice, saveAddress, saveAvatar } from "@/lib/actions/account";

const home = { label: "বাসা", name: "করিম মিয়া", phone: "০১৮১২৩৪৫৬৭৮", district: "খুলনা", upazila: "দাকোপ", address: "বাড়ি 9, বাজার রোড", makeDefault: true };
const device = { orders: [{ orderNumber: "NDK-123456", phone: "01812345678" }], addresses: [home], profile: null };

beforeEach(() => {
  m.user = { id: "u1", email: "a@example.com" };
  m.account = { profile: { name: "করিম" }, addresses: [] };
  m.allow.mockReset().mockResolvedValue(true);
  m.rpc.mockReset().mockResolvedValue({ error: null });
  m.inserted = [];
});

describe("account actions", () => {
  it("attaches guest orders and copies addresses into an empty account", async () => {
    await importDevice(device);
    expect(m.rpc).toHaveBeenCalledWith("claim_orders", { p_user: "u1", p_pairs: device.orders });
    expect(m.inserted).toEqual([expect.objectContaining({ user_id: "u1", phone: "01812345678", upazila: "দাকোপ" })]);
  });
  it("copies no addresses into an account that has its own", async () => {
    m.account = { profile: { name: "করিম" }, addresses: [home] };
    await importDevice(device);
    expect(m.inserted).toEqual([]);
  });
  it("does not copy the addresses twice when the page reloads in the middle", async () => {
    const taken = new Set<string>();
    m.allow.mockImplementation(async (key: string, max: number) => max > 1 || (!taken.has(key) && !!taken.add(key)));
    await Promise.all([importDevice(device), importDevice(device)]);
    expect(m.inserted).toHaveLength(1);
  });
  it("refuses a visitor who is not signed in", async () => {
    m.user = null;
    expect(await importDevice(device)).toBeNull();
    expect(await saveAddress(home)).toMatchObject({ ok: false });
    expect(m.inserted).toEqual([]);
  });
  it("refuses a picture of the wrong kind", async () => {
    const f = new FormData();
    f.set("file", new File(["<svg/>"], "a.svg", { type: "image/svg+xml" }));
    expect(await saveAvatar(f)).toMatchObject({ ok: false });
  });
});
