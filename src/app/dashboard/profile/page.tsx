import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/DashHeader";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = { title: "প্রোফাইল" };

export default function DashboardProfilePage() {
  return (
    <>
      <DashHeader title="প্রোফাইল" subtitle="আপনার নাম, নম্বর আর ঠিকানা — চেকআউট দ্রুত করতে।" />
      <ProfileView />
    </>
  );
}
