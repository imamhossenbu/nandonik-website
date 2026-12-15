"use client";

import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError() {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
      <CloudOff className="text-muted h-10 w-10" strokeWidth={1.6} />
      <p className="text-ink text-lg font-bold">তথ্য আনা যায়নি</p>
      <p className="text-muted text-sm">ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>
      <Button variant="cta" onClick={() => window.location.reload()}>আবার চেষ্টা করুন</Button>
    </div>
  );
}
