import type { Metadata } from "next";
import { AddressesView } from "@/components/dashboard/AddressesView";
import { DashHeader } from "@/components/dashboard/DashHeader";

export const metadata: Metadata = { title: "ঠিকানা" };

export default function DashboardAddressesPage() {
  return (
    <>
      <DashHeader title="ডেলিভারি ঠিকানা" subtitle="বাসা, অফিস — যত খুশি ঠিকানা রাখুন। যেটি ডিফল্ট, সেটি চেকআউটে আপনা-আপনি বসে যাবে।" />
      <AddressesView />
    </>
  );
}
