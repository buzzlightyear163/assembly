// Step 01 on /launch: the three robots as small drawings, each with its real parts list and total, and the picked
// one in 3D: finished (its parts glide in one by one), as it starts (every part dashed, part 01 first), or pulled apart.

import { useState } from "react";
import { ROBOTS, ROBOT_ORDER, bomTotal, type RobotKind } from "../../shared/robots";
import { Robot3D } from "./three/Robot3D";
import { Exploded } from "./drawing/Exploded";
import { GEOMS } from "./drawing";
import { money } from "./fmt";

const VIEWS = [
  { id: "done", label: "Finished" },
  { id: "start", label: "Day one" },
  { id: "apart", label: "Exploded" },
] as const;

export function RobotPicker({ value, onChange }: { value: RobotKind; onChange: (k: RobotKind) => void }) {
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("done");
  const pick = ROBOTS[value];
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
      <div className="rp-3d">
        <Robot3D
          robot={value}
          parts={pick.parts}
          funded={view === "start" ? 0 : pick.parts.length}
          toNextUsd={pick.parts[0].usd}
          mode={view === "apart" ? "exploded" : view === "done" ? "assembled" : "build"}
          spin
          resetKey={0}
          reserveRight={0}
        />
        <span className="sta-drag mono">
          {pick.name} · {pick.design} · drag to turn
        </span>
        <div className="s3-tool rp-tool" role="toolbar" aria-label="View">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" className={view === v.id ? "on" : ""} onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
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
