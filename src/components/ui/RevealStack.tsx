"use client";

import { Children } from "react";
import { Reveal } from "./Reveal";

/** Wraps each child in a scroll-triggered fade-up, so long pages unfold as you scroll. */
export function RevealStack({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      {Children.map(children, (child, i) => (child ? <Reveal delay={i === 0 ? 0.05 : 0}>{child}</Reveal> : null))}
    </div>
  );
}
