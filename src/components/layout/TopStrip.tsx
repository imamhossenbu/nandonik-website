import { Phone, Truck } from "lucide-react";
import { STORE } from "@/config/store";

export function TopStrip() {
  return (
    <div className="bg-navy text-white">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 text-xs sm:justify-between sm:px-6 sm:text-[13px]">
        <p className="flex items-center gap-2">
          <Truck className="text-gold h-4 w-4" />
          দেশজুড়ে ক্যাশ অন ডেলিভারি
        </p>
        <p className="hidden items-center gap-2 sm:flex">
          <Phone className="text-gold h-3.5 w-3.5" />
          অর্ডার করতে কল করুন: {STORE.phone}
        </p>
      </div>
    </div>
  );
}
