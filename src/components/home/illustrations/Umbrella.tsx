import { useSvgId } from "./useSvgId";

interface Props {
  className?: string;
  canopy?: [string, string];
  lining?: string;
  label?: string;
}

/** Open folding umbrella, navy canopy with teal lining, J handle with wrist strap. */
export function Umbrella({ className, canopy = ["#2c4f86", "#1a2f57"], lining = "#2f8f8a", label = "ছাতা" }: Props) {
  const id = useSvgId("umb");
  return (
    <svg viewBox="0 0 260 300" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id("canopy")} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={canopy[0]} />
          <stop offset="1" stopColor={canopy[1]} />
        </linearGradient>
        <linearGradient id={id("lining")} x1="0" x2="1">
          <stop offset="0" stopColor={lining} />
          <stop offset="1" stopColor="#1f6f74" />
        </linearGradient>
        <linearGradient id={id("handle")} x1="0" x2="1">
          <stop offset="0" stopColor="#1f5f6b" />
          <stop offset="0.5" stopColor="#3aa3a0" />
          <stop offset="1" stopColor="#1d4f5c" />
        </linearGradient>
      </defs>

      {/* shaft */}
      <path d="M130 30 V246" stroke="#1d2b3a" strokeWidth="4" strokeLinecap="round" />
      {/* lining visible under the scallops */}
      <path d="M16 124 Q46 112 74 128 Q102 112 130 130 Q158 112 186 128 Q214 112 244 124 Q214 140 186 140 Q158 150 130 144 Q102 150 74 140 Q46 140 16 124 Z" fill={`url(#${id("lining")})`} />
      {/* ribs under canopy */}
      <g stroke="#1d2b3a" strokeWidth="1.4" opacity="0.7">
        <path d="M130 150 L74 136 M130 150 L186 136 M130 150 L40 128 M130 150 L220 128" />
      </g>
      {/* canopy */}
      <path d="M16 124 Q40 30 130 22 Q220 30 244 124 Q214 108 186 128 Q158 108 130 130 Q102 108 74 128 Q46 108 16 124 Z" fill={`url(#${id("canopy")})`} />
      {/* panels */}
      <path d="M130 22 Q96 60 74 128 Q46 108 16 124 Q40 30 130 22 Z" fill="#ffffff" opacity="0.06" />
      <path d="M130 22 Q164 60 186 128 Q158 108 130 130 Q130 70 130 22 Z" fill="#ffffff" opacity="0.1" />
      <path d="M130 22 Q96 60 74 128 M130 22 V130 M130 22 Q164 60 186 128" stroke="#0f1d38" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
      {/* sheen */}
      <path d="M58 72 Q86 38 124 30" stroke="#fff" strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" fill="none" />
      {/* tip + rib ends */}
      <path d="M130 22 V8" stroke="#1d2b3a" strokeWidth="4" strokeLinecap="round" />
      <g fill="#1d2b3a">
        <circle cx="16" cy="124" r="3" /><circle cx="74" cy="128" r="3" /><circle cx="130" cy="130" r="3" /><circle cx="186" cy="128" r="3" /><circle cx="244" cy="124" r="3" />
      </g>
      {/* strap */}
      <path d="M116 112 C108 150 112 178 122 190" stroke="#1d3d5c" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* handle */}
      <path d="M130 238 V270 Q130 290 112 290 Q98 290 96 276" stroke={`url(#${id("handle")})`} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M135 246 V266" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="96" cy="276" r="5" fill="#1d4f5c" />
      <path d="M86 284 C70 296 60 292 64 280" stroke="#1d2b3a" strokeWidth="2.5" fill="none" />
    </svg>
  );
}
