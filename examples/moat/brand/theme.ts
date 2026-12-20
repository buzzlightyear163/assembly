// How this launchpad looks. Change the theme, the fonts, the background and the home page layout here.
// Previews: add ?theme=arctic&fonts=wide&hero=center&visual=curve&decor=none to any URL (scripts/preview_themes.py does this).

import { themes, type Decor, type Theme } from "../lib/themes";
import type { FontSet } from "../lib/fonts";

// ice (black and blue) · arctic (Leyora) · petrol (Halcyon) · indigo (Shade) · graphite (black and white) · paper (white, black and blue)
// Or a preset with a few colors changed: { ...themes.ice, accent: "#7aa8ff" }
export const THEME: Theme = themes.ice;

// geist (DEED) · grotesk (Leyora) · wide (Halcyon) · inter (NullSwap) · manrope (Shade) · serif (Corpus) · bricolage (MOAT only)
export const FONTS: FontSet = "bricolage";

// The page background pattern: none · grid · dots · rings · contours (MOAT). Keep it faint or none
export const DECOR: Decor = "contours";

export const LAYOUT: Layout = {
  // split: text left, visual right · center: big centered headline, visual wide below · board: headline and a live coin board
  hero: "split",
  // curve: the real bonding curve with live coins on it · moat: MOAT's 3D island · custom: src/brand/CustomVisual.tsx
  visual: "moat",
  // Home sections in order: strip · ledger · features · bundle (needs a custom curve) · streaks (needs airdrops) · end
  sections: ["strip", "ledger", "bundle", "streaks", "end"],
};

export type Layout = {
  hero: "split" | "center" | "board";
  visual: "curve" | "moat" | "custom";
  sections: ("strip" | "ledger" | "features" | "bundle" | "streaks" | "end")[];
};
