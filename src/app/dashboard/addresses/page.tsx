import type { Metadata } from "next";
import { AddressesView } from "@/components/dashboard/AddressesView";
import { DashHeader } from "@/components/dashboard/DashHeader";

export const metadata: Metadata = { title: "ঠিকানা" };

export default function DashboardAddressesPage() {
  return (
    <>
      <DashHeader title="ডেলিভারি ঠিকানা" subtitle="আগের অর্ডারগুলোর ঠিকানা — একটিকে ডিফল্ট করলে চেকআউটে আপনা-আপনি বসবে।" />
      <AddressesView />
    </>
  );
}
