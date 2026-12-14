import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { InfoPage } from "@/components/ui/InfoPage";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "যোগাযোগ — Nandonik" };

export default function ContactPage() {
  const rows = [
    { icon: Phone, label: "ফোন", value: STORE.phone },
    { icon: Mail, label: "ইমেইল", value: STORE.email },
    { icon: MapPin, label: "ঠিকানা", value: STORE.address },
  ];
  return (
    <InfoPage title="যোগাযোগ">
      <p>অর্ডার, ডেলিভারি বা যেকোনো প্রশ্নে আমাদের সাথে যোগাযোগ করুন। সকাল 10টা থেকে রাত 8টা পর্যন্ত।</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-white p-5 ring-1 ring-navy/10">
            <Icon className="text-gold mb-2 h-6 w-6" />
            <p className="text-navy font-semibold">{label}</p>
            <p className="text-sm text-gray-600">{value}</p>
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
