import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage, PageSkeleton } from "@/components/admin/AdminPage";
import { LetterForm } from "@/components/admin/LetterForm";
import { getReach, mailProducts } from "@/lib/admin/campaigns";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "নতুন ইমেইল" };

async function New() {
  const [admin, products, reach] = await Promise.all([requireAdmin(), mailProducts(), getReach()]);
  return <LetterForm products={products} {...reach} myEmail={admin.email} />;
}

export default function NewLetterPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminPage title="নতুন ইমেইল" back={{ href: "/admin/newsletter", label: "নিউজলেটার" }}><New /></AdminPage></Suspense>;
}
