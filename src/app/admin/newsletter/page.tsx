import type { Metadata } from "next";
import { Suspense } from "react";
import { Download } from "lucide-react";
import { AdminPage, PageSkeleton, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { Filters } from "@/components/admin/Filters";
import { Pager } from "@/components/admin/Pager";
import { SubscriberActions } from "@/components/admin/SubscriberActions";
import { buttonClasses } from "@/components/ui/Button";
import { listSubscribers } from "@/lib/admin/newsletter";
import { one, toPage } from "@/lib/admin/search";
import { formatDate, formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "নিউজলেটার" };

const PATH = "/admin/newsletter";

async function Newsletter({ searchParams }: { searchParams: PageProps<"/admin/newsletter">["searchParams"] }) {
  const sp = await searchParams;
  const params = { q: one(sp.q), from: one(sp.from), to: one(sp.to) };
  const page = toPage(sp.page);
  const { rows, total } = await listSubscribers({ ...params, page });
  const filtered = !!(params.q || params.from || params.to);
  return (
    <AdminPage title="নিউজলেটার" actions={(total > 0 || filtered) && <a href={`${PATH}/export`} download className={buttonClasses({ variant: "outline", size: "sm" })}><Download className="h-4 w-4" /> পুরো তালিকা নামান (CSV)</a>}>
      <p className="text-muted -mt-3 text-sm">হোম পেজে যাঁরা ইমেইল দিয়েছেন। তালিকাটি নামিয়ে Mailchimp বা Brevo-র মতো কোনো সার্ভিস থেকে একসাথে ইমেইল পাঠানো যায়।</p>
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
  return <Suspense fallback={<PageSkeleton />}><Newsletter searchParams={searchParams} /></Suspense>;
}
