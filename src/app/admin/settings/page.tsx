import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage } from "@/components/admin/AdminPage";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { SettingsBones } from "@/components/admin/PageBones";
import { getSettingsForm } from "@/lib/admin/catalog";

export const metadata: Metadata = { title: "সেটিংস" };

async function Settings() {
  return <SettingsForm initial={await getSettingsForm()} />;
}

export default function AdminSettingsPage() {
  return <Suspense fallback={<SettingsBones />}><AdminPage title="সেটিংস"><Settings /></AdminPage></Suspense>;
}
