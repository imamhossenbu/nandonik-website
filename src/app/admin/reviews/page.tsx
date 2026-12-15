import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { Filters } from "@/components/admin/Filters";
import { OfferPill } from "@/components/admin/OfferPill";
import { Pager } from "@/components/admin/Pager";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { Tabs } from "@/components/admin/Tabs";
import { Thumb } from "@/components/admin/Thumb";
import { Stars } from "@/components/ui/Stars";
import { ReviewsBones } from "@/components/admin/PageBones";
import { listReviews, REVIEW_STATUSES, type ReviewStatus } from "@/lib/admin/reviews";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "রিভিউ" };

const PATH = "/admin/reviews";
const LABEL: Record<ReviewStatus, string> = { pending: "অনুমোদনের অপেক্ষায়", approved: "দোকানে আছে", hidden: "লুকানো" };
const PILL = { pending: "upcoming", approved: "running", hidden: "ended" } as const;
const EMPTY: Record<ReviewStatus, string> = { pending: "নতুন কোনো রিভিউ অপেক্ষায় নেই", approved: "এখনো কোনো রিভিউ দোকানে নেই", hidden: "লুকানো কোনো রিভিউ নেই" };
const RATINGS = [{ value: "", label: "সব রেটিং" }, ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} তারা` }))];

async function Reviews({ searchParams }: { searchParams: PageProps<"/admin/reviews">["searchParams"] }) {
  const sp = await searchParams;
  const show = one(sp.show);
  const status = show === "all" ? null : (REVIEW_STATUSES.find((s) => s === show) ?? "pending");
  const [q, rating, from, to, page] = [one(sp.q), one(sp.rating), one(sp.from), one(sp.to), toPage(sp.page)];
  const { rows, counts } = await listReviews({ status, q, rating, from, to, page });
  const all = REVIEW_STATUSES.reduce((n, s) => n + counts[s], 0);
  const params = { show: status === "pending" ? "" : (status ?? "all"), q, rating, from, to };
  return (
    <AdminPage title="রিভিউ">
      <p className="text-muted -mt-3 text-sm">পণ্য হাতে পাওয়ার পর ক্রেতা “আমার অর্ডার” থেকে রিভিউ দেন। আপনি অনুমোদন দিলে তবেই দোকানে দেখায়।</p>
      <Tabs label="রিভিউয়ের অবস্থা" tabs={[...REVIEW_STATUSES.map((s) => ({ href: linkWith(PATH, params, { show: s === "pending" ? "" : s }), text: LABEL[s], count: counts[s], active: s === status })), { href: linkWith(PATH, params, { show: "all" }), text: "সব", count: all, active: !status }]} />
      <section className={panel}>
        <Filters path={PATH} params={params} search={{ label: "রিভিউ খুঁজুন", placeholder: "ক্রেতা, পণ্য বা রিভিউয়ের কথা" }} fields={[{ kind: "select", key: "rating", label: "রেটিং", options: RATINGS }, { kind: "dates", label: "তারিখ" }]}>
          {rows.length === 0 ? (
            <p className="text-muted px-4 py-12 text-center text-sm">{q || rating || from || to ? "এই খোঁজে কোনো রিভিউ পাওয়া যায়নি" : status ? EMPTY[status] : "এখনো কোনো রিভিউ আসেনি"}</p>
          ) : (
            <ul aria-label="রিভিউয়ের তালিকা" className="divide-y divide-black/5">
              {rows.map((r, i) => (
                <li key={`${r.id}${r.status}`} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }} className="animate-row space-y-3 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars rating={r.rating} className="h-[18px]" />
                    <span className="text-ink font-semibold">{r.name}</span>
                    <span className="text-muted text-xs">{r.district} · {formatDate(r.createdAt, true)}</span>
                    {!status && <OfferPill state={PILL[r.status]}>{LABEL[r.status]}</OfferPill>}
                  </div>
                  <p className="text-ink/90 text-[15px] leading-relaxed break-words whitespace-pre-wrap">{r.body}</p>
                  <div className="bg-surface/70 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl p-2 pr-3 text-sm">
                    <Thumb src={r.image} className="h-9 w-9" />
                    {r.product ? <Link href={r.product.visible ? `/product/${r.product.slug}` : `/admin/products/${r.product.id}`} className="text-ink hover:text-cta min-w-0 truncate font-medium">{r.productName}</Link> : <span className="text-muted">{r.productName} (মুছে ফেলা পণ্য)</span>}
                    <Link href={`/admin/orders/${r.orderId}`} className="text-cta ml-auto text-xs hover:underline">অর্ডার <span className="font-latin">{r.orderNumber}</span></Link>
                  </div>
                  <ReviewActions review={{ id: r.id, name: r.name, status: r.status, onHome: r.onHome }} />
                </li>
              ))}
            </ul>
          )}
          <Pager path={PATH} params={params} page={page} total={status ? counts[status] : all} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function AdminReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  return <Suspense fallback={<ReviewsBones />}><Reviews searchParams={searchParams} /></Suspense>;
}
