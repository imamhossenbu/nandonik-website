"use client";

import { useHydrated } from "@/lib/hooks/useHydrated";
import { useSessionStore } from "@/store/session";
import { CheckoutBones } from "./CheckoutBones";
import { CheckoutForm } from "./CheckoutForm";

/** Waits for the persisted cart to load before deciding between the form and the empty state. */
export function CheckoutGate() {
  const hydrated = useHydrated();
  // A member's saved address arrives from the server and fills the form once.
  const known = useSessionStore((s) => s.status !== "unknown");
  if (!hydrated || !known) {
    return <CheckoutBones />;
  }
  return <CheckoutForm />;
}
