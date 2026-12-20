// From a trade to a part: the five steps, drawn as an instruction strip.

import { Fee, TotalFee } from "../components/Live";

export const STEPS = [
  { t: "Launch", d: "Pick an arm, a robot dog or a humanoid. Your coin opens a station on the floor." },
  { t: "Trade", d: <><Fee /> of every trade goes into the coin's own parts pot, read from its pool on chain.</> },
  { t: "Funded", d: "When the pot covers the next part's listed price, the part is Funded and that SOL is set aside." },
  { t: "Ordered", d: "The part is bought from the supplier on the list, and the receipt is posted on the station." },
  { t: "Graduated", d: "The liquidity is locked for good. Its LP fees keep filling the same pot." },
];

export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.t}>
          <span className="steps-n">{String(i + 1).padStart(2, "0")}</span>
          <b>{s.t}</b>
          <span>{s.d}</span>
        </li>
      ))}
    </ol>
  );
}

export function FeeLine() {
  return (
    <span className="mono">
      <TotalFee /> per trade
    </span>
  );
}
