// Receipts (/rewards): every part order with its receipt. The platform admin wallet can record orders and LP fee harvests here,
// signed in the wallet, so nothing shows as Ordered without a real receipt.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import bs58 from "bs58";
import { useWallet } from "@solana/wallet-adapter-react";
import { useShared } from "../../lib/hooks";
import { useSite } from "../../lib/site";
import { postJSON } from "../../lib/api";
import { ROBOTS, type Order, type RobotKind } from "../../../shared/robots";
import { BRAND } from "../../../shared/brand";
import { money, pad } from "../fmt";
import { COPY } from "../copy";
import { ConnectButton } from "../../components/Chrome";

type List = { orders: Order[]; stations: { mint: string; number: number; symbol: string; robot: RobotKind; funded: number; ordered: number[] }[] };

// The same text api/orders.ts checks the signature against.
function recordMessage(b: Record<string, any>) {
  if (b.kind === "harvest") return `${BRAND.name} · record LP fee harvest\nCoin ${b.mint}\n${Number(b.sol)} SOL\nTx ${b.tx}\n${b.ts}`;
  return `${BRAND.name} · record a part order\nCoin ${b.mint}\nPart ${b.part}\n${b.supplier} · ${b.ref} · $${Number(b.usd)}\n${b.ts}`;
}

const when = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function Receipts() {
  const { data } = useShared<List>("/api/orders", 20_000);
  const { config } = useSite();
  const { publicKey } = useWallet();
  const admin = !!publicKey && !!config?.platformAdmin && publicKey.toBase58() === config.platformAdmin;
  const orders = data?.orders ?? [];
  const byMint = useMemo(() => new Map((data?.stations ?? []).map((s) => [s.mint, s])), [data]);

  return (
    <main className="page receipts">
      <div className="wrap">
        <div className="page-head">
          <span className="eyebrow">Receipts</span>
          <h1 className="h-page">{COPY.rewards.title}</h1>
          <p className="lead">{COPY.rewards.lead}</p>
        </div>

        {orders.length === 0 ? (
          <div className="rc-empty">
            <b>No parts ordered yet.</b>
            <span>Funded parts are ordered from the supplier on the list, and each order shows up here with its receipt.</span>
            <Link to="/live">Watch the floor →</Link>
          </div>
        ) : (
          <div className="rc-grid">
            {orders.map((o) => {
              const r = ROBOTS[o.robot];
              const p = r.parts.find((x) => x.n === o.part);
              const st = byMint.get(o.mint);
              return (
                <article key={o.id} className="rc-card">
                  <div className="rc-h">
                    <span className="mono">
                      Station {pad(o.number, 3)} · ${st?.symbol ?? ""}
                    </span>
                    <span className="tag ink">Ordered</span>
                  </div>
                  <b className="rc-part">
                    {pad(o.part, 2)} {p?.name ?? "Part"}
                  </b>
                  <span className="dim">{o.item}</span>
                  <dl className="rc-facts">
                    <div>
                      <dt>Supplier</dt>
                      <dd>{o.supplier}</dd>
                    </div>
                    <div>
                      <dt>Order no.</dt>
                      <dd>{o.ref}</dd>
                    </div>
                    <div>
                      <dt>Paid</dt>
                      <dd>{money(o.usd)}</dd>
                    </div>
                    <div>
                      <dt>Date</dt>
                      <dd>{when(o.at)}</dd>
                    </div>
                  </dl>
                  <div className="rc-links">
                    <a className="btn-ink sm" href={o.receipt} target="_blank" rel="noreferrer">
                      Receipt ↗
                    </a>
                    <Link className="btn-ink sm" to={`/c/${o.mint}`}>
                      Station →
                    </Link>
                    {o.tx && (
                      <a className="btn-ink sm" href={`https://solscan.io/tx/${o.tx}`} target="_blank" rel="noreferrer">
                        Payment ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {admin && data && <AdminDesk stations={data.stations} />}
        {!publicKey && config?.platformAdmin && (
          <div className="rc-admin-hint">
            <span>Run ASSEMBLY? Connect the treasury wallet to record orders and SOL moved into a pot.</span>
            <ConnectButton />
          </div>
        )}
        {!!publicKey && !admin && config?.platformAdmin && (
          <p className="hint rc-admin-hint-s">
            Connected wallet isn't the treasury. To record orders, switch to the treasury account in your wallet and reload.
          </p>
        )}
      </div>
    </main>
  );
}

function readFile(f: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("Could not read the file."));
    r.readAsDataURL(f);
  });
}

function AdminDesk({ stations }: { stations: List["stations"] }) {
  const { publicKey, signMessage } = useWallet();
  const { toast } = useSite();
  const [mint, setMint] = useState(stations[0]?.mint ?? "");
  const st = stations.find((s) => s.mint === mint);
  const r = st ? ROBOTS[st.robot] : null;
  const orderable = r ? r.parts.filter((p) => p.n <= (st?.funded ?? 0) && !st?.ordered.includes(p.n)) : [];
  const [part, setPart] = useState<number>(0);
  const p = r?.parts.find((x) => x.n === part) ?? orderable[0];
  const [supplier, setSupplier] = useState("");
  const [ref, setRef] = useState("");
  const [usd, setUsd] = useState("");
  const [tx, setTx] = useState("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [sol, setSol] = useState("");
  const [htx, setHtx] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function sign(b: Record<string, any>) {
    if (!publicKey || !signMessage) throw new Error("This wallet can't sign messages.");
    const ts = Date.now();
    const msg = recordMessage({ ...b, ts });
    const sig = await signMessage(new TextEncoder().encode(msg));
    return { ...b, ts, wallet: publicKey.toBase58(), signature: bs58.encode(sig) };
  }

  async function saveOrder() {
    if (!st || !p) return;
    setErr(null);
    setBusy(true);
    try {
      const b = await sign({ kind: "order", mint, part: p.n, supplier: supplier || p.supplier, ref, usd: Number(usd) || p.usd, tx: tx || undefined });
      await postJSON("/api/orders", { ...b, item: p.spec, receipt });
      toast(`Part ${pad(p.n, 2)} is Ordered.`);
      setRef("");
      setUsd("");
      setTx("");
      setReceipt(null);
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function saveHarvest() {
    setErr(null);
    setBusy(true);
    try {
      const b = await sign({ kind: "harvest", mint, sol: Number(sol), tx: htx.trim() });
      await postJSON("/api/orders", b);
      toast("Recorded on the station.");
      setSol("");
      setHtx("");
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel admin">
      <div className="panel-h">
        <h3>Admin</h3>
        <span className="panel-aside">signed in your wallet, costs nothing</span>
      </div>
      <div className="panel-b">
        <label className="field">
          <span className="field-l">Station</span>
          <select className="input" value={mint} onChange={(e) => setMint(e.target.value)}>
            {stations.map((s) => (
              <option key={s.mint} value={s.mint}>
                {pad(s.number, 3)} · ${s.symbol} · {ROBOTS[s.robot].name}
              </option>
            ))}
          </select>
        </label>

        <h4 className="admin-h">1 · Record SOL moved into this station's pot</h4>
        <p className="hint">After you send SOL to the treasury for this station, enter the amount and the transaction here. The next parts turn Funded by themselves.</p>
        <div className="row2">
          <label className="field">
            <span className="field-l">SOL moved in</span>
            <input className="input" inputMode="decimal" placeholder="0.25" value={sol} onChange={(e) => setSol(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-l">Transaction</span>
            <input className="input" placeholder="the transfer's signature" value={htx} onChange={(e) => setHtx(e.target.value)} />
          </label>
        </div>
        <button className="btn-tape" disabled={busy || !sol || !htx} onClick={saveHarvest}>
          Record SOL moved in
        </button>
        {err && <p className="err">{err}</p>}

        <h4 className="admin-h">2 · Mark a part as Ordered (only after you have bought it)</h4>
        <div className="row2">
          <label className="field">
            <span className="field-l">Funded part you bought</span>
            <select className="input" value={p?.n ?? ""} onChange={(e) => setPart(Number(e.target.value))}>
              {orderable.length === 0 && <option value="">No funded part left to order</option>}
              {orderable.map((x) => (
                <option key={x.n} value={x.n}>
                  {pad(x.n, 2)} {x.name} · {money(x.usd)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-l">Supplier</span>
            <input className="input" placeholder={p?.supplier} value={supplier} onChange={(e) => setSupplier(e.target.value)} />
          </label>
        </div>
        <div className="row2">
          <label className="field">
            <span className="field-l">Order number</span>
            <input className="input" value={ref} onChange={(e) => setRef(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-l">Paid, USD</span>
            <input className="input" inputMode="decimal" placeholder={p ? String(p.usd) : ""} value={usd} onChange={(e) => setUsd(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span className="field-l">Payment transaction (optional)</span>
          <input className="input" value={tx} onChange={(e) => setTx(e.target.value)} />
        </label>
        <label className="field">
          <span className="field-l">Receipt (PNG, JPG, WEBP or PDF). Black out your address first.</span>
          <input className="input" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={async (e) => setReceipt(e.target.files?.[0] ? await readFile(e.target.files[0]) : null)} />
        </label>
        <button className="btn-ink" disabled={busy || !p || !ref || !receipt} onClick={saveOrder}>
          Mark as Ordered
        </button>
      </div>
    </section>
  );
}
