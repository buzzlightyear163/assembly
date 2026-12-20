// Step 01 on /launch: the three robots as small drawings, each with its real parts list and total.

import { ROBOTS, ROBOT_ORDER, bomTotal, type RobotKind } from "../../shared/robots";
import { Exploded } from "./drawing/Exploded";
import { GEOMS } from "./drawing";
import { money } from "./fmt";

export function RobotPicker({ value, onChange }: { value: RobotKind; onChange: (k: RobotKind) => void }) {
  return (
    <section className="panel rp">
      <div className="panel-h">
        <h3>
          <span className="mono step">01</span> Pick a robot
        </h3>
        <span className="panel-aside">picked once, for good</span>
      </div>
      <div className="rp-grid" role="radiogroup" aria-label="Robot">
        {ROBOT_ORDER.map((k) => {
          const r = ROBOTS[k];
          const on = value === k;
          return (
            <button key={k} type="button" role="radio" aria-checked={on} className={`rp-card${on ? " on" : ""}`} onClick={() => onChange(k)}>
              <span className="rp-top">
                <span className="rp-name">{r.name}</span>
                {on && <span className="rp-tape">Selected</span>}
              </span>
              <span className="rp-dw">
                <Exploded robot={r} geom={GEOMS[k]} funded={on ? r.parts.length : 0} price={money} compact labels={false} />
              </span>
              <span className="rp-total">{money(bomTotal(r))}</span>
              <span className="rp-meta">
                {r.parts.length} parts · {r.dof} DOF
              </span>
              <span className="rp-src">
                {r.design} · {r.by}
              </span>
            </button>
          );
        })}
      </div>
      <p className="hint rp-hint">
        Prices are the design's own public parts list.{" "}
        <a href={ROBOTS[value].bomUrl} target="_blank" rel="noreferrer">
          See the {ROBOTS[value].design} parts list ↗
        </a>
      </p>
    </section>
  );
}
