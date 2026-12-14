"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { formatNumber } from "@/lib/utils/format";

const pad = (n: number) => String(n).padStart(2, "0");

/** Live countdown to the owner's offer end date; renders nothing before mount or after the end. */
export function OfferCountdown({ endsAt }: { endsAt: string }) {
  const end = new Date(endsAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is only read on the client
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null || !(end > now)) return null;
  let s = Math.floor((end - now) / 1000);
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;

  return (
    <p data-testid="offer-countdown" className="text-ink inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[15px] font-medium ring-1 ring-black/5">
      <Clock className="h-4 w-4 text-[#bf4800]" />
      অফার শেষ হতে
      <span className="font-latin font-semibold tabular-nums">
        {d > 0 && <>{formatNumber(d)}দিন </>}
        {pad(h)}:{pad(m)}:{pad(sec)}
      </span>
    </p>
  );
}
