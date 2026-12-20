import { randomUUID } from "crypto";
import bs58 from "bs58";
import { ed25519 } from "@noble/curves/ed25519";
import { HttpError, body, handle, solUsd } from "./_lib/solana";
import { putFile, putJson, readJson } from "./_lib/store";
import { allStations } from "./_lib/stations";
import { ROBOTS, advance, newLedger, type Order, type PotLedger } from "../shared/robots";
import { BRAND } from "../shared/brand";

// Receipts. GET: every part order with its receipt. POST: the platform admin records one, signed in their wallet:
//   { kind: "order", mint, part, supplier, item, usd, ref, receipt (data URL), tx?, ts, wallet, signature }
//   { kind: "harvest", mint, sol, tx, ts, wallet, signature }   LP fees harvested for a coin after graduation
// The message signed is recordMessage(...) below, so the wallet sees exactly what it approves.

export function recordMessage(b: Record<string, any>) {
  if (b.kind === "harvest") return `${BRAND.name} · record LP fee harvest\nCoin ${b.mint}\n${Number(b.sol)} SOL\nTx ${b.tx}\n${b.ts}`;
  return `${BRAND.name} · record a part order\nCoin ${b.mint}\nPart ${b.part}\n${b.supplier} · ${b.ref} · $${Number(b.usd)}\n${b.ts}`;
}

const TYPES: Record<string, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp", pdf: "application/pdf" };

function verify(b: Record<string, any>) {
  const admin = (process.env.PLATFORM_ADMIN || "").trim();
  if (!admin) throw new HttpError(503, "PLATFORM_ADMIN is not set yet.");
  if (String(b.wallet) !== admin) throw new HttpError(403, "Only the platform admin wallet can record orders.");
  const ts = Number(b.ts);
  if (!(Math.abs(Date.now() - ts) < 10 * 60_000)) throw new HttpError(400, "The signature is too old. Sign again.");
  let ok = false;
  try {
    ok = ed25519.verify(bs58.decode(String(b.signature)), new TextEncoder().encode(recordMessage(b)), bs58.decode(admin));
  } catch {}
  if (!ok) throw new HttpError(403, "The signature doesn't match.");
}

export default handle(async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
    const { orders, stations } = await allStations();
    return { orders, stations: stations.map((s) => ({ mint: s.mint, number: s.number, symbol: s.symbol, robot: s.state.robot, funded: s.state.funded, ordered: s.ordered })) };
  }
  const b = body(req);
  verify(b);
  const { stations } = await allStations();
  const st = stations.find((s) => s.mint === String(b.mint));
  if (!st) throw new HttpError(404, "That coin isn't a station here.");

  if (b.kind === "harvest") {
    const sol = Number(b.sol);
    const tx = String(b.tx || "").trim();
    if (!(sol > 0 && sol < 10_000)) throw new HttpError(400, "Enter the SOL amount harvested.");
    if (!/^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(tx)) throw new HttpError(400, "Paste the harvest transaction signature.");
    const l = (await readJson<PotLedger>(`pots/${st.mint}.json`)) ?? newLedger(st.mint, st.state.robot);
    if (l.harvests.some((h) => h.tx === tx)) throw new HttpError(400, "That harvest is already recorded.");
    l.harvests.push({ sol, tx, at: Date.now() });
    const px = await solUsd().catch(() => ({ usd: 0 }));
    advance(l, 0, px.usd);
    l.updated = Date.now();
    await putJson(`pots/${st.mint}.json`, l);
    return { ok: true };
  }

  const part = Number(b.part);
  const p = ROBOTS[st.state.robot].parts.find((x) => x.n === part);
  if (!p) throw new HttpError(400, "That part isn't on this robot's list.");
  if (part > st.state.funded) throw new HttpError(400, "Only a Funded part can be ordered.");
  if (st.ordered.includes(part)) throw new HttpError(400, "That part is already ordered.");
  const m = /^data:(image\/(png|jpeg|webp)|application\/(pdf));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.receipt ?? ""));
  if (!m) throw new HttpError(400, "Attach the receipt (PNG, JPG, WEBP or PDF).");
  const file = Buffer.from(m[4], "base64");
  if (file.length > 2_500_000) throw new HttpError(400, "The receipt has to be under 2.5 MB.");
  const ext = m[2] || m[3];
  const id = randomUUID();
  const receipt = await putFile(`receipts/${id}.${ext}`, file, TYPES[ext]);
  const order: Order = {
    id,
    mint: st.mint,
    number: st.number,
    robot: st.state.robot,
    part,
    supplier: String(b.supplier || p.supplier).slice(0, 60),
    item: String(b.item || p.spec).slice(0, 120),
    usd: Math.round(Number(b.usd) * 100) / 100 || p.usd,
    ref: String(b.ref || "").slice(0, 60),
    receipt,
    tx: b.tx ? String(b.tx).slice(0, 100) : undefined,
    at: Date.now(),
  };
  if (!order.ref) throw new HttpError(400, "Add the supplier's order number.");
  await putJson(`orders/${id}.json`, order);
  return { ok: true, order };
});
