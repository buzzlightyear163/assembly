// A station (/c/:mint): one coin and the robot it builds. The robot in 3D with its title block, the parts list with
// sources and status, the pot and where it lives, the chart and the log.

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { usePoll, useCopy } from "../../lib/hooks";
import { useSite } from "../../lib/site";
import { ago, short } from "../../lib/format";
import { Avatar } from "../../components/Bits";
import type { Coin } from "../../lib/api";
import { ROBOTS, bomTotal, type Order } from "../../../shared/robots";
import { BRAND } from "../../../shared/brand";
import { Robot3D, type ViewMode } from "../three/Robot3D";
import { money, pad } from "../fmt";
import { COPY } from "../copy";
import type { StationRow } from "./Floor";
import { ViewTools } from "../Stage";

type Detail = { coin: Coin; station: StationRow | null; orders: Order[]; treasury: string | null; now: number };

const host = (u: string) => {
  if (u.includes("docs.google.com")) return "Parts list";
  if (u.includes("github.com")) return "GitHub BOM";
  if (u.includes("arxiv.org")) return "Paper, table III";
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};
const when = (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Station() {
  const { mint = "" } = useParams();
  const { data, error } = usePoll<Detail>(`/api/coin?mint=${mint}`, 15_000);
  const { solUsd } = useSite();
  const { copy, copied } = useCopy();
  const [mode, setMode] = useState<ViewMode>("build");
  const [spin, setSpin] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  if (error && !data)
    return (
      <main className="page">
        <div className="wrap">
          <div className="empty big">
            {error} <Link to="/live">Back to the floor →</Link>
          </div>
        </div>
      </main>
    );
  if (!data)
    return (
      <main className="page">
        <div className="wrap">
          <div className="empty big">Reading the chain…</div>
        </div>
      </main>
    );

  const c = data.coin;
  const st = data.station;
  const raydium = `https://raydium.io/launchpad/token/?mint=${c.mint}`;
  const axiom = `https://axiom.trade/t/${c.mint}`;
  const dex = `https://dexscreener.com/solana/${c.mint}`;

  if (!st)
    return (
      <main className="page">
        <div className="wrap">
          <div className="page-head">
            <span className="eyebrow">Not a station</span>
            <h1 className="h-page">
              {c.name || short(c.mint)} <span className="mono">${c.symbol}</span>
            </h1>
          </div>
          <div className="notice">{COPY.coin.notOurs}</div>
          <a className="btn-ink" href={raydium} target="_blank" rel="noreferrer">
            Open on Raydium ↗
          </a>
        </div>
      </main>
    );

  const r = ROBOTS[st.state.robot];
  const s = st.state;
  const ordered = new Map(data.orders.map((o) => [o.part, o]));
  const next = s.next ? r.parts.find((p) => p.n === s.next) : undefined;
  const marks = new Map(s.marks.map((m) => [m.n, m]));
  const log = [
    ...s.marks.map((m) => ({ at: m.at, text: `Part ${pad(m.n, 2)} ${r.parts.find((p) => p.n === m.n)?.name ?? ""} funded`, sub: `${m.sol.toFixed(3)} SOL set aside at SOL $${m.solUsd.toFixed(2)}`, href: undefined as string | undefined })),
    ...s.harvests.map((h) =>
      st.own
        ? { at: h.at, text: `Fees moved into the pot · ${h.sol.toFixed(3)} SOL`, sub: `From $${c.symbol}'s fees · transaction on Solscan`, href: `https://solscan.io/tx/${h.tx}` }
        : { at: h.at, text: `LP fees harvested · ${h.sol.toFixed(3)} SOL`, sub: "From the locked liquidity", href: `https://solscan.io/tx/${h.tx}` },
    ),
    ...data.orders.map((o) => ({ at: o.at, text: `Part ${pad(o.part, 2)} ordered · ${o.supplier}`, sub: `Order ${o.ref} · ${money(o.usd)}`, href: o.receipt })),
    ...(c.createdAt ? [{ at: c.createdAt, text: "Station opened", sub: `${r.name} · ${r.design}`, href: undefined }] : []),
  ].sort((a, b) => b.at - a.at);

  return (
    <main className="page station">
      <div className="wrap wide">
        <div className="sta-head">
          <div className="sta-t">
            <span className="eyebrow">
              Station {pad(st.number, 3)} · {r.name}
              {st.own ? " · robot #001" : ""}
            </span>
            <h1 className="h-page">
              <Avatar coin={c} size={44} /> {c.name || "…"} <span className="mono sta-sym">${c.symbol}</span>
            </h1>
            <div className="sta-meta mono">
              <button className="ca-btn" onClick={() => copy(c.mint)} title="Copy contract address">
                {short(c.mint, 6)} <span className="dim">{copied === c.mint ? "copied" : "copy"}</span>
              </button>
              {c.createdAt && <span className="dim">opened {ago(c.createdAt)} ago</span>}
              <span className="dim">{c.status === "curve" ? `${Math.round(c.fill * 100)}% to graduation` : "Graduated · LP locked"}</span>
            </div>
          </div>
          <div className="sta-trade">
            <a className="btn-tape" href={raydium} target="_blank" rel="noreferrer">
              Buy on Raydium ↗
            </a>
            <a className="btn-ink" href={axiom} target="_blank" rel="noreferrer">
              Axiom
            </a>
            <a className="btn-ink" href={dex} target="_blank" rel="noreferrer">
              Chart
            </a>
          </div>
        </div>
        {st.own && <div className="notice">{COPY.coin.tokenNote}</div>}

        <div className="sheet sta-sheet3">
          <div className="sta-3d">
            <Robot3D robot={st.state.robot} parts={r.parts} funded={s.funded} toNextUsd={s.toNextUsd} mode={mode} spin={spin} resetKey={resetKey} reserveRight={0} />
            <span className="sta-drag mono">Drag to turn · point at a part</span>
            <ViewTools className="sta-tool" mode={mode} setMode={setMode} spin={spin} setSpin={setSpin} reset={() => setResetKey((k) => k + 1)} />
          </div>
          <aside className="sta-col">
            <div className="tblock">
              <div className="tb-row tb-head">
                <span>
                  Station {pad(st.number, 3)} · {r.name}
                </span>
                <span className="tb-tape">
                  {pad(s.funded, 2)}/{pad(s.of, 2)} funded
                </span>
              </div>
              <div className="tb-row">
                <span className="tb-k">Built by</span>
                <span>${c.symbol}</span>
              </div>
              <div className="tb-row">
                <span className="tb-k">Design</span>
                <span>
                  {r.design} · {r.by}
                </span>
              </div>
              <div className="tb-row">
                <span className="tb-k">Parts list</span>
                <span>
                  {money(bomTotal(r))} · {r.parts.length} parts · {r.dof} DOF
                </span>
              </div>
              <div className="tb-row">
                <span className="tb-k">Assembled</span>
                <span>
                  {Math.round(s.share * 100)}% · {money(s.fundedUsd)} of parts funded
                </span>
              </div>
            </div>
            {next ? (
              <div className="s3-next">
                <span className="s3-k">Next part</span>
                <b>
                  {pad(next.n, 2)} {next.name}
                  {next.qty > 1 ? ` ×${next.qty}` : ""}
                </b>
                <div className="bar">
                  <span style={{ width: `${next.usd ? Math.min(100, (Math.max(0, next.usd - s.toNextUsd) / next.usd) * 100) : 0}%` }} />
                </div>
                <span className="mono s3-sub">
                  {money(Math.max(0, next.usd - s.toNextUsd))} of {money(next.usd)} · {money(s.toNextUsd)} to go
                </span>
              </div>
            ) : (
              <div className="s3-next">
                <span className="s3-k">Every part is funded</span>
                <b>Ready to order</b>
              </div>
            )}
            <div className="s3-prog sta-prog">
              <div className="s3-prog-h">
                <span className="s3-k">Parts funded</span>
                <span className="mono">
                  {pad(s.funded, 2)}/{pad(s.of, 2)}
                </span>
              </div>
              <div className="segs" aria-label={`${s.funded} of ${s.of} parts funded`}>
                {r.parts.map((p) => (
                  <i key={p.n} className={ordered.has(p.n) ? "on ord" : p.n <= s.funded ? "on" : p.n === s.next ? "next" : ""} />
                ))}
              </div>
              <span className="s3-sub">
                Pot {s.potSol.toFixed(3)} SOL{solUsd > 0 ? ` · ${money(s.potSol * solUsd)}` : ""} · {ordered.size} ordered
              </span>
            </div>
            <ol className="s3-parts sta-parts">
              {r.parts.map((p) => {
                const on = p.n <= s.funded;
                const isNext = p.n === s.next;
                return (
                  <li key={p.n} className={on ? "on" : isNext ? "next" : ""}>
                    <span className="mono n">{pad(p.n, 2)}</span>
                    <span className="nm">
                      {p.name}
                      {p.qty > 1 ? ` ×${p.qty}` : ""}
                    </span>
                    <span className="mono pr">{money(p.usd)}</span>
                    <span className="st">{ordered.has(p.n) ? <span className="tag ink">Ordered</span> : on ? <span className="tag tape">Funded</span> : isNext ? <span className="tag next">Next</span> : <span className="dim mono">–</span>}</span>
                  </li>
                );
              })}
            </ol>
            <div className="tb-row tb-foot">
              <span>DWG ASM-{pad(st.number, 3)}</span>
              <span>Sheet 1/1</span>
              <span>{r.license}</span>
              <span>Rev A</span>
            </div>
          </aside>
        </div>

        <div className="sta-grid">
          <section className="panel">
            <div className="panel-h">
              <h3>Parts list</h3>
              <a className="panel-aside" href={r.bomUrl} target="_blank" rel="noreferrer">
                {r.design} BOM ↗
              </a>
            </div>
            <div className="table-wrap">
              <table className="tbl parts">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Part</th>
                    <th>Supplier</th>
                    <th className="r">Price</th>
                    <th>Status</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {r.parts.map((p) => {
                    const o = ordered.get(p.n);
                    const funded = p.n <= s.funded;
                    const isNext = p.n === s.next;
                    return (
                      <tr key={p.n} className={funded ? "is-funded" : isNext ? "is-next" : ""}>
                        <td className="mono">{pad(p.n, 2)}</td>
                        <td>
                          <b>
                            {p.name}
                            {p.qty > 1 ? ` ×${p.qty}` : ""}
                          </b>
                          <span className="dim sub">{p.spec}</span>
                        </td>
                        <td>
                          {p.buy ? (
                            <a href={p.buy} target="_blank" rel="noreferrer">
                              {p.supplier} ↗
                            </a>
                          ) : (
                            p.supplier
                          )}
                        </td>
                        <td className="r mono">
                          {money(p.usd)}
                          <a className="sub src" href={p.source} target="_blank" rel="noreferrer">
                            {host(p.source)} ↗
                          </a>
                        </td>
                        <td>
                          {o ? (
                            <span className="tag ink">Ordered</span>
                          ) : funded ? (
                            <span className="tag tape" title={marks.get(p.n) ? `Funded ${when(marks.get(p.n)!.at)}` : undefined}>
                              Funded
                            </span>
                          ) : isNext ? (
                            <span className="tag next">Next · {money(s.toNextUsd)} to go</span>
                          ) : (
                            <span className="dim mono">Waiting</span>
                          )}
                        </td>
                        <td>
                          {o ? (
                            <a href={o.receipt} target="_blank" rel="noreferrer">
                              {o.ref} ↗
                            </a>
                          ) : (
                            <span className="dim">–</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="sta-side">
            <section className="panel">
              <div className="panel-h">
                <h3>Parts pot</h3>
                <span className="panel-aside">read from chain</span>
              </div>
              <div className="panel-b">
                <dl className="pot">
                  <div>
                    <dt>Earned</dt>
                    <dd>
                      {s.potSol.toFixed(3)} SOL{solUsd > 0 && <span className="dim"> · {money(s.potSol * solUsd)}</span>}
                    </dd>
                  </div>
                  <div>
                    <dt>Set aside for funded parts</dt>
                    <dd>{(s.potSol - s.freeSol).toFixed(3)} SOL</dd>
                  </div>
                  <div>
                    <dt>Toward the next part</dt>
                    <dd>
                      {s.freeSol.toFixed(3)} SOL{next ? <span className="dim"> · {money(s.toNextUsd)} to go</span> : null}
                    </dd>
                  </div>
                </dl>
                <p className="hint">
                  {c.status === "curve" ? (
                    <>
                      On the curve, the pot is the platform fee this coin's own pool has earned. It sits in the pool until graduation.{" "}
                      <a href={`https://solscan.io/account/${c.poolId}`} target="_blank" rel="noreferrer">
                        Pool on Solscan ↗
                      </a>
                    </>
                  ) : (
                    <>
                      After graduation, the locked liquidity's LP fees are harvested into this pot, each with its transaction in the log.{" "}
                      {data.treasury && (
                        <a href={`https://solscan.io/account/${data.treasury}`} target="_blank" rel="noreferrer">
                          {BRAND.name} treasury ↗
                        </a>
                      )}
                    </>
                  )}
                </p>
              </div>
            </section>

            <section className="panel">
              <div className="panel-h">
                <h3>Log</h3>
                <Link className="panel-aside" to="/rewards">
                  All receipts →
                </Link>
              </div>
              <ol className="log">
                {log.length === 0 && <li className="dim">Nothing yet. The first part is funded once the pot covers it.</li>}
                {log.map((e, i) => (
                  <li key={i}>
                    <span className="log-t mono">{when(e.at)}</span>
                    <span className="log-x">
                      {e.href ? (
                        <a href={e.href} target="_blank" rel="noreferrer">
                          {e.text} ↗
                        </a>
                      ) : (
                        e.text
                      )}
                      <span className="dim">{e.sub}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <section className="panel sta-chart">
          <div className="panel-h">
            <h3>Chart</h3>
            <a className="panel-aside" href={dex} target="_blank" rel="noreferrer">
              DexScreener ↗
            </a>
          </div>
          <iframe
            title="Price chart"
            src={`https://dexscreener.com/solana/${c.mint}?embed=1&loadChartSettings=0&trades=0&tabs=0&info=0&chartLeftToolbar=0&chartTheme=light&theme=light&chartStyle=1&chartType=usd&interval=1`}
            loading="lazy"
          />
        </section>
      </div>
    </main>
  );
}
