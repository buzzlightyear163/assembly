// The floor (/live): every station, its robot as a small drawing, how far it has got and what it needs next.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useShared } from "../../lib/hooks";
import { Avatar } from "../../components/Bits";
import { ROBOTS, type RobotKind, type StationState } from "../../../shared/robots";
import { Exploded } from "../drawing/Exploded";
import { GEOMS } from "../drawing";
import { money, pad } from "../fmt";
import { COPY } from "../copy";
import { FactoryBoard, type Factory } from "../Stage";

export type StationRow = {
  mint: string;
  number: number;
  name: string;
  symbol: string;
  image: string | null;
  status: "curve" | "graduating" | "graduated";
  mcUsd: number | null;
  mcSol: number | null;
  createdAt: number | null;
  own: boolean;
  state: StationState;
  ordered: number[];
};
export type FactoryFull = Omit<Factory, "stations"> & { stations: StationRow[]; solUsd: number };

type Sort = "close" | "new" | "funded";
const SORTS: { id: Sort; label: string }[] = [
  { id: "close", label: "Closest to done" },
  { id: "new", label: "Newest" },
  { id: "funded", label: "Most funded" },
];

export function StationCard({ s }: { s: StationRow }) {
  const r = ROBOTS[s.state.robot as RobotKind];
  const next = s.state.next ? r.parts.find((p) => p.n === s.state.next) : null;
  return (
    <Link to={`/c/${s.mint}`} className="st-card">
      <div className="st-card-h">
        <span className="st-no">Station {pad(s.number, 3)}</span>
        <span className="st-kind">{r.name}</span>
      </div>
      <div className="st-card-dw">
        <Exploded robot={r} geom={GEOMS[s.state.robot as RobotKind]} funded={s.state.funded} ordered={s.ordered} price={money} compact labels={false} intro={false} />
      </div>
      <div className="st-card-coin">
        <Avatar coin={s} size={26} />
        <span className="st-sym">${s.symbol || "…"}</span>
        <span className="st-name">{s.name}</span>
        {s.own && <span className="st-tape">#001</span>}
      </div>
      <div className="st-bar" aria-label={`${Math.round(s.state.share * 100)}% assembled`}>
        <span style={{ width: `${Math.max(0, Math.min(1, s.state.share)) * 100}%` }} />
      </div>
      <dl className="st-facts">
        <div>
          <dt>Assembled</dt>
          <dd>
            {Math.round(s.state.share * 100)}% · {pad(s.state.funded, 2)}/{pad(s.state.of, 2)}
          </dd>
        </div>
        <div>
          <dt>Next part</dt>
          <dd>{next ? `${pad(next.n, 2)} ${next.name}` : "Fully funded"}</dd>
        </div>
        <div>
          <dt>To go</dt>
          <dd>{next ? money(s.state.toNextUsd) : "–"}</dd>
        </div>
      </dl>
    </Link>
  );
}

export default function Floor() {
  const { data, error } = useShared<FactoryFull>("/api/factory", 15_000);
  const [sort, setSort] = useState<Sort>("close");
  const stations = useMemo(() => {
    const list = (data?.stations ?? []).slice();
    if (sort === "new") list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    else if (sort === "funded") list.sort((a, b) => b.state.fundedUsd - a.state.fundedUsd || b.state.potSol - a.state.potSol);
    else list.sort((a, b) => b.state.share - a.state.share || a.state.toNextUsd - b.state.toNextUsd);
    return list;
  }, [data, sort]);

  return (
    <main className="page floor">
      <div className="wrap">
        <div className="page-head">
          <span className="eyebrow">The floor</span>
          <h1 className="h-page">{COPY.explore.title}</h1>
          <p className="lead">{COPY.explore.lead}</p>
        </div>
        {data && <FactoryBoard f={data} />}
        <div className="floor-bar">
          <div className="seg" role="tablist" aria-label="Sort">
            {SORTS.map((s) => (
              <button key={s.id} role="tab" aria-selected={sort === s.id} className={sort === s.id ? "on" : ""} onClick={() => setSort(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
          <span className="mono dim">{data ? `${stations.length} station${stations.length === 1 ? "" : "s"}` : error ? "The chain didn't answer. Retrying…" : "Reading the chain…"}</span>
        </div>
        {data && stations.length === 0 ? (
          <div className="empty big">
            {COPY.strip.empty} <Link to="/launch">Launch a robot →</Link>
          </div>
        ) : (
          <div className="st-grid">
            {stations.map((s) => (
              <StationCard key={s.mint} s={s} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
