// Docs (/docs): how fees become parts, the three robots and their sources, the numbers, and the questions.

import { Link } from "react-router-dom";
import { ROBOTS, ROBOT_ORDER, bomTotal } from "../../../shared/robots";
import { ECON } from "../../../shared/brand";
import { Fee, GradSol, OpenSol, ProtocolFee, TotalFee } from "../../components/Live";
import { money } from "../fmt";
import { COPY } from "../copy";
import { Steps } from "../Steps";

export default function Docs() {
  return (
    <main className="page docs-a">
      <div className="wrap">
        <div className="page-head">
          <span className="eyebrow">Docs</span>
          <h1 className="h-page">{COPY.docs.title}</h1>
          <p className="lead">{COPY.docs.lead}</p>
        </div>

        <section className="doc-sec">
          <h2 className="h-sec">From a trade to a part</h2>
          <Steps />
        </section>

        <section className="doc-sec">
          <h2 className="h-sec">The three robots</h2>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Robot</th>
                  <th>Design</th>
                  <th className="r">Parts</th>
                  <th className="r">DOF</th>
                  <th className="r">Total</th>
                  <th>Parts list</th>
                </tr>
              </thead>
              <tbody>
                {ROBOT_ORDER.map((k) => {
                  const r = ROBOTS[k];
                  return (
                    <tr key={k}>
                      <td>
                        <b>{r.name}</b>
                      </td>
                      <td>
                        <a href={r.designUrl} target="_blank" rel="noreferrer">
                          {r.design} ↗
                        </a>
                        <span className="dim sub">
                          {r.by} · {r.license}
                        </span>
                      </td>
                      <td className="r mono">{r.parts.length}</td>
                      <td className="r mono">{r.dof}</td>
                      <td className="r mono">{money(bomTotal(r))}</td>
                      <td>
                        <a href={r.bomUrl} target="_blank" rel="noreferrer">
                          Public BOM ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="hint">Parts are funded in the order of the list, one at a time. A coin picks its robot at launch and keeps it.</p>
        </section>

        <section className="doc-sec">
          <h2 className="h-sec">The numbers</h2>
          <dl className="doc-nums">
            <div>
              <dt>Per trade on the curve</dt>
              <dd>
                <TotalFee />
              </dd>
              <span>
                <ProtocolFee /> to LaunchLab, <Fee /> to the coin's parts pot
              </span>
            </div>
            <div>
              <dt>Curve</dt>
              <dd>
                <OpenSol /> → <GradSol />
              </dd>
              <span>LaunchLab's standard curve, the same for every station</span>
            </div>
            <div>
              <dt>After graduation</dt>
              <dd>{ECON.lp.platform >= 1 ? "LP locked" : "LP burned"}</dd>
              <span>Locked with Burn & Earn. Nobody can pull it, and its LP fees go to the coin's pot</span>
            </div>
            <div>
              <dt>Funded</dt>
              <dd>Pot ≥ price</dd>
              <span>At the SOL price of that moment. That SOL is set aside, and the part stays Funded</span>
            </div>
          </dl>
        </section>

        <section className="doc-sec">
          <h2 className="h-sec">Questions</h2>
          <div className="doc-faq">
            {COPY.docs.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <div>{f.a}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="doc-sec hm-end">
          <Link to="/launch" className="btn-tape">
            Launch a robot →
          </Link>
          <Link to="/rewards" className="btn-ink">
            See the receipts
          </Link>
        </section>
      </div>
    </main>
  );
}
