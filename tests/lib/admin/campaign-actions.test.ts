// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";

const ID = "11111111-1111-4111-8111-111111111111";
const h = vi.hoisted(() => ({ admin: true, next: [] as object[], marks: [] as unknown[], rpc: [] as unknown[][], send: vi.fn(), close: vi.fn(), one: vi.fn(), created: 2 }));
vi.mock("@/lib/email/send", () => ({ openMailer: () => ({ send: h.send, close: h.close }), sendMail: h.one }));
vi.mock("@/lib/site-url", () => ({ siteUrl: async () => "https://shop.test" }));
vi.mock("@/lib/admin/campaigns", () => ({ DAILY_LIMIT: 400, mailProducts: async () => [] }));
vi.mock("@/lib/admin/db", () => {
  const db = {
    rpc: async (name: string, args: object) => {
      h.rpc.push([name, args]);
      return { data: name === "create_campaign" ? h.created : (h.next.shift() ?? { state: "done" }), error: null };
    },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { subject: "বিষয়", body: "লেখা", products: [] }, error: null }) }) }),
      update: (change: object) => ({ eq: async (_: string, id: unknown) => { h.marks.push([id, change]); return { error: null }; } }),
    }),
  };
  return { NOT_ADMIN: "no", adminAction: async () => (h.admin ? { admin: { id: "u", email: "o@shop.test" }, db } : null) };
});
import { createCampaign, dropWaiting, retryFailed, sendSome, sendTestLetter } from "@/lib/admin/actions/campaigns";

const letter = { subject: "নতুন আতর", body: "নতুন আতর এসে গেছে", products: [] };
const line = (id: number) => ({ state: "send", id, email: `p${id}@mail.test`, token: `t${id}` });
const refusal = (code: string, responseCode: number | undefined, message = "x") => Object.assign(new Error(message), { code, responseCode });

beforeEach(() => {
  Object.assign(h, { admin: true, next: [], marks: [], rpc: [], created: 2 });
  for (const f of [h.send, h.one, h.close]) f.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

it("does nothing for someone who is not an admin", async () => {
  h.admin = false;
  for (const r of [await sendTestLetter({ ...letter, to: "a@b.co" }), await createCampaign(ID, letter), await sendSome(ID), await retryFailed(ID), await dropWaiting(ID)]) expect(r).toEqual({ ok: false, error: "no" });
  expect(h.rpc).toEqual([]);
  expect(h.one).not.toHaveBeenCalled();
});
it("sends a test only to the typed address and marks it as one", async () => {
  expect((await sendTestLetter({ ...letter, to: "me@mail.test" })).ok).toBe(true);
  expect(h.one).toHaveBeenCalledTimes(1);
  expect(h.one.mock.calls[0][0]).toMatchObject({ to: "me@mail.test", subject: "[পরীক্ষা] নতুন আতর" });
});
it("refuses an empty letter, a bad id and an empty list", async () => {
  expect(await createCampaign(ID, { ...letter, subject: "", body: "" })).toMatchObject({ ok: false, fields: { subject: expect.any(String), body: expect.any(String) } });
  expect((await createCampaign("x", letter)).ok).toBe(false);
  expect(h.rpc).toEqual([]);
  h.created = 0;
  expect((await createCampaign(ID, letter)).ok).toBe(false);
});
it("gives each receiver their own way out, then reports that all is sent", async () => {
  h.next = [line(1), line(2)];
  expect(await sendSome(ID)).toEqual({ ok: true, data: { state: "done" } });
  expect(h.send.mock.calls.map(([m]) => m.to)).toEqual(["p1@mail.test", "p2@mail.test"]);
  const second = h.send.mock.calls[1][0];
  expect(second.html).toContain("https://shop.test/unsubscribe?t=t2");
  expect(second.headers).toEqual({ "List-Unsubscribe": "<https://shop.test/unsubscribe/one-click?t=t2>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });
  expect(h.marks).toEqual([[1, { status: "sent" }], [2, { status: "sent" }]]);
  expect(h.close).toHaveBeenCalled();
});
it("goes on after an address that does not exist", async () => {
  h.next = [line(1), line(2)];
  h.send.mockRejectedValueOnce(refusal("EENVELOPE", 550, "5.1.1 no such user"));
  expect(await sendSome(ID)).toMatchObject({ data: { state: "done" } });
  expect(h.marks).toMatchObject([[1, { status: "failed" }], [2, { status: "sent" }]]);
});
it.each([
  ["Gmail's daily limit", refusal("EENVELOPE", 550, "5.4.5 Daily user sending limit exceeded")],
  ["a wrong password", refusal("EAUTH", 535)],
  ["no connection", refusal("ECONNECTION", undefined)],
  ["a temporary refusal", refusal("EENVELOPE", 421)],
])("stops and keeps the receiver waiting on %s", async (_, error) => {
  h.next = [line(1), line(2)];
  h.send.mockRejectedValueOnce(error);
  expect(await sendSome(ID)).toMatchObject({ data: { state: "stopped" } });
  expect(h.send).toHaveBeenCalledTimes(1);
  expect(h.marks).toEqual([[1, { status: "pending", sent_at: null }]]);
});
it("passes on that today's share is used up", async () => {
  h.next = [{ state: "limit" }];
  expect(await sendSome(ID)).toMatchObject({ data: { state: "limit" } });
  expect(h.send).not.toHaveBeenCalled();
});
