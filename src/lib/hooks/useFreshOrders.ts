"use client";

import { useEffect, useState } from "react";
import { loadDeviceOrders, loadMyOrders } from "@/lib/actions/orders";
import { useOrdersStore } from "@/store/orders";
import { useSessionStore } from "@/store/session";

/** Brings the order list up to date: a member's from the account, a guest's for the orders saved on this device. */
export function useFreshOrders(): { loading: boolean; failed: boolean } {
  const status = useSessionStore((s) => s.status);
  const [result, setResult] = useState<"waiting" | "loaded" | "failed">("waiting");

  useEffect(() => {
    if (status === "unknown") return;
    let stale = false;
    const load = async () => {
      if (status === "member") {
        const orders = await loadMyOrders();
        if (stale) return;
        if (orders) useOrdersStore.setState({ orders });
        setResult(orders ? "loaded" : "failed");
        return;
      }
      const saved = useOrdersStore.getState().orders;
      if (saved.length === 0) return;
      const fresh = await loadDeviceOrders(saved.slice(0, 20).map((o) => ({ orderNumber: o.orderNumber, phone: o.phone })));
      if (stale) return;
      const byNumber = new Map(fresh.map((o) => [o.orderNumber, o]));
      useOrdersStore.setState((s) => ({ orders: s.orders.map((o) => byNumber.get(o.orderNumber) ?? o) }));
    };
    load().catch(() => !stale && setResult("failed"));
    return () => {
      stale = true;
    };
  }, [status]);

  return { loading: status === "unknown" || (status === "member" && result === "waiting"), failed: status === "member" && result === "failed" };
}
