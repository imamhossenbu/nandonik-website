"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { logout } from "@/lib/auth/actions";

export function useLogout() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await logout();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("লগআউট করা যায়নি, আবার চেষ্টা করুন");
    } finally {
      setBusy(false);
    }
  };
  return { logout: run, busy };
}
