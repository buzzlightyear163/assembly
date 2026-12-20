// ASSEMBLY's first screen: a live ticker, robot #001 in 3D in the middle (drag to turn it), the story on the left,
// the robot's parts and log on the right, and the view modes at the bottom.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useShared } from "../lib/hooks";
import { BRAND } from "../../shared/brand";
import { ROBOTS, bomTotal, progress, type RobotKind, type StationState } from "../../shared/robots";
import { Robot3D, type ViewMode } from "./three/Robot3D";
import "./assembly.css";
import HomeMore from "./HomeMore";
import { money, pad } from "./fmt";

type StationLite = { mint: string; number: number; symbol: string; own: boolean; createdAt: number | null; state: StationState };

export type Factory = {
  robots: number; // robots in progress (coins on this pad that aren't fully funded)
  partsFunded: number; // parts funded across every station
  solToParts: number; // SOL that has gone into part pots
  ordered: number; // parts ordered, with receipts
  updated: number; // ms timestamp of the chain read
  treasury?: string; // the wallet the pots live in
  flagship: { mint?: string; robot: RobotKind; number: number; potUsd: number; potSol: number; ordered: number[]; funded?: number; toNextUsd?: number };
  stations?: StationLite[];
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

export function ago(ms: number) {
  if (!ms) return "reading the chain";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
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

function Ticker({ f, nextText }: { f: Factory; nextText: string }) {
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
    <div className="tick" aria-label="Live ticker">
      <div className="tick-track">
        {row}
        <span aria-hidden="true" className="tick-dup">
          {row}
        </span>
      </div>
    </div>
  );
}

// Text that types itself out, with a block cursor.
function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("shot")) return setN(text.length);
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, 26);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span className="typed">
      {text.slice(0, n)}
      <i className="caret" aria-hidden="true" />
    </span>
  );
}

const MODES: { id: ViewMode; label: string }[] = [
  { id: "build", label: "Build" },
  { id: "assembled", label: "Assembled" },
  { id: "exploded", label: "Exploded" },
];

export default function Stage() {
  const { data } = useShared<Factory>("/api/factory", 15_000);
  const f = data ?? EMPTY;
  const fl = f.flagship ?? EMPTY.flagship;
  const robot = ROBOTS[fl.robot];
  const own = f.stations?.find((s) => s.own);
  const calc = progress(robot, fl.potUsd);
  const funded = own?.state.funded ?? fl.funded ?? calc.funded;
  const next = robot.parts[funded];
  const toNext = own?.state.toNextUsd ?? fl.toNextUsd ?? calc.toNext;
  const fundedUsd = robot.parts.slice(0, funded).reduce((s, p) => s + p.usd, 0);
  const total = bomTotal(robot);
  const station = fl.mint ? `/c/${fl.mint}` : "/live";
  const [mode, setMode] = useState<ViewMode>("build");
  const [spin, setSpin] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [tab, setTab] = useState<"parts" | "log">("parts");

  const nextText = next ? `next ${pad(next.n, 2)} ${next.name}, ${money(toNext)} to go` : "fully funded";
  const log = useMemo(() => {
    const r = ROBOTS[fl.robot];
    const marks = own?.state.marks ?? [];
    return marks
      .map((m) => ({ at: m.at, text: `Part ${pad(m.n, 2)} ${r.parts.find((p) => p.n === m.n)?.name ?? ""} funded`, sub: `${m.sol.toFixed(3)} SOL set aside at SOL $${m.solUsd.toFixed(2)}` }))
      .sort((a, b) => b.at - a.at);
  }, [own, fl.robot]);
  const latest = log[0];
  const activity = latest
    ? `${latest.text}. ${latest.sub}. ${next ? `Next: ${pad(next.n, 2)} ${next.name}, ${money(toNext)} to go.` : "Every part is funded."}`
    : `Waiting for the first trade. Part ${pad(robot.parts[0].n, 2)} ${robot.parts[0].name} is first, at ${money(robot.parts[0].usd)}.`;
  const needUsd = next ? next.usd : 0;
  const haveUsd = next ? Math.max(0, needUsd - toNext) : 0;

  return (
    <>
      <section className="s3">
        <Ticker f={f} nextText={nextText} />
        <div className="s3-stage">
          <Robot3D parts={robot.parts} funded={funded} toNextUsd={toNext} mode={mode} spin={spin} resetKey={resetKey} />
        </div>

        <div className="s3-left">
          <span className="st-eyebrow">A launchpad on Raydium LaunchLab</span>
          <h1 className="h-stage">
            Every coin
            <br />
            builds a robot.
          </h1>
          <p className="stage-lead">Launch a coin and pick a robot with a real parts list. Its trading fees fill a parts pot, and every part the pot can pay for goes on the robot.</p>
          <div className="stage-cta">
            <Link to="/launch" className="btn-tape">
              Launch a robot <span aria-hidden="true">→</span>
            </Link>
            <Link to="/live" className="btn-ink">
              Watch the floor
            </Link>
          </div>

          <div className="s3-act">
            <span className="s3-k">
              <i className="fb-dot" /> Last activity · Robot #001
            </span>
            <p>
              <Typed text={activity} />
            </p>
            <span className="s3-when">{latest ? ago(latest.at) : "Live"}</span>
          </div>

          <div className="s3-prog">
            <div className="s3-prog-h">
              <span className="s3-k">Robot #001 · parts funded</span>
              <span className="mono">
                {pad(funded, 2)}/{pad(robot.parts.length, 2)}
              </span>
            </div>
            <div className="segs" aria-label={`${funded} of ${robot.parts.length} parts funded`}>
              {robot.parts.map((p) => (
                <i key={p.n} className={p.n <= funded ? "on" : p.n === funded + 1 ? "next" : ""} />
              ))}
            </div>
            <span className="s3-sub mono">
              {money(fundedUsd)} of {money(total)} · {robot.design}
            </span>
          </div>
        </div>

        <aside className="s3-panel" aria-label="Robot #001">
          <div className="s3-p-h">
            <Link to={station}>Robot #001</Link>
            <span className="tb-tape">
              {pad(funded, 2)}/{pad(robot.parts.length, 2)} funded
            </span>
          </div>
          <div className="s3-p-src mono">
            {robot.name} · built by ${BRAND.ticker} ·{" "}
            <a href={robot.bomUrl} target="_blank" rel="noreferrer">
              parts list ↗
            </a>
          </div>
          {next ? (
            <div className="s3-next">
              <span className="s3-k">Next part</span>
              <b>
                {pad(next.n, 2)} {next.name}
                {next.qty > 1 ? ` ×${next.qty}` : ""}
              </b>
              <div className="bar">
                <span style={{ width: `${needUsd ? Math.min(100, (haveUsd / needUsd) * 100) : 0}%` }} />
              </div>
              <span className="mono s3-sub">
                {money(haveUsd)} of {money(needUsd)} · {money(toNext)} to go
              </span>
            </div>
          ) : (
            <div className="s3-next">
              <b>Every part is funded.</b>
            </div>
          )}
          <div className="s3-tabs" role="tablist">
            <button role="tab" aria-selected={tab === "parts"} className={tab === "parts" ? "on" : ""} onClick={() => setTab("parts")}>
              Parts {robot.parts.length}
            </button>
            <button role="tab" aria-selected={tab === "log"} className={tab === "log" ? "on" : ""} onClick={() => setTab("log")}>
              Log {log.length}
            </button>
            <span className="s3-live mono">
              <i className="fb-dot" /> pot {fl.potSol.toFixed(2)} SOL
            </span>
          </div>
          <div className="s3-list">
            {tab === "parts" ? (
              <ol className="s3-parts">
                {robot.parts.map((p) => {
                  const on = p.n <= funded;
                  const isNext = p.n === funded + 1;
                  return (
                    <li key={p.n} className={on ? "on" : isNext ? "next" : ""}>
                      <span className="mono n">{pad(p.n, 2)}</span>
                      <span className="nm">
                        {p.name}
                        {p.qty > 1 ? ` ×${p.qty}` : ""}
                      </span>
                      <span className="mono pr">{money(p.usd)}</span>
                      <span className="st">{fl.ordered.includes(p.n) ? <span className="tag ink">Ordered</span> : on ? <span className="tag tape">Funded</span> : isNext ? <span className="tag next">Next</span> : <span className="dim mono">–</span>}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <ol className="s3-log">
                {log.length === 0 && <li className="dim">Nothing yet. The first part is funded once the pot covers it.</li>}
                {log.map((e, i) => (
                  <li key={i}>
                    <span className="mono t">{ago(e.at)}</span>
                    <span>
                      {e.text}
                      <span className="dim">{e.sub}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>

        <div className="s3-tool" role="toolbar" aria-label="View">
          {MODES.map((m) => (
            <button key={m.id} className={mode === m.id ? "on" : ""} onClick={() => setMode(m.id)}>
              {m.label}
            </button>
          ))}
          <span className="sep" />
          <button className={spin ? "on" : ""} onClick={() => setSpin((s) => !s)}>
            Spin
          </button>
          <button onClick={() => setResetKey((k) => k + 1)}>Reset</button>
        </div>
      </section>
      <HomeMore />
    </>
  );
}
