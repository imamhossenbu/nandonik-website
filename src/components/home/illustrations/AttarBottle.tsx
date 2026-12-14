import { useSvgId } from "./useSvgId";

interface Props {
  className?: string;
  /** Liquid colour (top → bottom). */
  liquid?: [string, string];
  label?: string;
}

/** Octagonal attar bottle with gold collar, faceted crystal stopper and gold filigree. */
export function AttarBottle({ className, liquid = ["#f3b54a", "#b8651a"], label = "আতরের বোতল" }: Props) {
  const id = useSvgId("attar");
  return (
    <svg viewBox="0 0 120 230" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id("gold")} x1="0" x2="1">
          <stop offset="0" stopColor="#9c7424" />
          <stop offset="0.35" stopColor="#f6dc8a" />
          <stop offset="0.6" stopColor="#d4a940" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
        <linearGradient id={id("crystal")} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset="0.5" stopColor="#f2c768" />
          <stop offset="1" stopColor="#b9862a" />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={id("liquid")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={liquid[0]} />
          <stop offset="1" stopColor={liquid[1]} />
        </linearGradient>
        <clipPath id={id("body")}>
          <path d="M28 104 H92 L106 122 V200 L92 218 H28 L14 200 V122 Z" />
        </clipPath>
      </defs>

      {/* shadow */}
      <ellipse cx="60" cy="222" rx="46" ry="6" fill="#1e3a5f" opacity="0.15" />

      {/* crystal stopper */}
      <path d="M60 4 C70 16 80 30 80 44 C80 56 71 62 60 62 C49 62 40 56 40 44 C40 30 50 16 60 4 Z" fill={`url(#${id("crystal")})`} stroke="#c99a3a" strokeWidth="1" />
      <path d="M60 4 L60 62 M40 44 L80 44 M48 22 L72 22 M44 44 L60 22 L76 44 L60 62 Z" stroke="#fff8e1" strokeOpacity="0.7" strokeWidth="1" fill="none" />
      <path d="M52 18 C50 28 48 36 49 44" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" fill="none" />

      {/* gold collar */}
      <rect x="44" y="60" width="32" height="10" rx="3" fill={`url(#${id("gold")})`} />
      <path d="M40 72 H80 L84 96 H36 Z" fill={`url(#${id("gold")})`} />
      <rect x="36" y="94" width="48" height="10" rx="2" fill={`url(#${id("gold")})`} />
      <path d="M42 80 H78 M40 88 H80" stroke="#7a5714" strokeOpacity="0.5" />

      {/* body glass + liquid */}
      <g clipPath={`url(#${id("body")})`}>
        <rect x="10" y="100" width="100" height="125" fill="#fdf4dd" opacity="0.3" />
        <path d="M10 128 Q60 122 110 128 V225 H10 Z" fill={`url(#${id("liquid")})`} />
        <path d="M10 128 Q60 122 110 128" stroke="#fff3c4" strokeWidth="2" opacity="0.8" fill="none" />
        {/* filigree */}
        <g stroke="#e6c262" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.95">
          <path d="M30 206 C30 180 34 160 30 136" />
          <path d="M30 186 C24 182 22 176 24 170 M30 170 C36 166 38 160 36 154 M30 154 C24 150 23 145 25 140 M30 196 C36 192 38 188 37 182" />
          <path d="M90 206 C90 180 86 160 90 136" />
          <path d="M90 186 C96 182 98 176 96 170 M90 170 C84 166 82 160 84 154 M90 154 C96 150 97 145 95 140 M90 196 C84 192 82 188 83 182" />
          <path d="M60 140 L66 150 L60 160 L54 150 Z" fill="#e6c262" fillOpacity="0.35" />
        </g>
        <rect x="10" y="100" width="100" height="125" fill={`url(#${id("glass")})`} />
        <rect x="22" y="110" width="7" height="100" rx="3.5" fill="#fff" opacity="0.55" />
        <rect x="96" y="120" width="3" height="80" rx="1.5" fill="#fff" opacity="0.4" />
      </g>
      <path d="M28 104 H92 L106 122 V200 L92 218 H28 L14 200 V122 Z" fill="none" stroke="#c99a3a" strokeOpacity="0.6" strokeWidth="1.5" />
      <path d="M14 122 H106 M14 200 H106" stroke="#fff" strokeOpacity="0.5" />
    </svg>
  );
}

/** Small gift box like the banner's "PREMIUM ATTAR" box. */
export function AttarBox({ className }: { className?: string }) {
  const id = useSvgId("box");
  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden>
      <defs>
        <linearGradient id={id("side")} x1="0" x2="1">
          <stop offset="0" stopColor="#efe2c6" />
          <stop offset="1" stopColor="#fbf3e2" />
        </linearGradient>
      </defs>
      <path d="M8 22 L58 10 L92 20 L42 34 Z" fill="#fff8ea" />
      <path d="M8 22 L42 34 V104 L8 92 Z" fill="#e8d7b5" />
      <path d="M42 34 L92 20 V92 L42 104 Z" fill={`url(#${id("side")})`} />
      <path d="M42 56 L92 44 V64 L42 76 Z" fill="#5b3a26" />
      <circle cx="67" cy="60" r="15" fill="#5b3a26" stroke="#d4a940" strokeWidth="1.5" />
      <text x="67" y="58" textAnchor="middle" fontSize="5.5" fill="#f3d98c" fontFamily="serif">PREMIUM</text>
      <text x="67" y="66" textAnchor="middle" fontSize="7" fill="#f3d98c" fontFamily="serif">ATTAR</text>
    </svg>
  );
}
