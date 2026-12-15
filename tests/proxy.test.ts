import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ claims: null as null | { sub: string } }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_u: string, _k: string, { cookies }: { cookies: { setAll: (l: unknown[]) => void } }) => ({
    auth: {
      getClaims: async () => {
        cookies.setAll([{ name: "sb-test", value: "refreshed", options: {} }]);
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
});
