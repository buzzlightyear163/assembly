// Frames filmed into 1600×900 images for X posts: /?__brand=post&n=<name>
//   bom     robot #001's whole parts list, priced
//   part01  the first part robot #001 needs (the real state today: nothing funded, part 01 next)
//   three   the three robots a coin can pick
//   labels  Funded and Ordered, and what each one means
//   flow    from a trade to a part
//   finished robot #001 as it will look with all 21 parts, in 3D
// Nothing here shows a status that isn't true: only part01 shows one, and it is the state robot #001 is in.
// part01 and finished use the 3D view, so film them with WebGL on (scripts/post_art.py does) and ?shot=1.

import { Mark } from "./Mark";
import { Exploded } from "./drawing/Exploded";
import { GEOMS } from "./drawing";
import { ROBOTS, ROBOT_ORDER, bomTotal } from "../../shared/robots";
import { money, pad } from "./fmt";
import { Robot3D } from "./three/Robot3D";

const q = new URLSearchParams(window.location.search);

export default function PostArt() {
  const n = q.get("n") || "bom";
  return (
    <div className="pa">
      {n === "bom" && <Bom />}
      {n === "part01" && <Part01 />}
      {n === "three" && <Three />}
      {n === "labels" && <Labels />}
      {n === "flow" && <Flow />}
      {n === "finished" && <Finished />}
      <Foot />
    </div>
  );
}

function Foot() {
  return (
    <div className="pa-foot">
      <span className="pa-wm">
        <Mark size={30} />
        ASSEMBLY
      </span>
      <span className="pa-url">assemblyfloor.xyz</span>
    </div>
  );
}

function Bom() {
  const h = ROBOTS.humanoid;
  return (
    <div className="pa-bom">
      <div className="pa-bom-l">
        <span className="pa-eye">Robot #001 · {h.design}</span>
        <h1>
          21 parts.
          <br />
          {money(bomTotal(h))}.
        </h1>
        <p>Every part $ASSEMBLY is building, priced from the design's own public parts list.</p>
        <div className="pa-bom-dw">
          <Exploded robot={h} geom={GEOMS.humanoid} funded={h.parts.length} price={money} intro={false} compact labels={false} />
        </div>
      </div>
      <table className="pa-table">
        <thead>
          <tr>
            <th>No.</th>
            <th>Part</th>
            <th>Supplier</th>
            <th className="r">Price</th>
          </tr>
        </thead>
        <tbody>
          {h.parts.map((p) => (
            <tr key={p.n}>
              <td className="mono">{pad(p.n, 2)}</td>
              <td>
                {p.name}
                {p.qty > 1 ? ` ×${p.qty}` : ""}
              </td>
              <td className="dim">{p.supplier}</td>
              <td className="mono r">{money(p.usd)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            <td>Total</td>
            <td className="dim">{h.parts.length} parts</td>
            <td className="mono r">{money(bomTotal(h))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function Part01() {
  const h = ROBOTS.humanoid;
  const p = h.parts[0];
  return (
    <div className="pa-split">
      <div className="pa-copy">
        <span className="pa-eye">Robot #001 · part {pad(p.n, 2)}</span>
        <h1>
          It starts with
          <br />a {money(p.usd)} frame.
        </h1>
        <p>
          Part 01 is the {p.name.toLowerCase()}. Every other part waits as a dashed outline. When robot #001's pot covers {money(p.usd)}, the frame turns Funded and
          goes into place.
        </p>
        <div className="pa-chips">
          <span className="art-tape">00/21 funded</span>
          <span>Next · {p.name}</span>
        </div>
      </div>
      <div className="pa-3d">
        <Robot3D robot="humanoid" parts={h.parts} funded={0} toNextUsd={p.usd} mode="build" spin={false} resetKey={0} reserveRight={0} interactive={false} />
      </div>
    </div>
  );
}

function Finished() {
  const h = ROBOTS.humanoid;
  return (
    <div className="pa-split pa-finished">
      <div className="pa-copy">
        <span className="pa-eye">Robot #001 · {h.design}</span>
        <h1>
          This is what
          <br />
          $ASSEMBLY
          <br />
          builds.
        </h1>
        <p>
          {h.parts.length} parts, {h.dof} degrees of freedom, {money(bomTotal(h))} on its public parts list. Shown here with every part in place: on its station each one
          stays a dashed outline until the pot pays for it.
        </p>
        <div className="pa-chips">
          <span>{h.parts.length} parts</span>
          <span>{money(bomTotal(h))}</span>
          <span>{h.license}</span>
        </div>
      </div>
      <div className="pa-3d">
        <Robot3D robot="humanoid" parts={h.parts} funded={h.parts.length} toNextUsd={0} mode="assembled" spin={false} resetKey={0} reserveRight={0} interactive={false} />
      </div>
    </div>
  );
}

function Three() {
  return (
    <div className="pa-three">
      <div className="pa-head">
        <span className="pa-eye">Three robots · real open designs</span>
        <h1>Pick a robot.</h1>
      </div>
      <div className="pa-cards">
        {ROBOT_ORDER.map((k) => {
          const r = ROBOTS[k];
          return (
            <div key={k} className="pa-card">
              <div className="pa-card-dw">
                <Exploded robot={r} geom={GEOMS[k]} funded={r.parts.length} price={money} intro={false} compact labels={false} />
              </div>
              <div className="pa-card-t">
                <b>{r.name}</b>
                <span className="pa-total">{money(bomTotal(r))}</span>
              </div>
              <span className="pa-meta">
                {r.parts.length} parts · {r.dof} DOF
              </span>
              <span className="pa-meta dim">
                {r.design} · {r.by}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Labels() {
  return (
    <div className="pa-labels">
      <div className="pa-head">
        <span className="pa-eye">Two labels on every station</span>
        <h1>Funded isn't ordered.</h1>
      </div>
      <div className="pa-two">
        <div className="pa-lab">
          <span className="pa-tag tape">Funded</span>
          <p>The pot covered the part's listed price. That SOL is set aside for the part and can't go to anything else.</p>
        </div>
        <div className="pa-lab">
          <span className="pa-tag ink">Ordered · receipt</span>
          <p>The part has really been bought. The supplier, the order number and the receipt go up on the station.</p>
        </div>
      </div>
      <p className="pa-note">A part never shows Ordered without its receipt.</p>
    </div>
  );
}

function Flow() {
  const steps = [
    ["01", "A trade", "Someone buys or sells a coin launched on ASSEMBLY."],
    ["02", "1% fee", "1% of the trade goes into that coin's own parts pot."],
    ["03", "Funded", "The pot covers the next part's listed price. That SOL is set aside."],
    ["04", "Ordered", "The part is bought. The receipt goes up on the station."],
  ];
  return (
    <div className="pa-flow">
      <div className="pa-head">
        <span className="pa-eye">How fees become parts</span>
        <h1>From a trade to a part.</h1>
      </div>
      <ol className="pa-steps">
        {steps.map(([n, t, d], i) => (
          <li key={n} className={i === 2 ? "tape" : i === 3 ? "ink" : ""}>
            <span className="mono pa-n">{n}</span>
            <b>{t}</b>
            <p>{d}</p>
          </li>
        ))}
      </ol>
      <p className="pa-note">After graduation the liquidity is locked with Burn & Earn, and its LP fees keep filling the same pot.</p>
    </div>
  );
}
