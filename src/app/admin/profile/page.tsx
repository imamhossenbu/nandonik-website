import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage } from "@/components/admin/AdminPage";
import { AdminProfile } from "@/components/admin/AdminProfile";
import { MyProfileBones } from "@/components/admin/PageBones";
import { getMe } from "@/lib/admin/me";

export const metadata: Metadata = { title: "আমার প্রোফাইল" };

async function Profile() {
  return <AdminPage title="আমার প্রোফাইল"><AdminProfile me={await getMe()} /></AdminPage>;
}

export default function AdminProfilePage() {
  return <Suspense fallback={<MyProfileBones />}><Profile /></Suspense>;
}
