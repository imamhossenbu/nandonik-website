import type { Metadata } from "next";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { AdminPage, PageSkeleton, panel } from "@/components/admin/AdminPage";
import { Pager } from "@/components/admin/Pager";
import { ReadToggle } from "@/components/admin/ReadToggle";
import { Tabs } from "@/components/admin/Tabs";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { listMessages } from "@/lib/admin/messages";
import { one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "মেসেজ" };

const link = "text-cta ring-cta/25 hover:ring-cta/60 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ring-1";

async function Messages({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const sp = await searchParams;
  const onlyUnread = one(sp.show) === "unread";
  const page = toPage(sp.page);
  const { rows, total, unread } = await listMessages({ unread: onlyUnread, page });
  return (
    <AdminPage title="মেসেজ">
      <Tabs label="মেসেজ" tabs={[{ href: "/admin/messages", text: "সব", active: !onlyUnread }, { href: "/admin/messages?show=unread", text: "না-পড়া", count: unread, active: onlyUnread }]} />
      <section className={panel}>
        {rows.length === 0 ? (
          <p className="text-muted px-4 py-12 text-center text-sm">{onlyUnread ? "সব মেসেজ পড়া হয়েছে" : "এখনো কোনো মেসেজ আসেনি"}</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {rows.map((m) => (
              <li key={m.id} className={cn("p-4 sm:p-5", !m.isRead && "bg-amber-50/40")}>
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
        <Pager path="/admin/messages" params={{ show: onlyUnread ? "unread" : "" }} page={page} total={total} />
      </section>
    </AdminPage>
  );
}

export default function AdminMessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return <Suspense fallback={<PageSkeleton />}><Messages searchParams={searchParams} /></Suspense>;
}
