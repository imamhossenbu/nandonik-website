"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { refreshOffers } from "@/lib/actions/offers";

/** Reloads prices when an offer starts or ends, also on a page that was saved before it did. */
export function OfferClock({ changesAt }: { changesAt: string | null }) {
  const router = useRouter();
  useEffect(() => {
    if (!changesAt) return;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    const wait = () => {
      const left = Date.parse(changesAt) - Date.now();
      // Long waits are cut into hours: timers cannot hold more than 24 days.
      timer = left > 0 ? setTimeout(wait, Math.min(left + 500, 3600_000)) : setTimeout(ask, 300);
    };
    const ask = async () => {
      tries += 1;
      const changed = await refreshOffers(changesAt).catch(() => false);
      // The server disagrees when this device's clock is ahead; look again a few times.
      if (changed) router.refresh();
      else if (tries < 5) timer = setTimeout(ask, 60_000);
    };
    wait();
    return () => clearTimeout(timer);
  }, [changesAt, router]);
  return null;
}
