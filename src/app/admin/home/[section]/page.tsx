import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { SectionEditor } from "@/components/admin/home/SectionEditor";
import { buttonClasses } from "@/components/ui/Button";
import { SectionBones } from "@/components/admin/PageBones";
import { getContentForAdmin, getPickers } from "@/lib/admin/content";
import { isSection, SECTIONS, type SectionKey } from "@/lib/content/fields";

export const metadata: Metadata = { title: "হোম পেজের অংশ" };

/** Where the rest of a section is kept. */
const RELATED: Partial<Record<SectionKey, { href: string; text: string }>> = {
  categories: { href: "/admin/categories", text: "ক্যাটাগরির নাম ও ছবি বদলান" },
  offers: { href: "/admin/offers", text: "কোন পণ্যে ছাড় আছে দেখুন" },
  steps: { href: "/admin/settings", text: "ডেলিভারি চার্জ বদলান" },
  newest: { href: "/admin/products", text: "কোন পণ্য “নতুন” তা ঠিক করুন" },
  reviews: { href: "/admin/reviews", text: "রিভিউ অনুমোদন করুন" },
  newsletter: { href: "/admin/newsletter", text: "ইমেইলের তালিকা দেখুন" },
  faq: { href: "/admin/settings", text: "ডেলিভারি চার্জ বদলান" },
  aboutPage: { href: "/admin/categories", text: "ক্যাটাগরির ছবি বদলান" },
  returnPage: { href: "/admin/home/returnFaq", text: "এই পাতার প্রশ্ন ও উত্তর বদলান" },
  site: { href: "/admin/settings", text: "ফোন, ঠিকানা ও Facebook বদলান" },
};
const SHOWN_AT: Partial<Record<SectionKey, string>> = { aboutPage: "/about", returnPage: "/return-policy", contactFaq: "/contact", returnFaq: "/return-policy" };

async function Section({ params }: { params: PageProps<"/admin/home/[section]">["params"] }) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const [{ content, changed }, pickers] = await Promise.all([getContentForAdmin(), getPickers()]);
  const { name, about } = SECTIONS[section];
  const related = RELATED[section];
  return (
    <AdminPage title={name} back={{ href: "/admin/home", label: "হোম পেজ" }} actions={<a href={SHOWN_AT[section] ?? "/"} target="_blank" rel="noopener" className={buttonClasses({ variant: "outline", size: "sm" })}><ExternalLink className="h-4 w-4" /> দোকানে দেখুন</a>}>
      <p className="text-muted -mt-3 text-sm">{about}। {related && <Link href={related.href} className="text-cta inline-flex items-center gap-1 hover:underline">{related.text} <ArrowRight className="h-3.5 w-3.5" /></Link>}</p>
      <SectionEditor key={section} section={section} initial={content[section]} changed={changed.has(section)} {...pickers} />
    </AdminPage>
  );
}

export default function AdminHomeSectionPage({ params }: PageProps<"/admin/home/[section]">) {
  return <Suspense fallback={<SectionBones />}><Section params={params} /></Suspense>;
}
