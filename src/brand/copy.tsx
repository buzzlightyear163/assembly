// Every text on the site. The shape and the limits are in src/lib/copy-types.ts.
// No number by hand: the Live components keep the text true when the curve, the fees or the SOL price change.

import { Link } from "react-router-dom";
import type { Copy } from "../lib/copy-types";
import { BundleTimes, GradSol, MaxMult, OpenSol, Run, StdOpen, StdRun, TotalFee } from "../components/Live";
import { PROOF_LAUNCH } from "../../shared/brand";

export const COPY: Copy = {
  nav: { explore: "The floor", launch: "Launch", rewards: "Receipts", docs: "Docs" },
  hero: {
    title: [
      "The trenches",
      <>
        got a <em>moat</em>.
      </>,
    ],
    lead: (
      <>
        <span className="hl">Too deep to bundle</span>, and every coin graduates at{" "}
        <b>
          <Run /> its open
        </b>
        . The curve is a rule written into LaunchLab itself, so no launch here can skip it.
      </>
    ),
    primary: "Launch a coin",
    secondary: "How it works",
    stat: { value: <BundleTimes f={0.25} />, label: "the cost to bundle the first 25%, against a standard LaunchLab launch" },
    legend: [
      { tone: "brand", label: "your coin" },
      { tone: "light", label: "holders" },
      { tone: "down", label: "bundlers" },
    ],
  },
  token: { label: "Our own coin · holders get airdrops" },
  strip: { label: "Launched behind the moat", empty: "No coins yet. The first one is yours." },
  ledger: {
    title: (
      <>
        Every launchpad says it fixed the trenches. <em>MOAT is built against all of it.</em>
      </>
    ),
    left: "The trenches",
    right: "Behind the moat",
    rows: [
      {
        bad: "Bundles still take the first block.",
        good: (
          <>
            The first 25% of supply costs about <BundleTimes f={0.25} /> a standard launch. Bundled wallets miss every airdrop.
          </>
        ),
        tag: "Too deep to bundle",
      },
      {
        bad: "Deep curves don't graduate.",
        good: (
          <>
            Every coin opens at <OpenSol /> and graduates at <GradSol />. A <Run /> climb, not <StdRun />.
          </>
        ),
        tag: "Built to graduate",
      },
      { bad: "Vamps get sold.", good: "One coin per ticker. A ticker still trading here can't be launched here again.", tag: "No copies" },
      { bad: "KOLs still farm.", good: "No callout rewards. Airdrops go to the biggest holders and the top creators.", tag: "No farming" },
      {
        bad: "Volume rewards pay the bots.",
        good: (
          <>
            Volume earns nothing. Holding earns, up to <MaxMult /> after seven days.
          </>
        ),
        tag: "Holders, not bots",
      },
      { bad: "Locks you have to trust.", good: "No lock and no escrow. Your streak is read from the chain, and a sell resets it.", tag: "Nothing to trust" },
      { bad: "Rules that live on a website.", good: "The curve is a LaunchLab rule on chain. The program rejects anything shallower.", tag: "Enforced on chain" },
    ],
  },
  bundle: {
    title: (
      <>
        What a bundle pays <em>here</em>.
      </>
    ),
    lead: "Same buy, same fee. Only the curve changes.",
  },
  streaks: {
    title: (
      <>
        Hold the wall. <em>Get paid.</em>
      </>
    ),
    lead: "Airdrops come from the treasury, never from volume. Your weight is your bag times your streak, read straight from the chain. No lock, no escrow. Sell any of it and the streak starts over.",
  },
  end: {
    title: (
      <>
        Launch behind the <em>moat</em>.
      </>
    ),
    lead: "Name, ticker, image. The curve is already set, and it is the same for everyone.",
    button: "Launch a coin",
  },

  launch: {
    title: (
      <>
        Launch it behind the <em>moat</em>.
      </>
    ),
    lead: (
      <>
        Name, ticker, image. The curve is already set: it opens deep from the first trade and graduates at <Run /> its open, the same for every coin here.
      </>
    ),
    curveNote: "Written into LaunchLab as a rule on MOAT's platform. A launch with a shallower curve is rejected by the program itself, from this site or any other.",
    done: "Live behind the moat.",
    tickerPlaceholder: "MOAT",
  },
  explore: {
    title: (
      <>
        Every coin here, <em>behind the moat</em>.
      </>
    ),
    lead: "Search every coin launched on MOAT. Each one carries the same deep curve, and what the scan found in its first block.",
  },
  rewards: {
    title: (
      <>
        Airdrops for the ones <em>who hold</em>.
      </>
    ),
    lead: "MOAT's treasury airdrops to each coin's biggest holders and to the top creators. Never to volume, never to callouts. Every airdrop is announced on X before it is sent, and every payout is listed below with its transaction.",
  },
  coin: {
    ours: "Behind the moat",
    tokenNote: (
      <>
        <b>MOAT's own token.</b> It trades on Raydium LaunchLab. Its holders get airdrops from the MOAT treasury, weighted by how long they hold.
      </>
    ),
    proofNote: (
      <>
        <b>Proof launch.</b> The first coin launched on MOAT's platform, kept live to show the curve and the scan working. It is not the $MOAT token.
      </>
    ),
    notOurs: "This coin is on LaunchLab but was not launched on the MOAT curve, so it has none of MOAT's protections and no airdrops.",
  },
  docs: {
    title: (
      <>
        How the <em>moat</em> works.
      </>
    ),
    lead: "Every rule on one page, with the numbers. The curve math runs in your browser from the same code the launch uses.",
    curve: {
      title: "Deep from the first trade. Still graduates.",
      body: (
        <>
          <p>
            Every coin on MOAT gets the same constant-product curve on Raydium LaunchLab. It opens at a market cap of <OpenSol /> (<OpenSol usd /> at today's SOL) and
            graduates at <GradSol />, <Run /> its open. A standard LaunchLab coin opens at <StdOpen /> and has to climb <StdRun /> to graduate.
          </p>
          <p>
            Opening deep is what makes the first block expensive. A bundle that wants a quarter of the supply has to pay for it at real prices, and it has little room
            left to dump into before graduation.
          </p>
        </>
      ),
    },
    faq: [
      {
        q: "Why open deep instead of almost zero?",
        a: "Because the cheap first block is where bundles make their money. Opening deep turns that block into a real price for everyone, bundlers included.",
      },
      {
        q: "Does a deep open mean less upside?",
        a: (
          <>
            On the curve, yes: it is a <Run /> climb. After graduation the coin trades freely on Raydium like any other. What you give up is the part of a launch that
            bundles usually take.
          </>
        ),
      },
      {
        q: "Why no lock for airdrops?",
        a: "A lock is a program you have to trust and a bag you can't move. The chain already records when a wallet last sold, so the streak needs neither.",
      },
      {
        q: "Can the team change the rule?",
        a: "The rule sits on MOAT's platform account and only the platform wallet can update it. Any change is a public transaction on that account, which you can watch on Solscan.",
      },
      {
        q: "Where does $MOAT trade, and what is the proof launch?",
        a: (
          <>
            $MOAT is MOAT's own token and trades on Raydium LaunchLab. Its holders get airdrops from the treasury, weighted by hold streak like every coin here. The first
            coin launched on MOAT's own platform, also ticker MOAT, is kept live as proof that the curve works: two snipers bought its first block and sold within
            seconds. {PROOF_LAUNCH && <Link to={`/c/${PROOF_LAUNCH}`}>See the proof launch →</Link>}
          </>
        ),
      },
    ],
  },
  og: {
    lead: (
      <>
        Too deep to bundle. Graduates at <Run />.
        <br />
        <b>Airdrops for holders, not bots.</b>
      </>
    ),
    chips: [
      <>
        <i>
          <OpenSol /> → <GradSol />
        </i>{" "}
        every coin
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
