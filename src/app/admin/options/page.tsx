import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage, PageSkeleton } from "@/components/admin/AdminPage";
import { OptionSetManager } from "@/components/admin/OptionSetManager";
import { listOptionSets } from "@/lib/admin/options";

export const metadata: Metadata = { title: "সাইজ ও রং" };

async function Options() {
  return <OptionSetManager sets={await listOptionSets()} />;
}

export default function AdminOptionsPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminPage title="সাইজ ও রং"><Options /></AdminPage></Suspense>;
}
