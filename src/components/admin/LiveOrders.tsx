"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { browserClient } from "@/lib/supabase/browser";
import { formatPrice } from "@/lib/utils/format";

const FALLBACK_MS = 60_000;

/**
 * Keeps the open admin page current: a new or changed order arrives through Supabase Realtime, under the
 * admin's own access rules. If that connection fails, the page is still refreshed every minute.
 */
export function LiveOrders() {
  const router = useRouter();
  useEffect(() => {
    const db = browserClient();
    let wait: ReturnType<typeof setTimeout> | undefined;
    // Several changes at once cause one refresh.
    const refresh = () => {
      clearTimeout(wait);
      wait = setTimeout(() => router.refresh(), 300);
    };
    const channel = db
      .channel("admin-orders")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, ({ new: o }) => {
        toast.success(`নতুন অর্ডার ${o.order_number} · ${formatPrice(o.total)}`, { duration: 8000 });
        refresh();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, refresh);
    let closed = false;
    // Join with the admin's own token: without it the database treats the connection as a stranger's.
    db.realtime
      .setAuth()
      .then(() => !closed && channel.subscribe())
      .catch((e) => console.error("live orders:", e));
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), FALLBACK_MS);
    const seen = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", seen);
    return () => {
      closed = true;
      clearTimeout(wait);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", seen);
      db.removeChannel(channel);
    };
  }, [router]);
  return null;
}
