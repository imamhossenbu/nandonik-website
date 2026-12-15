import { describe, expect, it } from "vitest";
import { ResponseCookies } from "next/dist/compiled/@edge-runtime/cookies";
import { cookieLife, isSessionOnly, SESSION_ONLY } from "@/lib/auth/session-only";

describe("cookieLife", () => {
  const options = { maxAge: 400, path: "/", expires: new Date() };
  it("drops the end date for a session that should end with the browser", () => {
    expect(cookieLife(options, true)).toEqual({ path: "/" });
    expect(cookieLife(options, false)).toBe(options);
  });
  it("still lets a cookie be deleted", () => {
    expect(cookieLife({ maxAge: 0, path: "/" }, true)).toEqual({ maxAge: 0, path: "/" });
  });
});

describe("isSessionOnly", () => {
  it("is off again in the very request that removes the marker", () => {
    const jar = new ResponseCookies(new Headers());
    jar.set(SESSION_ONLY, "1");
    expect(isSessionOnly(jar)).toBe(true);
    // Next keeps a deleted cookie in the jar with an empty value.
    jar.delete(SESSION_ONLY);
    expect(isSessionOnly(jar)).toBe(false);
  });
});
