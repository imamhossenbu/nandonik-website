import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, ExternalLink } from "lucide-react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { HomeManager } from "@/components/admin/home/HomeManager";
import { buttonClasses } from "@/components/ui/Button";
import { HomeBones } from "@/components/admin/PageBones";
import { getContentForAdmin } from "@/lib/admin/content";
import { ELSEWHERE, SECTIONS } from "@/lib/content/fields";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "হোম পেজ" };

async function Home() {
  const { content } = await getContentForAdmin();
  return (
    <AdminPage title="হোম পেজ" actions={<a href="/" target="_blank" rel="noopener" className={buttonClasses({ variant: "outline", size: "sm" })}><ExternalLink className="h-4 w-4" /> দোকানে দেখুন</a>}>
      <p className="text-muted -mt-3 text-sm">টেনে ওপরে-নিচে সাজান, সুইচ দিয়ে দেখান বা লুকান। লেখা ও ছবি বদলাতে নামের ওপর চাপ দিন।</p>
      <HomeManager order={content.layout.order} />
      <section>
        <h2 className="text-ink mb-3 font-semibold">হোম পেজের বাইরে</h2>
        <ul className={cn(panel, "divide-y divide-black/5")}>
          {ELSEWHERE.map((key) => (
            <li key={key}>
              <Link href={`/admin/home/${key}`} className="group hover:bg-surface/70 flex items-center gap-3 p-4 transition-colors first:rounded-t-2xl sm:px-5">
                <span className="min-w-0 flex-1"><span className="text-ink group-hover:text-cta block font-semibold transition-colors">{SECTIONS[key].name}</span><span className="text-muted block text-xs">{SECTIONS[key].about}</span></span>
                <ChevronRight className="text-muted h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </AdminPage>
  );
}

export default function AdminHomePage() {
  return <Suspense fallback={<HomeBones />}><Home /></Suspense>;
}
