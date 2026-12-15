// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  mail: vi.fn(),
  limit: vi.fn(),
  generateLink: vi.fn(),
  updateUserById: vi.fn(),
  profileUpdate: vi.fn(),
  signIn: vi.fn(),
  verifyOtp: vi.fn(),
  signOut: vi.fn(),
  remember: vi.fn(),
  admin: vi.fn(),
  user: { current: null as null | { id: string; email: string } },
}));
vi.mock("next/server", () => ({ after: (fn: () => Promise<void>) => fn() }));
vi.mock("@/lib/auth/remember", () => ({ setRemember: h.remember }));
vi.mock("@/lib/email/send", () => ({ sendMail: h.mail }));
vi.mock("@/lib/rate-limit", () => ({ allow: h.limit, clientIp: async () => "1.1.1.1" }));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => h.user.current }));
vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => ({
    auth: { admin: { generateLink: h.generateLink, updateUserById: h.updateUserById } },
    from: () => ({ update: (v: unknown) => ({ eq: async () => (h.profileUpdate(v), { error: null }) }) }),
  }),
}));
vi.mock("@/lib/supabase/public", () => ({ publicClient: () => ({ auth: { signInWithPassword: h.signIn } }) }));
vi.mock("@/lib/supabase/server", () => ({ serverClient: async () => ({ rpc: h.admin, auth: { signInWithPassword: h.signIn, verifyOtp: h.verifyOtp, signOut: h.signOut } }) }));

import { changePassword, login, register, requestReset, resetPassword, verifyRegistration } from "@/lib/auth/actions";

const form = { name: "রহিম উদ্দিন", phone: "০১৭১২৩৪৫৬৭৮", email: " Rahim@Example.com ", password: "secret12" };
const link = { data: { user: { id: "u1" }, properties: { email_otp: "482913" } }, error: null };

beforeEach(() => {
  vi.resetAllMocks();
  h.limit.mockResolvedValue(true);
  h.generateLink.mockResolvedValue(link);
  h.updateUserById.mockResolvedValue({ error: null });
  h.signIn.mockResolvedValue({ data: {}, error: null });
  h.verifyOtp.mockResolvedValue({ data: { user: { id: "u1", user_metadata: { name: "রহিম উদ্দিন", phone: "01712345678" } } }, error: null });
  h.user.current = null;
  h.admin.mockResolvedValue({ data: false });
});

describe("register", () => {
  it("emails the code, in the subject too, with no link", async () => {
    expect(await register(form)).toEqual({ ok: true, data: { step: "code", email: "rahim@example.com" } });
    expect(h.mail).toHaveBeenCalledTimes(1);
    const m = h.mail.mock.calls[0][0];
    expect(m.to).toBe("rahim@example.com");
    expect(m.subject).toContain("482913");
    expect(m.html).toContain(">482913<");
    expect(m.text).toContain("482913");
    expect(m.html).not.toMatch(/<a\s|https?:/);
  });

  it("makes the latest password the one that counts", async () => {
    await register(form);
    expect(h.updateUserById).toHaveBeenCalledWith("u1", expect.objectContaining({ password: "secret12" }));
  });

  it("emails a code made after the password was stored, because storing it cancels earlier codes", async () => {
    let code = 100000;
    let live = "";
    h.generateLink.mockImplementation(async () => ({ data: { user: { id: "u1" }, properties: { email_otp: (live = String(++code)) } }, error: null }));
    h.updateUserById.mockImplementation(async () => ((live = ""), { error: null }));
    await register(form);
    expect(live).not.toBe("");
    expect(h.mail.mock.calls[0][0].subject).toContain(live);
  });

  it("answers the same for an email that already has an account, and tells its owner", async () => {
    h.generateLink.mockResolvedValue({ data: null, error: { code: "email_exists" } });
    expect(await register(form)).toEqual({ ok: true, data: { step: "code", email: "rahim@example.com" } });
    expect(h.mail.mock.calls[0][0].text).toContain("আগে থেকেই অ্যাকাউন্ট আছে");
    expect(h.updateUserById).not.toHaveBeenCalled();
  });

  it("refuses another code within a minute", async () => {
    h.limit.mockImplementation(async (key: string) => !key.startsWith("code-minute:"));
    expect(await register(form)).toMatchObject({ ok: false, error: expect.stringContaining("1 মিনিট") });
    expect(h.mail).not.toHaveBeenCalled();
  });

  it("says so when the email cannot be sent", async () => {
    h.mail.mockRejectedValue(new Error("smtp down"));
    expect((await register(form)).ok).toBe(false);
  });

  it("checks the fields on the server", async () => {
    expect(await register({ ...form, password: "short", email: "x" })).toMatchObject({ ok: false, fields: { password: expect.any(String), email: expect.any(String) } });
    expect(h.generateLink).not.toHaveBeenCalled();
  });
});

describe("verifyRegistration", () => {
  it("accepts Bangla digits and spaces", async () => {
    expect((await verifyRegistration({ email: "a@b.co", code: " ১২৩ ৪৫৬ ", password: "secret12" })).ok).toBe(true);
    expect(h.verifyOtp).toHaveBeenCalledWith({ email: "a@b.co", token: "123456", type: "email" });
  });

  it("keeps the password of whoever entered the code", async () => {
    await verifyRegistration({ email: "a@b.co", code: "123456", password: "secret12" });
    expect(h.updateUserById).toHaveBeenCalledWith("u1", { password: "secret12" });
  });

  it("refuses a wrong code", async () => {
    h.verifyOtp.mockResolvedValue({ data: { user: null }, error: { code: "otp_expired" } });
    expect(await verifyRegistration({ email: "a@b.co", code: "123456", password: "secret12" })).toMatchObject({ ok: false, error: expect.stringContaining("কোড") });
    expect(h.updateUserById).not.toHaveBeenCalled();
  });

  it("stops guessing", async () => {
    h.limit.mockImplementation(async (key: string, max: number) => !(key.startsWith("code-try:") && max === 5));
    expect((await verifyRegistration({ email: "a@b.co", code: "123456", password: "secret12" })).ok).toBe(false);
    expect(h.verifyOtp).not.toHaveBeenCalled();
  });
});

describe("login", () => {
  it("signs in", async () => {
    expect(await login({ email: "A@b.co", password: "x" })).toEqual({ ok: true, data: { step: "done" } });
    expect(h.signIn).toHaveBeenCalledWith({ email: "a@b.co", password: "x" });
  });

  it("sends an unfinished registration back to the code step", async () => {
    h.signIn.mockResolvedValue({ data: {}, error: { code: "email_not_confirmed" } });
    expect(await login({ email: "a@b.co", password: "secret12" })).toEqual({ ok: true, data: { step: "code", email: "a@b.co" } });
    expect(h.mail).toHaveBeenCalledTimes(1);
  });

  it("does not say which of email or password was wrong", async () => {
    h.signIn.mockResolvedValue({ data: {}, error: { code: "invalid_credentials" } });
    expect(await login({ email: "a@b.co", password: "x" })).toEqual({ ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল" });
  });
});

describe("password reset", () => {
  it("answers the same for known and unknown emails", async () => {
    const known = await requestReset("a@b.co");
    h.generateLink.mockResolvedValue({ data: null, error: { code: "user_not_found" } });
    expect(await requestReset("a@b.co")).toEqual(known);
    expect(h.mail).toHaveBeenCalledTimes(1);
  });

  it("does not use up the code when the new password is too short", async () => {
    expect((await resetPassword({ email: "a@b.co", code: "123456", password: "short" })).ok).toBe(false);
    expect(h.verifyOtp).not.toHaveBeenCalled();
  });

  it("sets the password and stays signed in, because storing a password ends every session", async () => {
    let session = false;
    h.verifyOtp.mockImplementation(async () => ((session = true), { data: { user: { id: "u1" } }, error: null }));
    h.updateUserById.mockImplementation(async () => ((session = false), { error: null }));
    h.signIn.mockImplementation(async () => ((session = true), { data: {}, error: null }));
    expect((await resetPassword({ email: "a@b.co", code: "123456", password: "newpass12" })).ok).toBe(true);
    expect(h.updateUserById).toHaveBeenCalledWith("u1", { password: "newpass12" });
    expect(h.signIn).toHaveBeenCalledWith({ email: "a@b.co", password: "newpass12" });
    expect(session).toBe(true);
  });

  it("asks for a login when the new password is stored but signing in fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    h.signIn.mockResolvedValue({ data: {}, error: { code: "over_request_rate_limit", message: "x" } });
    expect(await resetPassword({ email: "a@b.co", code: "123456", password: "newpass12" })).toMatchObject({ ok: false, error: expect.stringContaining("লগইন") });
  });
});

describe("changePassword", () => {
  it("needs a signed-in customer", async () => {
    expect((await changePassword({ current: "a", next: "newpass12" })).ok).toBe(false);
  });

  it("refuses a wrong current password", async () => {
    h.user.current = { id: "u1", email: "a@b.co" };
    h.signIn.mockResolvedValue({ data: {}, error: { code: "invalid_credentials" } });
    expect(await changePassword({ current: "bad", next: "newpass12" })).toMatchObject({ ok: false, fields: { current: expect.any(String) } });
    expect(h.updateUserById).not.toHaveBeenCalled();
  });

  it("changes it", async () => {
    h.user.current = { id: "u1", email: "a@b.co" };
    expect((await changePassword({ current: "old", next: "newpass12" })).ok).toBe(true);
    expect(h.updateUserById).toHaveBeenCalledWith("u1", { password: "newpass12" });
    expect(h.signIn).toHaveBeenLastCalledWith({ email: "a@b.co", password: "newpass12" });
  });
});

describe("remember me", () => {
  it("is decided before the session is stored", async () => {
    h.signIn.mockImplementation(async () => (expect(h.remember).toHaveBeenCalledWith(false), { data: {}, error: null }));
    expect((await login({ email: "a@b.co", password: "x", remember: false })).ok).toBe(true);
    await login({ email: "a@b.co", password: "x" }).catch(() => {});
    expect(h.remember).toHaveBeenLastCalledWith(true);
  });
  it("tells the form when an admin came in", async () => {
    h.admin.mockResolvedValue({ data: true });
    expect(await login({ email: "a@b.co", password: "x" })).toEqual({ ok: true, data: { step: "done", admin: true } });
  });
});
