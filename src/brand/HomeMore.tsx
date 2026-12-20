// Under the first screen: how a coin builds its robot, the three robots, and the stations closest to done.

import { Link } from "react-router-dom";
import { useShared } from "../lib/hooks";
import { ROBOTS, ROBOT_ORDER, bomTotal } from "../../shared/robots";
import { Exploded } from "./drawing/Exploded";
import { GEOMS } from "./drawing";
import { money } from "./fmt";
import { Steps } from "./Steps";
import { StationCard, type FactoryFull } from "./pages/Floor";

export default function HomeMore() {
  const { data } = useShared<FactoryFull>("/api/factory", 15_000);
  const close = (data?.stations ?? [])
    .filter((s) => s.state.funded < s.state.of)
    .sort((a, b) => b.state.share - a.state.share || a.state.toNextUsd - b.state.toNextUsd)
    .slice(0, 3);
  return (
    <>
      <section className="wrap hm-sec">
        <div className="hm-head">
          <span className="eyebrow">How it works</span>
          <h2 className="h-sec">From a trade to a part.</h2>
        </div>
        <Steps />
      </section>

      <section className="wrap hm-sec">
        <div className="hm-head">
          <span className="eyebrow">Three robots</span>
          <h2 className="h-sec">Real designs. Real parts lists.</h2>
          <p className="lead">Each robot is an open design with a public bill of materials. Every price on a station links to where it comes from.</p>
        </div>
        <div className="hm-robots">
          {ROBOT_ORDER.map((k) => {
            const r = ROBOTS[k];
            return (
              <Link key={k} to="/launch" className="hm-robot">
                <span className="rp-dw">
                  <Exploded robot={r} geom={GEOMS[k]} funded={r.parts.length} price={money} compact labels={false} intro={false} />
                </span>
                <span className="hm-r-name">{r.name}</span>
                <span className="hm-r-total">{money(bomTotal(r))}</span>
                <span className="rp-meta">
                  {r.parts.length} parts · {r.dof} DOF · {r.design}
                </span>
                <span className="rp-src">{r.by}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {close.length > 0 && (
        <section className="wrap hm-sec">
          <div className="hm-head row">
            <div>
              <span className="eyebrow">On the floor</span>
              <h2 className="h-sec">Closest to done.</h2>
            </div>
            <Link to="/live" className="btn-ink">
              Watch the floor →
            </Link>
          </div>
          <div className="st-grid">
            {close.map((s) => (
              <StationCard key={s.mint} s={s} />
            ))}
          </div>
        </section>
      )}

      <section className="wrap hm-sec hm-end">
        <h2 className="h-sec">Pick a robot. Start building.</h2>
        <Link to="/launch" className="btn-tape">
          Launch a robot <span aria-hidden="true">→</span>
        </Link>
      </section>
    </>
  );
}
