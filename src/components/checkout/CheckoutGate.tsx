"use client";

import Skeleton from "react-loading-skeleton";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useSessionStore } from "@/store/session";
import { CheckoutForm } from "./CheckoutForm";

/** Waits for the persisted cart to load before deciding between the form and the empty state. */
export function CheckoutGate() {
  const hydrated = useHydrated();
  // A member's saved address arrives from the server and fills the form once.
  const known = useSessionStore((s) => s.status !== "unknown");
  if (!hydrated || !known) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:gap-8">
        <Skeleton height={620} borderRadius="1rem" />
        <Skeleton height={360} borderRadius="1rem" />
      </div>
    );
  }
  return <CheckoutForm />;
}
