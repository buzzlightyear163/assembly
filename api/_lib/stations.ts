// ASSEMBLY: every coin launched here is a station building one robot.
// Robot #001 is the project's own coin ($ASSEMBLY, the humanoid). The rest are numbered in launch order.

import { ROBOTS, advance, newLedger, stationState, type Order, type PotLedger, type RobotKind, type StationState } from "../../shared/robots";
import { ourCoins } from "../coins";
import { loadCoins, type CoinRow } from "./coins";
import { ownPlatformId, solUsd, tokenCa, treasuryWallet } from "./solana";
import { cached, listJson, putJson, readJson } from "./store";

export type Registry = { mint: string; at: number; robot?: RobotKind };

export type StationRow = {
  mint: string;
  number: number;
  name: string;
  symbol: string;
  image: string | null;
  status: CoinRow["status"];
  mcUsd: number | null;
  mcSol: number | null;
  createdAt: number | null;
  own: boolean; // the project's own coin
  state: StationState;
  ordered: number[]; // part numbers with a real order and receipt
};

const isKind = (k: unknown): k is RobotKind => k === "arm" || k === "dog" || k === "humanoid";

export async function allOrders(): Promise<Order[]> {
  return cached("orders", 20_000, async () => (await listJson<Order>("orders/")).sort((a, b) => b.at - a.at));
}

export async function allStations(): Promise<{ stations: StationRow[]; solUsd: number; orders: Order[]; at: number }> {
  return cached("stations", 15_000, async () => {
    const [{ coins }, registry, price, orders] = await Promise.all([ourCoins(), listJson<Registry>("launches/"), solUsd().catch(() => ({ usd: 0 })), allOrders()]);
    const robotOf = new Map(registry.filter((r) => isKind(r.robot)).map((r) => [r.mint, r.robot as RobotKind]));
    const ca = tokenCa();
    let list = coins.slice();
    if (ca && !list.some((c) => c.mint === ca)) {
      const [own] = await loadCoins([ca]).catch(() => []);
      if (own) list.push(own);
    }
    list = list.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    let n = 2;
    const rows: StationRow[] = [];
    await Promise.all(
      list.map(async (c) => {
        const own = c.mint === ca;
        const robot: RobotKind = own ? "humanoid" : (robotOf.get(c.mint) ?? "arm");
        const l = (await readJson<PotLedger>(`pots/${c.mint}.json`)) ?? newLedger(c.mint, robot);
        if (l.robot !== robot && !l.funded.length) l.robot = robot;
        // Curve fees only count when they really go to ASSEMBLY's own platform. Anything else (like $ASSEMBLY itself, launched
        // outside it) holds only what is moved in by hand, recorded with its transaction on /receipts, never another platform's fees.
        const ourPlatform = ownPlatformId()?.toBase58() ?? null;
        const curveFee = ourPlatform && c.platformId === ourPlatform ? c.platformFeeSol : 0;
        if (advance(l, curveFee, price.usd)) await putJson(`pots/${c.mint}.json`, l);
        rows.push({
          mint: c.mint,
          number: 0,
          name: c.name,
          symbol: c.symbol,
          image: c.image,
          status: c.status,
          mcUsd: c.mcUsd,
          mcSol: c.mcSol,
          createdAt: c.createdAt,
          own,
          state: stationState(l, price.usd),
          ordered: orders.filter((o) => o.mint === c.mint).map((o) => o.part),
        });
      }),
    );
    rows.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
    for (const r of rows) r.number = r.own ? 1 : n++;
    return { stations: rows, solUsd: price.usd, orders, at: Date.now() };
  });
}

export async function factory() {
  const { stations, orders, at, solUsd: px } = await allStations();
  const flag = stations.find((s) => s.own);
  return {
    robots: stations.filter((s) => s.state.funded < s.state.of).length,
    partsFunded: stations.reduce((s, x) => s + x.state.funded, 0),
    solToParts: stations.reduce((s, x) => s + x.state.potSol, 0),
    ordered: orders.length,
    updated: at,
    treasury: treasuryWallet(),
    flagship: flag
      ? { mint: flag.mint, robot: flag.state.robot, number: 1, potUsd: flag.state.potSol * px, potSol: flag.state.potSol, ordered: flag.ordered, funded: flag.state.funded, toNextUsd: flag.state.toNextUsd }
      : { robot: "humanoid" as RobotKind, number: 1, potUsd: 0, potSol: 0, ordered: [], funded: 0, toNextUsd: ROBOTS.humanoid.parts[0].usd },
    solUsd: px,
    stations,
  };
}
