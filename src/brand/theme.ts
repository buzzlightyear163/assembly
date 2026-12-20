// How this launchpad looks. Change the theme, the fonts, the background and the home page layout here.
// Previews: add ?theme=arctic&fonts=wide&hero=center&visual=curve&decor=none to any URL (scripts/preview_themes.py does this).

import { themes, type Decor, type Theme } from "../lib/themes";
import type { FontSet } from "../lib/fonts";

// ASSEMBLY: drafting paper, black ink, warning-yellow tape.
export const THEME: Theme = themes.drafting;

// Archivo heavy and a little wide for headlines, IBM Plex Mono for part numbers, prices and specs.
export const FONTS: FontSet = "drafting";

// A faint drafting grid.
export const DECOR: Decor = "drafting";

export const LAYOUT: Layout = {
  // stage: the brand draws its own first screen (src/brand/Stage.tsx) · split · center · board
  hero: "stage",
  // curve · moat · custom (used by split and center)
  visual: "custom",
  // Home sections in order: strip · ledger · features · bundle (needs a custom curve) · streaks (needs airdrops) · end
  sections: ["strip", "ledger", "end"],
};

export type Layout = {
  hero: "split" | "center" | "board" | "stage";
  visual: "curve" | "moat" | "custom";
  sections: ("strip" | "ledger" | "features" | "bundle" | "streaks" | "end")[];
};
