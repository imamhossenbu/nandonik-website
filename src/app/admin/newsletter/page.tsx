import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Download, MailPlus } from "lucide-react";
import { AdminPage, Panel, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { DetailsLink } from "@/components/admin/DetailsLink";
import { Filters } from "@/components/admin/Filters";
import { Pager } from "@/components/admin/Pager";
import { SubscriberActions } from "@/components/admin/SubscriberActions";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { NewsletterBones } from "@/components/admin/PageBones";
import { listCampaigns, type Campaign } from "@/lib/admin/campaigns";
import { listSubscribers } from "@/lib/admin/newsletter";
import { one, toPage } from "@/lib/admin/search";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "নিউজলেটার" };

const PATH = "/admin/newsletter";

/** On the first page of the list; the rest behind a link. */
const RECENT = 5;

const Counts = ({ c }: { c: Campaign }) => (
  <span className="text-sm whitespace-nowrap">
    <span className="text-emerald-700">{formatNumber(c.sent)} জনকে গেছে</span>
    {c.waiting > 0 && <span className="text-amber-700"> · {formatNumber(c.waiting)} বাকি</span>}
    {c.failed > 0 && <span className="text-rose-600"> · {formatNumber(c.failed)} যায়নি</span>}
  </span>
);

async function Newsletter({ searchParams }: { searchParams: PageProps<"/admin/newsletter">["searchParams"] }) {
  const sp = await searchParams;
  const params = { q: one(sp.q), from: one(sp.from), to: one(sp.to) };
  const page = toPage(sp.page);
  const [{ rows, total }, sent] = await Promise.all([listSubscribers({ ...params, page }), listCampaigns()]);
  const campaigns = sp.sent === "all" ? sent : sent.slice(0, RECENT);
  const filtered = !!(params.q || params.from || params.to);
  return (
    <AdminPage title="নিউজলেটার" actions={<>{(total > 0 || filtered) && <a href={`${PATH}/export`} download className={buttonClasses({ variant: "outline", size: "sm" })}><Download className="h-4 w-4" /> পুরো তালিকা নামান (CSV)</a>}<ButtonLink href={`${PATH}/new`} variant="cta" size="sm"><MailPlus className="h-4 w-4" /> নতুন ইমেইল</ButtonLink></>}>
      <p className="text-muted -mt-3 text-sm">হোম পেজে যাঁরা ইমেইল দিয়েছেন। “নতুন ইমেইল” চেপে সবাইকে একসাথে নতুন পণ্য বা অফারের খবর পাঠাতে পারবেন।</p>
      {campaigns.length > 0 && (
        <Panel title="পাঠানো ইমেইল">
          <ul className="-my-2 divide-y divide-black/5">
            {campaigns.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-56"><p className="text-ink truncate font-medium">{c.subject}</p><p className="text-muted text-xs">{formatDate(c.createdAt, true)}</p></div>
                <Counts c={c} />
                <DetailsLink href={`${PATH}/${c.id}`} />
              </li>
            ))}
          </ul>
          {sent.length > campaigns.length && <Link href={`${PATH}?sent=all`} scroll={false} className="text-cta mt-4 inline-block text-sm hover:underline">সবগুলো দেখুন ({formatNumber(sent.length)}টি)</Link>}
        </Panel>
      )}
      <section className={panel}>
        <Filters path={PATH} params={params} search={{ label: "ইমেইল খুঁজুন", placeholder: "ইমেইলের যেকোনো অংশ" }} fields={[{ kind: "dates", label: "কবে দিয়েছেন" }]}>
          <DataList
            label="ইমেইলের তালিকা"
            rows={rows}
            rowKey={(s) => s.id}
            empty={filtered ? "এই খোঁজে কোনো ইমেইল পাওয়া যায়নি" : "এখনো কেউ ইমেইল দেননি"}
            columns={[
              { header: `ইমেইল (${formatNumber(total)}টি)`, cell: (s) => <a href={`mailto:${s.email}`} className="text-ink hover:text-cta font-latin font-medium">{s.email}</a> },
              { header: "কবে দিয়েছেন", cell: (s) => <span className="text-muted whitespace-nowrap">{formatDate(s.createdAt, true)}</span> },
              { header: "কাজ", cell: (s) => <SubscriberActions id={s.id} email={s.email} />, className: "text-right" },
            ]}
            card={(s) => (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0"><a href={`mailto:${s.email}`} className="text-ink font-latin block truncate font-medium">{s.email}</a><p className="text-muted text-xs">{formatDate(s.createdAt, true)}</p></div>
                <SubscriberActions id={s.id} email={s.email} />
              </div>
            )}
          />
          <Pager path={PATH} params={params} page={page} total={total} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function AdminNewsletterPage({ searchParams }: PageProps<"/admin/newsletter">) {
  return <Suspense fallback={<NewsletterBones />}><Newsletter searchParams={searchParams} /></Suspense>;
}
