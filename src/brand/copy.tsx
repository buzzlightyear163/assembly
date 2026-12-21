// Every text on the site. The shape and the limits are in src/lib/copy-types.ts.
// No number by hand: the Live components keep the text true when the curve, the fees or the SOL price change.

import type { Copy } from "../lib/copy-types";
import { Fee, GradSol, OpenSol, TotalFee } from "../components/Live";

export const COPY: Copy = {
  nav: { explore: "The floor", launch: "Launch", rewards: "Receipts", docs: "Docs" },
  hero: {
    title: ["Every coin", "builds a robot."],
    lead: "Launch a coin and pick a robot. Its trading fees fill a parts pot, and every part the pot can pay for is fitted on the drawing.",
    primary: "Launch a robot",
    secondary: "Watch the floor",
    curveStrip: false,
  },
  token: { label: "Our own coin · builds robot #001" },
  strip: { label: "On the floor", empty: "No stations yet. The first robot is yours." },
  end: {
    title: (
      <>
        Pick a robot. <em>Start building.</em>
      </>
    ),
    lead: "An arm, a robot dog or a humanoid. Name, ticker, image, and your coin opens its own station on the floor.",
    button: "Launch a robot",
  },

  launch: {
    title: (
      <>
        Launch a <em>robot</em>.
      </>
    ),
    lead: (
      <>
        Pick the robot your coin builds, then name it. <Fee /> of every trade goes into its parts pot, and each part is Funded the moment the pot covers its listed
        price.
      </>
    ),
    curveNote: "LaunchLab's standard curve, the same for every station. After graduation the liquidity is locked for good, and its LP fees keep filling the pot.",
    done: "Your station is on the floor.",
    tickerPlaceholder: "BOLT",
    feeLabel: "parts pot",
    lpLabel: "locked with Burn & Earn, LP fees to the parts pot",
    pills: ["Real parts list", "Receipts for every order"],
    cta: "Launch and start building",
  },
  explore: {
    title: (
      <>
        The <em>floor</em>.
      </>
    ),
    lead: "Every coin launched here is a station building one robot. Here is how far each one has got, and what it needs next.",
  },
  rewards: {
    title: (
      <>
        Every order, <em>with its receipt</em>.
      </>
    ),
    lead: "A part shows Ordered only once it has really been bought. Each order is listed here with the supplier, the order number and the receipt.",
  },
  coin: {
    ours: "Station on ASSEMBLY",
    tokenNote: (
      <>
        <b>ASSEMBLY's own coin.</b> It builds robot #001, the humanoid, part by part. Its fees are moved into the pot by hand, and every move is on the receipts page
        with its transaction.
      </>
    ),
    proofNote: (
      <>
        <b>The first launch.</b> The first coin launched on ASSEMBLY's own platform.
      </>
    ),
    notOurs: "This coin is on LaunchLab but was not launched on ASSEMBLY, so it isn't building a robot here.",
  },
  docs: {
    title: (
      <>
        How fees become <em>parts</em>.
      </>
    ),
    lead: "Every rule on one page. Prices come from each design's public parts list, and every number on the site is read from the chain or from that list.",
    faq: [
      {
        q: "Where do the prices come from?",
        a: "From each design's own public bill of materials: SO-101 for the arm, Pupper v3 for the dog and Berkeley Humanoid Lite for the humanoid. Every part on a station links to the page its price comes from.",
      },
      {
        q: "What does Funded mean, and what does Ordered mean?",
        a: "Funded: the pot covered the part's listed price at the SOL price of that moment, and that SOL is set aside for the part. Ordered: the part has really been bought, and the receipt is on the station and on the receipts page. A part is never shown as Ordered without one.",
      },
      {
        q: "What happens after a coin graduates?",
        a: (
          <>
            The liquidity is locked with Raydium's Burn & Earn, so nobody can pull it. The lock keeps earning LP fees, and those fees are harvested into the same coin's pot,
            each harvest with its transaction.
          </>
        ),
      },
      {
        q: "Who builds the robot?",
        a: "The ASSEMBLY team buys each Funded part from the supplier on the list and posts the order here and on X, with its receipt. Robot #001, the humanoid, is funded by ASSEMBLY's own coin.",
      },
      {
        q: "Can the pot be spent on anything else?",
        a: "No. A coin's pot only buys the next part on its own robot's list. Every order is public, with the receipt, and every pot can be checked against its pool on chain.",
      },
    ],
  },
  og: {
    lead: "An arm, a robot dog or a humanoid, each with a real parts list. Trading fees fund it part by part.",
    chips: [
      <>
        <i>
          <OpenSol /> → <GradSol />
        </i>{" "}
        LaunchLab curve
      </>,
      <>
        <i>
          <TotalFee />
        </i>{" "}
        per trade
      </>,
    ],
  },
};
