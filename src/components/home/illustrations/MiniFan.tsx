import { useSvgId } from "./useSvgId";

interface Props {
  className?: string;
  body?: [string, string];
  label?: string;
  /** Spin the blades (CSS animation). */
  spinning?: boolean;
}

/** Rechargeable handheld mini fan with grille, digital display and stand. */
export function MiniFan({ className, body = ["#d7f1e7", "#9fd8c8"], label = "রিচার্জেবল মিনি ফ্যান", spinning = true }: Props) {
  const id = useSvgId("fan");
  const radial = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  return (
    <svg viewBox="0 0 160 270" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id("body")} x1="0" x2="1">
          <stop offset="0" stopColor={body[1]} />
          <stop offset="0.45" stopColor={body[0]} />
          <stop offset="1" stopColor={body[1]} />
        </linearGradient>
        <radialGradient id={id("head")}>
          <stop offset="0.6" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e7f3ef" />
        </radialGradient>
        <linearGradient id={id("base")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe9ea" />
        </linearGradient>
      </defs>

      <ellipse cx="80" cy="262" rx="56" ry="6" fill="#1e3a5f" opacity="0.14" />
      {/* base */}
      <path d="M34 246 Q34 232 80 230 Q126 232 126 246 Q126 258 80 258 Q34 258 34 246 Z" fill={`url(#${id("base")})`} stroke="#d5e2e4" />
      {/* handle */}
      <rect x="56" y="128" width="48" height="112" rx="22" fill={`url(#${id("body")})`} />
      <rect x="56" y="128" width="48" height="50" rx="22" fill="#ffffff" opacity="0.85" />
      <rect x="64" y="150" width="32" height="20" rx="5" fill="#1b2a3f" />
      <text x="80" y="165" textAnchor="middle" fontSize="13" fill="#7ee0ff" fontFamily="monospace" fontWeight="bold">88</text>
      <g fill="none" stroke="#5d9c8f" strokeWidth="1.8">
        <circle cx="80" cy="190" r="6" />
        <circle cx="80" cy="208" r="5" />
        <circle cx="80" cy="224" r="5" />
      </g>
      <path d="M77 190 v-4 M75 208 h10 M75 224 h10 M80 219 v10" stroke="#5d9c8f" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="60" y="136" width="5" height="96" rx="2.5" fill="#fff" opacity="0.5" />

      {/* head */}
      <circle cx="80" cy="72" r="66" fill="#ffffff" stroke="#e2ecea" strokeWidth="2" />
      <circle cx="80" cy="72" r="58" fill={`url(#${id("head")})`} />
      {/* blades */}
      <g
        style={spinning ? { transformOrigin: "80px 72px", animation: "fan-spin 0.45s linear infinite" } : undefined}
      >
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M80 72 C70 52 74 26 90 20 C102 34 96 56 80 72 Z"
            fill={body[1]}
            opacity="0.9"
            transform={`rotate(${deg} 80 72)`}
          />
        ))}
      </g>
      {/* grille */}
      <g stroke={body[1]} strokeWidth="1.3" fill="none" opacity="0.85">
        <circle cx="80" cy="72" r="56" />
        <circle cx="80" cy="72" r="44" />
        <circle cx="80" cy="72" r="32" />
        {radial.map((deg) => (
          <path key={deg} d="M80 50 V16" transform={`rotate(${deg} 80 72)`} />
        ))}
      </g>
      <circle cx="80" cy="72" r="14" fill="#ffffff" stroke={body[1]} strokeWidth="2" />
      <circle cx="80" cy="72" r="6" fill={body[1]} />
      <path d="M40 40 A50 50 0 0 1 70 22" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" fill="none" />
    </svg>
  );
}
