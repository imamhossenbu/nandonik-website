import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage, PageSkeleton } from "@/components/admin/AdminPage";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettingsForm } from "@/lib/admin/catalog";

export const metadata: Metadata = { title: "সেটিংস" };

async function Settings() {
  return <SettingsForm initial={await getSettingsForm()} />;
}

export default function AdminSettingsPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminPage title="সেটিংস"><Settings /></AdminPage></Suspense>;
}
