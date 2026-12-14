import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/DashHeader";
import { TrackOrder } from "@/components/orders/TrackOrder";

export const metadata: Metadata = { title: "অর্ডার ট্র্যাক" };

export default function DashboardTrackPage() {
  return (
    <>
      <DashHeader title="অর্ডার ট্র্যাক করুন" subtitle="অর্ডার নম্বর আর মোবাইল নম্বর দিয়ে দেখুন অর্ডার এখন কোন ধাপে আছে।" />
      <TrackOrder />
    </>
  );
}
