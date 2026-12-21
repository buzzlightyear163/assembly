// Who this launchpad is, what a launch pays, which curve it uses and what is switched on.
// Shared by the site and the API. Change a value here and every page, the launch, /setup and /api/selftest follow.
// This is the one file that decides the economics. Everything that looks different per project lives in src/brand/.

export const BRAND = {
  name: "ASSEMBLY", // wordmark and the platform name written on chain, ideally 3–8 characters
  ticker: "ASSEMBLY", // the project's own coin, without $
  tagline: "Every coin builds a robot.", // browser title and og card
  description:
    "A launchpad on Raydium LaunchLab where every coin builds its own robot. Pick an arm, a robot dog or a humanoid with a real parts list, and the coin's fees fund it part by part.",
  domain: "assemblyfloor.xyz", // without https://. SITE_URL in Vercel overrides it
  x: "UseAssemblyHq", // X handle without @. X_URL in Vercel overrides the link
  ca: "5ZVCsEbD8Yfy4zBCmjmEoBxf8o5HhnDaTp9hs3Bkxg5P", // the project's own coin. TOKEN_CA in Vercel overrides it. Shown only once it exists on chain
};

// The first coin launched through this platform, kept on the site as proof the launch flow works.
// Leave it "" until the project's first coin has gone through /launch. It is never the project's own coin.
export const PROOF_LAUNCH = "";

// What every trade on the curve pays, on top of LaunchLab's own 0.25%.
export const ECON = {
  platformFee: 0.01, // ASSEMBLY: all of it goes to the coin's own parts pot. To the treasury (the platform wallet). 0 to 0.05
  creatorFee: 0, // to the coin's creator, every trade. 0 to 0.05
  lp: { burn: 0, platform: 1, creator: 0 }, // ASSEMBLY: locked with Burn & Earn; the platform's Fee Key harvests LP fees into each coin's own pot. // who gets the LP after graduation. Shares, sum 1. Burned LP is the safest story
};

// The curve every coin launches on.
//   { mode: "standard" }                                      LaunchLab's own curve: opens ≈28 SOL, graduates ≈411 SOL after 85 SOL
//   { mode: "custom", openMcSol: 200, run: 2, enforce: true } opens at openMcSol, graduates at run × the open
// enforce: true writes the curve into LaunchLab as a platform rule, so the program itself rejects any other curve on this platform.
export const CURVE: CurveConfig = { mode: "standard" };

// What is switched on. Each one turns its pages, API checks, launch pills and docs sections on or off.
export const FEATURES = {
  oneTicker: true, // a ticker still trading here can't be launched here again
  scan: false, // the first buyers of every coin are traced to their funders (bundle scan)
  airdrops: false, // the treasury airdrops to holders weighted by hold streak, with an airdrop board per coin
  creatorBoard: false, // top creators ranked on the rewards page, in line for creator airdrops
  maxDevBuyShare: 0.1, // the dev buy can take at most this share of supply
  devBuyChips: [0, 0.5, 1, 2, 5, 10], // quick picks on /launch, in SOL
};

// Hold streak multipliers for airdrops (used when FEATURES.airdrops is on). No lock: the chain knows how long a wallet has held.
export const STREAK_TIERS = [
  { hours: 0, mult: 1, label: "Under 12h" },
  { hours: 12, mult: 1.25, label: "12 hours" },
  { hours: 24, mult: 1.5, label: "1 day" },
  { hours: 72, mult: 2, label: "3 days" },
  { hours: 168, mult: 3, label: "7 days" },
];

export type CurveConfig = { mode: "standard"; enforce?: boolean } | { mode: "custom"; openMcSol: number; run: number; enforce: boolean };
