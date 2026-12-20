// The live ticker that runs along the top of every page: factory numbers and the latest funded parts.

import { useLocation } from "react-router-dom";
import { useShared } from "../lib/hooks";
import { ROBOTS, progress } from "../../shared/robots";
import { money, pad } from "./fmt";
import { ago, type Factory } from "./Stage";

// Every event across the floor, newest first: parts funded, with the station they belong to.
function events(f: Factory) {
  const out: { at: number; station: number; symbol: string; text: string }[] = [];
  for (const s of f.stations ?? []) {
    const r = ROBOTS[s.state.robot];
    for (const m of s.state.marks) {
      const p = r.parts.find((x) => x.n === m.n);
      out.push({ at: m.at, station: s.number, symbol: s.symbol, text: `${pad(m.n, 2)} ${p?.name ?? "Part"} funded` });
    }
  }
  return out.sort((a, b) => b.at - a.at);
}

export function Ticker({ f, nextText, className = "" }: { f: Factory; nextText: string; className?: string }) {
  const ev = events(f).slice(0, 6);
  const items = [
    ["Robots in progress", pad(f.robots, 3)],
    ["Parts funded", pad(f.partsFunded, 3)],
    ["SOL to parts", f.solToParts.toFixed(2)],
    ["Parts ordered", pad(f.ordered, 3)],
    ["Robot #001", nextText],
    ...ev.map((e) => [`Station ${pad(e.station, 3)} · $${e.symbol}`, `${e.text} · ${ago(e.at)}`]),
    ["Status", "Live on Raydium LaunchLab"],
  ];
  const row = items.map(([k, v], i) => (
    <span key={i} className="tick-i">
      {k}: <b>{v}</b>
    </span>
  ));
  return (
    <div className={`tick ${className}`} aria-label="Live ticker">
      <div className="tick-track">
        {row}
        <span aria-hidden="true" className="tick-dup">
          {row}
        </span>
      </div>
    </div>
  );
}

// Robot #001's next part, as one line.
export function flagshipLine(f: Factory) {
  const fl = f.flagship;
  if (!fl) return "reading the chain";
  const robot = ROBOTS[fl.robot];
  const own = f.stations?.find((s) => s.own);
  const calc = progress(robot, fl.potUsd);
  const funded = own?.state.funded ?? fl.funded ?? calc.funded;
  const next = robot.parts[funded];
  const toNext = own?.state.toNextUsd ?? fl.toNextUsd ?? calc.toNext;
  return next ? `next ${pad(next.n, 2)} ${next.name}, ${money(toNext)} to go` : "fully funded";
}

// The ticker on every page but the first screen (which has its own) and /setup.
export function PageTicker() {
  const { pathname } = useLocation();
  const { data } = useShared<Factory>("/api/factory", 15_000);
  if (pathname === "/" || pathname === "/setup" || !data) return null;
  return <Ticker f={data} nextText={flagshipLine(data)} className="ptick" />;
}
