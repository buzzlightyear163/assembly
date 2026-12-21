// The exploded assembly drawing: every part of a robot, numbered.
// Not funded: a thin dashed outline, floating out of place. Funded: the part glides into its place and turns solid.
// That glide is the site's signature animation. It plays once on load for the parts already funded,
// and again for each part that gets funded while the page is open.

import { useEffect, useMemo, useRef, useState } from "react";
import type { Robot } from "../../../shared/robots";
import type { Geom, Piece } from "./types";
import { SHOT } from "../../lib/preview";

const MONO_W = 0.6; // Plex Mono advance width, in em

type Props = {
  robot: Robot;
  geom: Geom;
  funded: number; // parts funded, in order
  ordered?: number[]; // part numbers with a real order and receipt
  toNext?: string; // what the next part still needs, formatted ("$234")
  price: (usd: number) => string;
  compact?: boolean; // the robot alone, no label columns
  labels?: boolean;
  intro?: boolean; // play the glide for the funded parts on load
  status?: boolean; // false: no Funded / Next / Ordered tags on the labels (for brand images, which must not show a status)
  className?: string;
  onPart?: (n: number) => void;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

function useGlide(funded: number, intro: boolean) {
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const instant = SHOT || reduce || !intro;
  const starts = useRef<Map<number, number>>(new Map());
  const seen = useRef(0);
  const [now, setNow] = useState(() => performance.now());

  // Schedule a start time for every newly funded part.
  const t = performance.now();
  if (funded > seen.current) {
    const first = seen.current === 0;
    for (let n = seen.current + 1; n <= funded; n++) {
      const delay = instant ? -1e6 : first ? 420 + (n - 1) * 190 : 80 + (n - seen.current - 1) * 190;
      starts.current.set(n, t + delay);
    }
    seen.current = funded;
  } else if (funded < seen.current) {
    for (let n = funded + 1; n <= seen.current; n++) starts.current.delete(n);
    seen.current = funded;
  }

  useEffect(() => {
    if (instant) return;
    let raf = 0;
    const tick = () => {
      const tt = performance.now();
      setNow(tt);
      let busy = false;
      for (const s of starts.current.values()) if (tt < s + 900) busy = true;
      if (busy) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [funded, instant]);

  const DUR = 820;
  return (n: number) => {
    const s = starts.current.get(n);
    if (s === undefined) return 0;
    return instant ? 1 : clamp((now - s) / DUR);
  };
}

function tapePath(x: number, y: number, w: number, h: number) {
  // A strip of tape: straight top and bottom, torn zigzag ends.
  const z = 2.2;
  const steps = 4;
  const l: string[] = [];
  const r: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const yy = y + (h * i) / steps;
    l.push(`${(x + (i % 2 ? z : 0)).toFixed(1)} ${yy.toFixed(1)}`);
    r.push(`${(x + w - (i % 2 ? z : 0)).toFixed(1)} ${yy.toFixed(1)}`);
  }
  return `M${l[0]}L${r.join("L")}L${l.slice().reverse().join("L")}Z`;
}

export function Exploded({ robot, geom, funded, ordered = [], toNext, price, compact, labels = true, intro = true, status = true, className = "", onPart }: Props) {
  const e = useGlide(funded, intro);
  const next = funded < robot.parts.length ? funded + 1 : 0;
  const parts = useMemo(() => new Map(robot.parts.map((p) => [p.n, p])), [robot]);
  const callouts = labels && !compact ? geom.callouts : [];
  const labelled = new Set(callouts.map((c) => c.part));

  // Where each piece is right now.
  const pos = (p: Piece) => {
    const k = 1 - ease(e(p.part));
    return { x: p.x + p.ex * k, y: p.y + p.ey * k };
  };
  const byKey = new Map(geom.pieces.map((p) => [p.key, p]));
  const firstOf = new Map<number, Piece>();
  for (const p of geom.pieces) if (!firstOf.has(p.part)) firstOf.set(p.part, p);

  const vb = compact ? geom.compactBox : geom.viewBox;
  const fs = 14; // label font size in drawing units

  return (
    <svg className={`dw ${compact ? "dw-compact" : ""} ${className}`} viewBox={vb.join(" ")} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${robot.name}: exploded assembly drawing, ${funded} of ${robot.parts.length} parts funded`}>
      {geom.axes && <path className="dw-axis" d={geom.axes} />}
      {geom.ground && (
        <g className="dw-ground">
          <path d={geom.ground} />
        </g>
      )}

      {/* Trace lines: where the next part goes, and the path of each part while it glides in. */}
      <g className="dw-traces">
        {geom.pieces.map((p) => {
          const k = e(p.part);
          if (k >= 1 || (p.ex === 0 && p.ey === 0)) return null;
          if (p.part !== next && k === 0) return null;
          const c = pos(p);
          return <path key={p.key} d={`M${c.x.toFixed(1)} ${c.y.toFixed(1)}L${p.x} ${p.y}`} style={{ opacity: 1 - k }} />;
        })}
      </g>

      {geom.pieces.map((p) => {
        const k = e(p.part);
        const c = pos(p);
        const tf = `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})${p.rot ? ` rotate(${p.rot})` : ""}`;
        const isNext = p.part === next;
        return (
          <g key={p.key} transform={tf} className={`dw-piece${isNext ? " is-next" : ""}`} onClick={onPart ? () => onPart(p.part) : undefined}>
            {k < 1 && (
              <g className="dw-dash" style={{ opacity: 1 - k }}>
                {p.shape}
              </g>
            )}
            {k > 0 && (
              <g className="dw-solid" style={{ opacity: k }}>
                {p.shape}
              </g>
            )}
          </g>
        );
      })}

      {/* Balloons for the parts that have no text label. */}
      {!compact &&
        [...firstOf.values()]
          .filter((p) => !labelled.has(p.part))
          .map((p) => {
            const c = pos(p);
            let dx = p.b ? p.b[0] : p.ex,
              dy = p.b ? p.b[1] : p.ey;
            if (!dx && !dy) dx = p.x >= 850 ? 1 : -1;
            const dist = p.b ? Math.hypot(dx, dy) : p.r + 22;
            const L = Math.hypot(dx, dy) || 1;
            dx /= L;
            dy /= L;
            const a = { x: c.x + dx * Math.min(p.r + 2, dist - 12), y: c.y + dy * Math.min(p.r + 2, dist - 12) };
            const b = { x: c.x + dx * dist, y: c.y + dy * dist };
            const on = p.part <= funded;
            return (
              <g key={`b${p.part}`} className={`dw-balloon${on ? " on" : ""}${p.part === next ? " is-next" : ""}`}>
                <path d={`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${(b.x - dx * 10).toFixed(1)} ${(b.y - dy * 10).toFixed(1)}`} />
                <circle cx={b.x} cy={b.y} r={10} />
                <text x={b.x} y={b.y + 3.6} textAnchor="middle">
                  {String(p.part).padStart(2, "0")}
                </text>
              </g>
            );
          })}

      {/* Labels in the side columns: number, name, and the part's status. */}
      {callouts.map((co) => {
        const part = parts.get(co.part);
        const p = (co.piece && byKey.get(co.piece)) || firstOf.get(co.part);
        if (!part || !p) return null;
        const c = pos(p);
        const left = co.side === "l";
        const x = left ? geom.colL : geom.colR;
        const lx = left ? x + 8 : x - 8;
        const ly = co.y - 4;
        const kx = left ? x + 26 : x - 26;
        const vx = kx - c.x,
          vy = ly - c.y;
        const vl = Math.hypot(vx, vy) || 1;
        const tx = c.x + (vx / vl) * p.r * 0.72,
          ty = c.y + (vy / vl) * p.r * 0.72;
        const on = co.part <= funded;
        const isOrdered = ordered.includes(co.part);
        const isNext = co.part === next;
        const num = String(co.part).padStart(2, "0");
        const name = `${part.name}${part.qty > 1 ? ` ×${part.qty}` : ""}`;
        const tag = !status ? "" : isOrdered ? "ORDERED · RECEIPT" : on ? "FUNDED" : isNext ? `NEXT · ${toNext ?? price(part.usd)} TO GO` : "";
        const tfs = 11;
        const tw = tag.length * MONO_W * tfs + 14;
        const pr = price(part.usd);
        const tagX = left ? x - tw : x;
        const prX = left ? (tag ? tagX - 8 : x) : tag ? x + tw + 8 : x;
        return (
          <g key={`c${co.part}`} className={`dw-call${on ? " on" : ""}${isNext ? " is-next" : ""}`} onClick={onPart ? () => onPart(co.part) : undefined}>
            <path className="dw-lead" d={`M${lx} ${ly}H${kx}L${tx.toFixed(1)} ${ty.toFixed(1)}`} />
            <circle className="dw-tip" cx={tx} cy={ty} r={2.4} />
            <text className="dw-name" x={x} y={co.y} textAnchor={left ? "end" : "start"} style={{ fontSize: fs }}>
              <tspan className="dw-num">{num}</tspan>
              <tspan dx={8}>{name}</tspan>
            </text>
            <g transform={`translate(0 ${co.y + 8})`}>
              {tag && (
                <>
                  <path className={`dw-tag${isOrdered ? " ink" : on ? " tape" : " next"}`} d={tapePath(tagX, 0, tw, 17)} />
                  <text className="dw-tagt" x={tagX + tw / 2} y={12.2} textAnchor="middle" style={{ fontSize: tfs }}>
                    {tag}
                  </text>
                </>
              )}
              <text className="dw-price" x={prX} y={12.2} textAnchor={left ? "end" : "start"} style={{ fontSize: tfs }}>
                {pr}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
