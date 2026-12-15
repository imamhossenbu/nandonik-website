// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ admin: true, saved: [] as unknown[], password: "right-pass", allow: vi.fn(), mail: vi.fn(), update: vi.fn(), refresh: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/env", () => ({ SUPABASE_URL: "https://x.test", SUPABASE_PUBLISHABLE_KEY: "p" }));
vi.mock("@/lib/email/send", () => ({ sendMail: h.mail }));
vi.mock("@/lib/rate-limit", () => ({ allow: h.allow }));
vi.mock("@/lib/supabase/public", () => ({ publicClient: () => ({ auth: { signInWithPassword: async (v: { password: string }) => ({ error: v.password === h.password ? null : { message: "no" } }) } }) }));
vi.mock("@/lib/supabase/server", () => ({ serverClient: async () => ({ auth: { refreshSession: h.refresh } }) }));
vi.mock("@/lib/admin/db", () => ({
  NOT_ADMIN: "no",
  adminAction: async () =>
    h.admin
      ? { admin: { id: "u1", email: "old@shop.test" }, db: { auth: { admin: { updateUserById: h.update } }, from: () => ({ update: (row: object) => ({ eq: async (_: string, id: string) => { h.saved.push([id, row]); return { error: null }; } }) }) } }
      : null,
}));
import { changeMyEmail, saveMyProfile, sendMyEmailCode } from "@/lib/admin/actions/profile";

const ask = { email: "New@Shop.test", password: "right-pass" };
const codeSent = () => (h.mail.mock.calls.at(-1)![0] as { subject: string }).subject.slice(0, 6);
const token = async () => { const r = await sendMyEmailCode(ask); if (!r.ok) throw new Error(r.error); return r.data.token; };

beforeEach(() => {
  vi.useRealTimers();
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-secret");
  Object.assign(h, { admin: true, saved: [] });
  h.allow.mockReset().mockResolvedValue(true);
  h.mail.mockReset().mockResolvedValue(undefined);
  h.update.mockReset().mockResolvedValue({ error: null });
  h.refresh.mockReset().mockResolvedValue({ error: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

it("does nothing for someone who is not an admin", async () => {
  h.admin = false;
  for (const r of [await saveMyProfile({ name: "রহিম উদ্দিন", phone: "" }), await sendMyEmailCode(ask), await changeMyEmail({ email: "a@b.co", code: "123456", token: "x" })]) expect(r).toEqual({ ok: false, error: "no" });
  expect(h.saved).toEqual([]);
  expect(h.mail).not.toHaveBeenCalled();
  expect(h.update).not.toHaveBeenCalled();
});
it("saves the admin's own name; the mobile number may stay empty but not be wrong", async () => {
  expect((await saveMyProfile({ name: " রহিম উদ্দিন ", phone: "" })).ok).toBe(true);
  expect(h.saved).toEqual([["u1", { name: "রহিম উদ্দিন", phone: "" }]]);
  expect(await saveMyProfile({ name: "", phone: "123" })).toMatchObject({ ok: false, fields: { name: expect.any(String), phone: expect.any(String) } });
  expect(h.saved).toHaveLength(1);
});
it("sends a 6-digit code to the new email only after the right password", async () => {
  expect(await sendMyEmailCode({ ...ask, password: "wrong" })).toMatchObject({ ok: false, fields: { password: expect.any(String) } });
  expect(await sendMyEmailCode({ ...ask, email: "OLD@shop.test" })).toMatchObject({ ok: false, fields: { email: expect.any(String) } });
  expect(h.mail).not.toHaveBeenCalled();
  expect((await sendMyEmailCode(ask)).ok).toBe(true);
  expect(h.mail.mock.calls[0][0].to).toBe("new@shop.test");
  expect(codeSent()).toMatch(/^\d{6}$/);
});
it("changes the email with the code that was sent, and renews the session", async () => {
  const t = await token();
  expect((await changeMyEmail({ email: "new@shop.test", code: codeSent(), token: t })).ok).toBe(true);
  expect(h.update).toHaveBeenCalledWith("u1", { email: "new@shop.test", email_confirm: true });
  expect(h.refresh).toHaveBeenCalled();
});
it("refuses a wrong code, another email, a made-up token and a code older than an hour", async () => {
  const t = await token();
  const code = codeSent();
  const wrong = code === "111111" ? "222222" : "111111";
  for (const v of [{ email: "new@shop.test", code: wrong, token: t }, { email: "other@shop.test", code, token: t }, { email: "new@shop.test", code, token: `${Date.now() + 9e9}.abc` }, { email: "new@shop.test", code, token: "" }]) expect((await changeMyEmail(v)).ok).toBe(false);
  vi.useFakeTimers({ now: Date.now() + 61 * 60_000 });
  expect((await changeMyEmail({ email: "new@shop.test", code, token: t })).ok).toBe(false);
  expect(h.update).not.toHaveBeenCalled();
});
it("stops after too many tries, and says when the email belongs to another account", async () => {
  const t = await token();
  h.update.mockResolvedValue({ error: { code: "email_exists", message: "x" } });
  expect(await changeMyEmail({ email: "new@shop.test", code: codeSent(), token: t })).toMatchObject({ ok: false, error: expect.stringContaining("আগে থেকেই") });
  h.allow.mockResolvedValue(false);
  h.update.mockClear();
  expect((await changeMyEmail({ email: "new@shop.test", code: codeSent(), token: t })).ok).toBe(false);
  expect(h.update).not.toHaveBeenCalled();
});
