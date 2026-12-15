import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { Filters } from "@/components/admin/Filters";
import { Pager } from "@/components/admin/Pager";
import { ReadToggle } from "@/components/admin/ReadToggle";
import { Tabs } from "@/components/admin/Tabs";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { MessagesBones } from "@/components/admin/PageBones";
import { listMessages } from "@/lib/admin/messages";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "মেসেজ" };

const PATH = "/admin/messages";
const link = "text-cta ring-cta/25 hover:ring-cta/60 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ring-1";

async function Messages({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const sp = await searchParams;
  const onlyUnread = one(sp.show) === "unread";
  const [q, from, to, page] = [one(sp.q), one(sp.from), one(sp.to), toPage(sp.page)];
  const { rows, total, unread } = await listMessages({ unread: onlyUnread, q, from, to, page });
  const params = { show: onlyUnread ? "unread" : "", q, from, to };
  return (
    <AdminPage title="মেসেজ">
      <Tabs label="মেসেজ" tabs={[{ href: linkWith(PATH, params, { show: "" }), text: "সব", active: !onlyUnread }, { href: linkWith(PATH, params, { show: "unread" }), text: "না-পড়া", count: unread, active: onlyUnread }]} />
      <section className={panel}>
        <Filters path={PATH} params={params} search={{ label: "মেসেজ খুঁজুন", placeholder: "নাম, মোবাইল বা মেসেজের কথা" }} fields={[{ kind: "dates", label: "তারিখ" }]}>
        {rows.length === 0 ? (
          <p className="text-muted px-4 py-12 text-center text-sm">{q || from || to ? "এই খোঁজে কোনো মেসেজ পাওয়া যায়নি" : onlyUnread ? "সব মেসেজ পড়া হয়েছে" : "এখনো কোনো মেসেজ আসেনি"}</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {rows.map((m, i) => (
              <li key={m.id} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }} className={cn("animate-row p-4 transition-colors sm:p-5", !m.isRead && "bg-amber-50/40")}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className={cn("text-ink flex items-center gap-2", !m.isRead && "font-bold")}>{!m.isRead && <span aria-label="না-পড়া" className="bg-gold h-2 w-2 rounded-full" />}{m.name}<span className="text-muted font-latin text-sm font-normal">{m.phone}</span></p>
                  <p className="text-muted text-xs">{formatDate(m.createdAt, true)}</p>
                </div>
                <p className="text-ink/85 mt-2 text-[15px] break-words whitespace-pre-wrap">{m.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`tel:${m.phone}`} className={link}><Phone className="h-4 w-4" /> কল</a>
                  <a href={`https://wa.me/88${m.phone}`} target="_blank" rel="noopener noreferrer" className={link}><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
                  <ReadToggle id={m.id} isRead={m.isRead} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pager path={PATH} params={params} page={page} total={total} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return <Suspense fallback={<MessagesBones />}><Messages searchParams={searchParams} /></Suspense>;
}
