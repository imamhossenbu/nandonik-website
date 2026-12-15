import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ claims: null as null | { sub: string }, admin: false }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_u: string, _k: string, { cookies }: { cookies: { setAll: (l: unknown[]) => void } }) => ({
    rpc: async () => ({ data: auth.admin }),
    auth: {
      getClaims: async () => {
        cookies.setAll([{ name: "sb-test", value: "refreshed", options: { maxAge: 34560000 } }]);
        return { data: auth.claims ? { claims: auth.claims } : null };
      },
    },
  }),
}));

import { proxy } from "@/proxy";

const visit = (path: string, { signedIn = false, method = "GET" } = {}) => {
  auth.claims = signedIn ? { sub: "u1" } : null;
  return proxy(new NextRequest(`http://site.test${path}`, { method, headers: signedIn ? { cookie: "sb-test=old" } : {} }));
};
const target = (r: Response) => r.headers.get("location")?.replace("http://site.test", "") ?? null;

describe("proxy", () => {
  beforeEach(() => void (auth.claims = null));

  it("sends guests from the dashboard to login and remembers the page", async () => {
    expect(target(await visit("/dashboard/orders"))).toBe("/account?next=%2Fdashboard%2Forders");
    expect(target(await visit("/dashboard"))).toBe("/account?next=%2Fdashboard");
  });
  it("keeps tracking and shop pages open to guests", async () => {
    expect(target(await visit("/dashboard/track"))).toBeNull();
    expect(target(await visit("/orders"))).toBeNull();
    expect(target(await visit("/shop"))).toBeNull();
  });
  it("sends a signed-in visitor past the login page, keeping the refreshed session", async () => {
    const r = await visit("/account?next=/checkout", { signedIn: true });
    expect(target(r)).toBe("/checkout");
    expect(r.headers.get("set-cookie")).toContain("sb-test=refreshed");
    expect(target(await visit("/account?next=//evil.example", { signedIn: true }))).toBe("/dashboard");
  });
  it("moves a member from the guest order list to their own", async () => {
    expect(target(await visit("/orders", { signedIn: true }))).toBe("/dashboard/orders");
    expect(target(await visit("/dashboard", { signedIn: true }))).toBeNull();
  });
  it("never redirects a form action", async () => {
    expect(target(await visit("/account", { signedIn: true, method: "POST" }))).toBeNull();
  });
  it("answers /admin with a normal 404 for guests and customers, and opens it for an admin", async () => {
    const hidden = (r: Response) => r.headers.get("x-middleware-rewrite") !== null;
    expect(hidden(await visit("/admin"))).toBe(true);
    auth.admin = false;
    expect(hidden(await visit("/admin/orders", { signedIn: true }))).toBe(true);
    auth.admin = true;
    expect(hidden(await visit("/admin/orders", { signedIn: true }))).toBe(false);
    expect(hidden(await visit("/administrator"))).toBe(false);
  });
  it("keeps a refreshed session for this browser session only when asked to", async () => {
    auth.claims = { sub: "u1" };
    const go = (cookie: string) => proxy(new NextRequest("http://site.test/shop", { headers: { cookie } }));
    expect((await go("sb-test=old")).headers.get("set-cookie")).toContain("Max-Age=34560000");
    expect((await go("sb-test=old; session-only=1")).headers.get("set-cookie")).not.toMatch(/max-age|expires/i);
  });
});
