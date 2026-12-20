import { useId } from "react";

// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// MOAT: an island inside a ring of deep water, seen from above.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--brand)" }} />
          <stop offset="1" style={{ stopColor: "var(--brand2)" }} />
        </linearGradient>
        <linearGradient id={`i${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent3)" }} />
          <stop offset="1" style={{ stopColor: "var(--accent)" }} />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="17" fill={`url(#w${id})`} />
      <path d="M11 22c4-3 8-3 12 0s8 3 12 0" style={{ stroke: "var(--accent2)", strokeOpacity: 0.55 }} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M29 47c4-3 8-3 12 0s8 3 12 0" style={{ stroke: "var(--accent2)", strokeOpacity: 0.35 }} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="20" y="20" width="24" height="24" rx="7" style={{ fill: "var(--bg)" }} opacity=".45" transform="translate(1.5 2.5)" />
      <rect x="20" y="20" width="24" height="24" rx="7" fill={`url(#i${id})`} />
    </svg>
  );
}
