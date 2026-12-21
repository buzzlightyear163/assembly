// Frames filmed into 1600×900 images for X posts: /?__brand=post&n=<name>
//   bom     robot #001's whole parts list, priced
//   part01  the first part robot #001 needs (the real state today: nothing funded, part 01 next)
//   three   the three robots a coin can pick
//   labels  Funded and Ordered, and what each one means
//   flow    from a trade to a part
//   finished robot #001 as it will look with all 21 parts, in 3D
//   costs    where robot #001's $4,312 goes
//   plan     robot #001's build in three stages, and where it is now (part 01)
//   apart    robot #001 pulled apart in 3D, every part in place of the finished drawing
//   funded01 part 01 funded: the real state after the first pot move (01/21, part 02 next, $12 to go)
//   funded   any "part N is funded" update: &k=<parts funded>&togo=<USD to the next part>&sol=<SOL set aside for part k>
//   update   the floor is open: what is live now, and where robot #001 stands (00/21, part 01 next)
// Nothing here shows a status that isn't true: only part01 shows one, and it is the state robot #001 is in.
// part01, finished and apart use the 3D view, so film them with WebGL on (scripts/post_art.py does) and ?shot=1.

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
      {n === "costs" && <Costs />}
      {n === "plan" && <Plan />}
      {n === "apart" && <Apart />}
      {n === "update" && <Update />}
      {n === "funded01" && <Funded01 />}
      {n === "funded" && <FundedN />}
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

const H = ROBOTS.humanoid;
const sum = (ns: number[]) => H.parts.filter((p) => ns.includes(p.n)).reduce((a, p) => a + p.usd, 0);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function Costs() {
  const total = bomTotal(H);
  const act = sum(range(6, 16));
  const rest = H.parts.filter((p) => p.n < 6 || p.n > 16).sort((a, b) => b.usd - a.usd);
  const pct = (v: number) => `${Math.round((v / total) * 100)}%`;
  return (
    <div className="pa-costs">
      <div className="pa-head">
        <span className="pa-eye">Robot #001 · {H.design}</span>
        <h1>Where the {money(total)} goes.</h1>
      </div>
      <div className="pa-bar">
        <span className="pa-bar-act" style={{ width: `${(act / total) * 100}%` }}>
          <b>11 actuator pairs</b>
          <i>
            {money(act)} · {pct(act)}
          </i>
        </span>
        {rest.map((p) => (
          <span key={p.n} className="pa-bar-seg" style={{ width: `${(p.usd / total) * 100}%` }} />
        ))}
      </div>
      <div className="pa-legend">
        <div className="pa-leg-big">
          <span className="pa-sw tape" />
          <b>Actuators</b>
          <span>Five pairs at $376, six at $272. Every joint in the legs and arms.</span>
          <span className="mono">{money(act)}</span>
        </div>
        <ul className="pa-leg">
          {rest.map((p) => (
            <li key={p.n}>
              <span className="pa-sw" />
              <span>
                {pad(p.n, 2)} {p.name}
              </span>
              <span className="mono">{money(p.usd)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Plan() {
  const stages = [
    { r: [1, 5], t: "Frame and brain", d: "Torso frame, IMU, battery, compute, CAN bus" },
    { r: [6, 16], t: "Actuators", d: "Eleven pairs: hips, knees, ankles, shoulders, elbows" },
    { r: [17, 21], t: "Hands and skin", d: "Grippers, USB hubs, printed shell, fasteners, wiring" },
  ];
  let run = 0;
  return (
    <div className="pa-plan">
      <div className="pa-head">
        <span className="pa-eye">Robot #001 · the build, in order</span>
        <h1>Three stages. 21 parts.</h1>
      </div>
      <div className="pa-stages">
        {stages.map((st, i) => {
          const cost = sum(range(st.r[0], st.r[1]));
          run += cost;
          return (
            <div key={st.t} className={`pa-stage${i === 0 ? " now" : ""}`}>
              <span className="mono pa-n">
                Parts {pad(st.r[0], 2)}–{pad(st.r[1], 2)}
              </span>
              <b>{st.t}</b>
              <p>{st.d}</p>
              <div className="pa-stage-f">
                <span className="mono">{money(cost)}</span>
                <span className="mono dim">{money(run)} so far</span>
              </div>
              {i === 0 && <span className="art-tape pa-now">Now · part 01, {money(H.parts[0].usd)}</span>}
            </div>
          );
        })}
      </div>
      <p className="pa-note">Each part is funded in this order, and each one shows up on the station the moment it is.</p>
    </div>
  );
}

function Apart() {
  return (
    <div className="pa-split">
      <div className="pa-copy">
        <span className="pa-eye">Robot #001 · exploded view</span>
        <h1>
          Every part,
          <br />
          pulled apart.
        </h1>
        <p>
          The finished robot #001 in the station's exploded view. All {H.parts.length} parts, each with its price and the page that price comes from. Turn it, take it
          apart, point at any part.
        </p>
        <div className="pa-chips">
          <span>Build</span>
          <span>Assembled</span>
          <span className="art-tape">Exploded</span>
        </div>
      </div>
      <div className="pa-3d">
        <Robot3D robot="humanoid" parts={H.parts} funded={H.parts.length} toNextUsd={0} mode="exploded" spin={false} resetKey={0} reserveRight={0} interactive={false} zoom={1.22} />
      </div>
    </div>
  );
}

function Update() {
  const items: [string, string, boolean][] = [
    ["Site", "assemblyfloor.xyz, every station read from the chain", true],
    ["Platform", "ASSEMBLY's own LaunchLab platform, 1% of every trade to the coin's parts pot", true],
    ["Launches", "Open to anyone: pick an arm, a robot dog or a humanoid", true],
    ["Robot #001", `$ASSEMBLY's humanoid · 00/21 funded · next: 01 ${H.parts[0].name}, ${money(H.parts[0].usd)}`, false],
  ];
  return (
    <div className="pa-upd">
      <div className="pa-upd-l">
        <span className="pa-eye">Update · station 001</span>
        <h1>
          The floor
          <br />
          is open.
        </h1>
        <ul className="pa-checks">
          {items.map(([k, v, done]) => (
            <li key={k} className={done ? "done" : "next"}>
              <span className="pa-ck">{done ? "✓" : "→"}</span>
              <b>{k}</b>
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="pa-upd-r">
        {ROBOT_ORDER.map((k) => {
          const r = ROBOTS[k];
          return (
            <div key={k} className="pa-mini">
              <div className="pa-mini-dw">
                <Exploded robot={r} geom={GEOMS[k]} funded={r.parts.length} price={money} intro={false} compact labels={false} />
              </div>
              <div>
                <b>{r.name}</b>
                <span className="mono">
                  {money(bomTotal(r))} · {r.parts.length} parts
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Funded01() {
  const p1 = H.parts[0];
  const p2 = H.parts[1];
  return (
    <div className="pa-split">
      <div className="pa-copy">
        <span className="pa-eye">Robot #001 · update</span>
        <h1>
          Part 01
          <br />
          is funded.
        </h1>
        <p>
          The {money(p1.usd)} {p1.name.toLowerCase()} is the first solid part on robot #001. 0.674 SOL is set aside for it. Next up: part 02, the {p2.name}, {money(p2.usd)}.
        </p>
        <div className="pa-chips">
          <span className="art-tape">01/21 funded</span>
          <span>Next · {p2.name} · $12 to go</span>
        </div>
      </div>
      <div className="pa-3d">
        <Robot3D robot="humanoid" parts={H.parts} funded={1} toNextUsd={12} mode="build" spin={false} resetKey={0} reserveRight={0} interactive={false} />
      </div>
    </div>
  );
}

function FundedN() {
  const k = Number(q.get("k") || 1);
  const togo = Number(q.get("togo") || 0);
  const sol = q.get("sol") || "";
  const pk = H.parts[k - 1];
  const nx = H.parts[k];
  return (
    <div className="pa-split">
      <div className="pa-copy">
        <span className="pa-eye">Robot #001 · update</span>
        <h1>
          Part {pad(k, 2)}
          <br />
          is funded.
        </h1>
        <p>
          {pk.name}, {money(pk.usd)}, is solid on robot #001{sol ? `, with ${sol} SOL set aside for it` : ""}.{" "}
          {nx ? `Next up: part ${pad(nx.n, 2)}, the ${nx.name.toLowerCase()}, ${money(nx.usd)}.` : "Every part is funded."}
        </p>
        <div className="pa-chips">
          <span className="art-tape">
            {pad(k, 2)}/{pad(H.parts.length, 2)} funded
          </span>
          {nx && (
            <span>
              Next · {nx.name} · {money(togo)} to go
            </span>
          )}
        </div>
      </div>
      <div className="pa-3d">
        <Robot3D robot="humanoid" parts={H.parts} funded={k} toNextUsd={togo} mode="build" spin={false} resetKey={0} reserveRight={0} interactive={false} />
      </div>
    </div>
  );
}
