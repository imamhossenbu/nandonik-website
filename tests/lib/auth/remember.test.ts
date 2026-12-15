import { describe, expect, it } from "vitest";
import { cookieLife } from "@/lib/auth/session-only";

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
