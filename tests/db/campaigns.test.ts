import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { makeUser, refused, withTx, type Query } from "./helpers";

const list = async (q: Query, ...emails: string[]) => {
  await q("delete from public.subscribers");
  for (const [i, e] of emails.entries()) await q("insert into public.subscribers (email, created_at) values ($1, now() + $2 * interval '1 second')", [e, i]);
};
const create = async (q: Query, id = randomUUID()) => ({ id, count: (await q<{ n: number }>("select public.create_campaign($1, 'ঈদের অফার', 'সবাইকে ঈদ মোবারক', '{}', null) n", [id]))[0].n });
const next = async (q: Query, id: string, limit = 400) => (await q<{ r: { state: string; id: number; email: string; token: string } }>("select public.next_campaign_mail($1, $2) r", [id, limit]))[0].r;

test("everyone on the list gets one email, demo addresses none, and pressing twice makes one campaign", () =>
  withTx(async (q) => {
    await list(q, "a@t.invalid", "demo-x@example.com", "b@t.invalid");
    const { id, count } = await create(q);
    expect(count).toBe(2);
    expect((await create(q, id)).count).toBe(2);
    const [a, b] = [await next(q, id), await next(q, id)];
    expect([a.email, b.email]).toEqual(["a@t.invalid", "b@t.invalid"]);
    expect(a.token).not.toBe(b.token);
    expect(await next(q, id)).toEqual({ state: "done" });
  }));

test("an empty list makes no campaign", () =>
  withTx(async (q) => {
    await list(q, "demo-x@example.com");
    const { id, count } = await create(q);
    expect(count).toBe(0);
    expect(await q("select 1 from public.campaigns where id = $1", [id])).toHaveLength(0);
  }));

test("it stops at the daily limit, over all campaigns, and goes on a day later", () =>
  withTx(async (q) => {
    await list(q, "a@t.invalid", "b@t.invalid");
    await q("delete from public.campaigns");
    const one = await create(q);
    expect((await next(q, one.id, 1)).state).toBe("send");
    expect(await next(q, one.id, 1)).toEqual({ state: "limit" });
    await q("update public.campaign_mails set sent_at = now() - interval '25 hours' where sent_at is not null");
    expect((await next(q, one.id, 1)).state).toBe("send");
  }));

test("someone who leaves the list before their turn is skipped, and the numbers stay right", () =>
  withTx(async (q) => {
    await list(q, "a@t.invalid", "b@t.invalid", "c@t.invalid");
    const { id } = await create(q);
    await next(q, id);
    await q("delete from public.subscribers where email in ('a@t.invalid', 'b@t.invalid')");
    expect((await q("select sent, failed, waiting from public.campaign_stats() where id = $1", [id]))[0]).toEqual({ sent: 1, failed: 0, waiting: 1 });
    expect((await next(q, id)).email).toBe("c@t.invalid");
  }));

test("browsers cannot read or start campaigns", () =>
  withTx(async (q, as) => {
    const user = await makeUser(q);
    for (const role of ["anon", "authenticated"] as const) {
      await as(role, user);
      for (const t of ["campaigns", "campaign_mails"]) await refused(q, `select * from public.${t}`);
      await refused(q, "select public.create_campaign($1, 'abc', 'x', '{}', null)", [randomUUID()]);
      await refused(q, "select * from public.campaign_stats()");
    }
  }));
