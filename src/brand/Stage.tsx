// ASSEMBLY's first screen: the factory board, robot #001 as a big exploded drawing,
// the headline bottom left and the title block bottom right, like a sheet from an assembly manual.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useShared } from "../lib/hooks";
import { useSite } from "../lib/site";
import { BRAND } from "../../shared/brand";
import { ROBOTS, bomTotal, progress, type RobotKind } from "../../shared/robots";
import { Exploded } from "./drawing/Exploded";
import "./assembly.css";
import HomeMore from "./HomeMore";
import { GEOMS } from "./drawing";
import { money, pad } from "./fmt";

export type Factory = {
  robots: number; // robots in progress (coins on this pad that aren't fully funded)
  partsFunded: number; // parts funded across every station
  solToParts: number; // SOL that has gone into part pots
  ordered: number; // parts ordered, with receipts
  updated: number; // ms timestamp of the chain read
  treasury?: string; // the wallet the pots live in
  flagship: { mint?: string; robot: RobotKind; number: number; potUsd: number; potSol: number; ordered: number[]; funded?: number; toNextUsd?: number };
};

const EMPTY: Factory = { robots: 0, partsFunded: 0, solToParts: 0, ordered: 0, updated: 0, flagship: { robot: "humanoid", number: 1, potUsd: 0, potSol: 0, ordered: [] } };

export function useNarrow() {
  const q = "(max-width: 860px)";
  const [n, setN] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setN(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return n;
}

function ago(ms: number) {
  if (!ms) return "reading the chain";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  return s < 60 ? `${s}s ago` : `${Math.round(s / 60)}m ago`;
}

export function FactoryBoard({ f }: { f: Factory }) {
  const src = f.treasury ? `https://solscan.io/account/${f.treasury}` : undefined;
  const cells = [
    { k: "Robots in progress", v: pad(f.robots, 3), s: "one per coin launched here" },
    { k: "Parts funded", v: pad(f.partsFunded, 3), s: "pot covered the part's listed price" },
    { k: "SOL to parts", v: f.solToParts.toFixed(2), s: "fees paid into part pots" },
    { k: "Parts ordered", v: pad(f.ordered, 3), s: "only with a receipt" },
  ];
  return (
    <div className="fboard" aria-label="Factory board">
      {cells.map((c) => (
        <div key={c.k} className="fb-cell">
          <span className="fb-k">{c.k}</span>
          <span className="fb-v">{c.v}</span>
          <span className="fb-s">{c.s}</span>
        </div>
      ))}
      <div className="fb-cell fb-src">
        <span className="fb-k">
          <i className="fb-dot" /> Live
        </span>
        <span className="fb-s">Read from Solana · {ago(f.updated)}</span>
        {src ? (
          <a className="fb-s fb-link" href={src} target="_blank" rel="noreferrer">
            Treasury on Solscan ↗
          </a>
        ) : (
          <span className="fb-s">Raydium LaunchLab</span>
        )}
      </div>
    </div>
  );
}

export default function Stage() {
  const { data } = useShared<Factory>("/api/factory", 15_000);
  const { solUsd } = useSite();
  const f = data ?? EMPTY;
  const narrow = useNarrow();
  const fl = f.flagship ?? EMPTY.flagship;
  const robot = ROBOTS[fl.robot];
  const calc = progress(robot, fl.potUsd);
  const funded = fl.funded ?? calc.funded;
  const pr = { ...calc, funded, next: robot.parts[funded], toNext: fl.toNextUsd ?? calc.toNext };
  const total = bomTotal(robot);
  const toNext = pr.next ? money(pr.toNext) : undefined;
  const station = fl.mint ? `/c/${fl.mint}` : "/live";

  return (
    <>
    <section className="stage">
      <FactoryBoard f={f} />
      <div className="sheet">
        <span className="zone zone-t" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((z) => (
            <i key={z}>{z}</i>
          ))}
        </span>
        <span className="zone zone-l" aria-hidden="true">
          {["A", "B", "C", "D", "E"].map((z) => (
            <i key={z}>{z}</i>
          ))}
        </span>
        <div className="sheet-dw">
          <Exploded robot={robot} geom={GEOMS[fl.robot]} funded={pr.funded} ordered={fl.ordered} toNext={toNext} price={money} compact={narrow} />
        </div>

        <div className="stage-copy">
          <span className="st-eyebrow">A launchpad on Raydium LaunchLab</span>
          <h1 className="h-stage">
            Every coin
            <br />
            builds a robot.
          </h1>
          <p className="stage-lead">Launch a coin and pick a robot. Its trading fees fill a parts pot, and every part the pot can pay for is fitted on the drawing.</p>
          <div className="stage-cta">
            <Link to="/launch" className="btn-tape">
              Launch a robot <span aria-hidden="true">→</span>
            </Link>
            <Link to="/live" className="btn-ink">
              Watch the floor
            </Link>
          </div>
        </div>

        <Link to={station} className="tblock" aria-label={`Robot #${pad(fl.number, 3)} station`}>
          <div className="tb-row tb-head">
            <span>
              Robot #{pad(fl.number, 3)} · {robot.name}
            </span>
            <span className="tb-tape">
              {pad(pr.funded, 2)}/{pad(pr.of, 2)} funded
            </span>
          </div>
          <div className="tb-row">
            <span className="tb-k">Built by</span>
            <span>${BRAND.ticker}</span>
          </div>
          <div className="tb-row">
            <span className="tb-k">Design</span>
            <span>
              {robot.design} · {robot.by}
            </span>
          </div>
          <div className="tb-row">
            <span className="tb-k">Parts list</span>
            <span>
              {money(total)} · {robot.parts.length} parts · {robot.dof} DOF
            </span>
          </div>
          <div className="tb-row">
            <span className="tb-k">Pot</span>
            <span>
              {fl.potSol.toFixed(2)} SOL{solUsd ? ` · ${money(fl.potUsd)}` : ""}
            </span>
          </div>
          <div className="tb-row">
            <span className="tb-k">Next part</span>
            <span>{pr.next ? `${pad(pr.next.n, 2)} ${pr.next.name} · ${money(pr.toNext)} to go` : "Fully funded"}</span>
          </div>
          <div className="tb-row tb-foot">
            <span>DWG ASM-{pad(fl.number, 3)}</span>
            <span>Sheet 1/1</span>
            <span>Scale 1:6</span>
            <span>Rev A</span>
          </div>
        </Link>
      </div>
    </section>
    <HomeMore />
    </>
  );
}
