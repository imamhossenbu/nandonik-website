/** Nandonik mark: shopping bag with an interlaced star (vector redraw of the owner's logo). */
export function LogoMark({ className, title = "Nandonik লোগো" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 112" className={className} role="img" aria-label={title} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {/* handle */}
      <path d="M33 36 V30 C33 18 41 10 50 10 C59 10 67 18 67 30 V36" strokeWidth="9" />
      {/* bag */}
      <rect x="9" y="36" width="82" height="68" rx="7" strokeWidth="9" />
      {/* top curls */}
      <path d="M47 46 C42 40 32 41 30 48 C28 55 35 59 40 55" strokeWidth="6" />
      <path d="M53 46 C58 40 68 41 70 48 C72 55 65 59 60 55" strokeWidth="6" />
      {/* star outline — the open centre reads as the star */}
      <path d="M50 43 L58.2 64.7 L81.4 65.8 L63.3 80.3 L69.4 102.7 L50 90 L30.6 102.7 L36.7 80.3 L18.6 65.8 L41.8 64.7 Z" strokeWidth="7" />
    </svg>
  );
}
