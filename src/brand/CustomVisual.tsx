// Optional: a hero scene of your own for the narrative (LAYOUT.visual = "custom" in theme.ts).
// Write one only when the narrative has a strong object, the way MOAT has an island in a moat. No decorative 3D without a story.
// Follow src/visuals/MoatScene.tsx:
//   colors with themeColor("--brand"), the logo with markImage(), pause when off screen or the tab is hidden,
//   respect prefers-reduced-motion, and dispose everything when the component unmounts.
//
// Until then this shows the live bonding curve.

import CurveVisual from "../visuals/CurveVisual";

export default function CustomVisual({ className }: { className?: string }) {
  return <CurveVisual className={className} />;
}
