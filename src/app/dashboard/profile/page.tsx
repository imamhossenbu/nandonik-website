import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/DashHeader";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = { title: "প্রোফাইল" };

export default function DashboardProfilePage() {
  return (
    <>
      <DashHeader title="প্রোফাইল" subtitle="প্রোফাইল ছবি, ব্যক্তিগত তথ্য আর পাসওয়ার্ড — সব এক জায়গায়।" />
      <ProfileView />
    </>
  );
}
