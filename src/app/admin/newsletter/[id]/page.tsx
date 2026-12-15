import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminPage, Panel } from "@/components/admin/AdminPage";
import { CampaignSender } from "@/components/admin/CampaignSender";
import { CampaignBones } from "@/components/admin/PageBones";
import { getCampaign, mailProducts } from "@/lib/admin/campaigns";
import { newsletterMail } from "@/lib/email/templates";
import { siteUrl } from "@/lib/site-url";
import { formatDate } from "@/lib/utils/format";
import { isUuid } from "@/lib/utils/uuid";

export const metadata: Metadata = { title: "পাঠানো ইমেইল" };

async function Sent({ params, searchParams }: PageProps<"/admin/newsletter/[id]">) {
  const [{ id }, { send }] = await Promise.all([params, searchParams]);
  const found = isUuid(id) ? await getCampaign(id) : null;
  if (!found) notFound();
  const { campaign, letter, failures } = found;
  const html = newsletterMail("", letter, await mailProducts(letter.products), await siteUrl(), "#").html;
  return (
    <AdminPage title={campaign.subject} back={{ href: "/admin/newsletter", label: "নিউজলেটার" }}>
      <p className="text-muted -mt-3 text-sm">{formatDate(campaign.createdAt, true)}</p>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
        <div className="space-y-5">
          <CampaignSender key={id} campaign={campaign} auto={send === "1"} />
          {failures.length > 0 && (
            <Panel title="যেগুলো যায়নি">
              <ul className="divide-y divide-black/5 text-sm">{failures.map((f) => <li key={f.id} className="flex flex-wrap justify-between gap-2 py-2"><span className="font-latin break-all">{f.email}</span><span className="text-muted">{f.error}</span></li>)}</ul>
            </Panel>
          )}
        </div>
        <Panel title="যে ইমেইল গেছে"><iframe title="ইমেইল" sandbox="" srcDoc={html} className="bg-surface h-[32rem] w-full rounded-xl ring-1 ring-black/5" /></Panel>
      </div>
    </AdminPage>
  );
}

export default function CampaignPage(props: PageProps<"/admin/newsletter/[id]">) {
  return <Suspense fallback={<CampaignBones />}><Sent {...props} /></Suspense>;
}
