// Line-drawing primitives for the exploded views, each centered on (0, 0).
// Strokes and fills come from the CSS classes of the layer they are drawn in (.dw-solid, .dw-dash),
// so one shape can be drawn dashed (not funded yet) or solid (funded) without changing it.
// Detail lines use .d (thin), center lines .c (dash-dot), hatching .h.

import type { ReactNode } from "react";

const r1 = (n: number) => Math.round(n * 10) / 10;

// A cylinder seen from the side: an actuator whose axis lies in the drawing plane.
// axis "h": the axis runs left-right (len is the width). axis "v": up-down (len is the height).
export function Can({ len, dia, axis = "h", bolts = true }: { len: number; dia: number; axis?: "h" | "v"; bolts?: boolean }) {
  const w = axis === "h" ? len : dia;
  const h = axis === "h" ? dia : len;
  const f = Math.min(len * 0.16, 7); // flange depth
  const flange =
    axis === "h" ? (
      <>
        <path className="d" d={`M${r1(-w / 2 + f)} ${-h / 2}V${h / 2}M${r1(w / 2 - f)} ${-h / 2}V${h / 2}`} />
        <path className="d" d={`M${r1(-w / 2 + f * 2.2)} ${r1(-h / 2 + 3)}V${r1(h / 2 - 3)}`} />
      </>
    ) : (
      <>
        <path className="d" d={`M${-w / 2} ${r1(-h / 2 + f)}H${w / 2}M${-w / 2} ${r1(h / 2 - f)}H${w / 2}`} />
        <path className="d" d={`M${r1(-w / 2 + 3)} ${r1(-h / 2 + f * 2.2)}H${r1(w / 2 - 3)}`} />
      </>
    );
  const axisLine = axis === "h" ? <path className="c" d={`M${r1(-w / 2 - 8)} 0H${r1(w / 2 + 8)}`} /> : <path className="c" d={`M0 ${r1(-h / 2 - 8)}V${r1(h / 2 + 8)}`} />;
  const boltMarks =
    bolts &&
    (axis === "h"
      ? [-0.32, 0, 0.32].map((k) => <circle key={k} className="d" cx={r1(w / 2 - f / 2)} cy={r1(k * h)} r={1.3} />)
      : [-0.32, 0, 0.32].map((k) => <circle key={k} className="d" cx={r1(k * w)} cy={r1(h / 2 - f / 2)} r={1.3} />));
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={2.5} />
      {flange}
      {boltMarks}
      {axisLine}
    </g>
  );
}

// A cylinder seen end-on: an actuator whose axis points out of the drawing.
export function Disc({ r }: { r: number }) {
  const holes = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return <circle key={i} className="d" cx={r1(Math.cos(a) * r * 0.78)} cy={r1(Math.sin(a) * r * 0.78)} r={1.4} />;
  });
  return (
    <g>
      <circle className="o" r={r} />
      <circle className="d" r={r1(r * 0.62)} />
      <circle className="d" r={r1(r * 0.27)} />
      {holes}
      <path className="c" d={`M${r1(-r - 7)} 0H${r1(r + 7)}M0 ${r1(-r - 7)}V${r1(r + 7)}`} />
    </g>
  );
}

// A printed link (thigh, shin, upper arm): a long rounded bar with lightening slots. Vertical, len tall.
export function Link({ len, w }: { len: number; w: number }) {
  const slots: ReactNode[] = [];
  const n = Math.max(1, Math.floor((len - 24) / 26));
  const step = (len - 20) / n;
  for (let i = 0; i < n; i++) {
    const y = -len / 2 + 10 + step * i + 3;
    slots.push(<rect key={i} className="d" x={r1(-w * 0.22)} y={r1(y)} width={r1(w * 0.44)} height={r1(step - 6)} rx={r1(w * 0.2)} />);
  }
  return (
    <g>
      <rect className="o" x={-w / 2} y={-len / 2} width={w} height={len} rx={r1(w * 0.32)} />
      {slots}
      <path className="c" d={`M0 ${r1(-len / 2 - 6)}V${r1(len / 2 + 6)}`} />
    </g>
  );
}

// A box with a few lines inside, for electronics.
export function Board({ w, h, kind }: { w: number; h: number; kind: "pc" | "battery" | "imu" | "hub" | "can" }) {
  let inner: ReactNode = null;
  if (kind === "pc")
    inner = (
      <>
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} className="d" d={`M${r1(-w / 2 + 10 + i * 6)} ${r1(-h / 2 + 8)}v${r1(h - 16)}`} />
        ))}
        <rect className="d" x={r1(w / 2 - 30)} y={r1(-h / 2 + 7)} width={10} height={6} />
        <rect className="d" x={r1(w / 2 - 30)} y={r1(-h / 2 + 17)} width={10} height={6} />
        <rect className="d" x={r1(w / 2 - 16)} y={r1(-h / 2 + 7)} width={7} height={16} />
        <circle className="d" cx={r1(w / 2 - 12)} cy={r1(h / 2 - 8)} r={2} />
      </>
    );
  if (kind === "battery")
    inner = (
      <>
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} className="d" d={`M${r1(-w / 2 + ((i + 1) * w) / 6)} ${r1(-h / 2 + 4)}v${r1(h - 8)}`} />
        ))}
        <path className="d" d={`M${r1(w / 2)} ${r1(-h / 2 + 8)}h8M${r1(w / 2)} ${r1(-h / 2 + 14)}h8`} />
        <rect className="d" x={r1(w / 2 + 8)} y={r1(-h / 2 + 5)} width={7} height={12} rx={1} />
        <text className="tx" x={0} y={r1(h / 2 - 6)} textAnchor="middle">
          6S · 4000
        </text>
      </>
    );
  if (kind === "imu")
    inner = (
      <>
        <rect className="d" x={-5} y={-5} width={10} height={10} />
        {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} className="d" cx={sx * (w / 2 - 4)} cy={sy * (h / 2 - 4)} r={1.4} />))}
        <path className="d" d={`M${-w / 2 + 3} ${h / 2 - 3}h4`} />
      </>
    );
  if (kind === "hub")
    inner = (
      <>
        {[0, 1, 2].map((i) => (
          <rect key={i} className="d" x={r1(-w / 2 + 5 + i * ((w - 10) / 3))} y={r1(-3)} width={r1((w - 10) / 3 - 3)} height={6} />
        ))}
      </>
    );
  if (kind === "can")
    inner = (
      <>
        <rect className="d" x={r1(-w / 2 + 2)} y={r1(-h / 2 - 5)} width={r1(w - 4)} height={5} />
        <path className="d" d={`M${r1(-w / 4)} ${r1(h / 2 - 5)}h${r1(w / 2)}`} />
      </>
    );
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={kind === "can" ? 3 : 2} />
      {inner}
    </g>
  );
}

// Torso frame: a box of aluminum extrusions with a wide shoulder member, a cross member and corner gussets.
export function Frame({ w, h }: { w: number; h: number }) {
  const t = 9; // extrusion width
  const sw = w + 34; // shoulder member
  const g = (x: number, y: number, sx: number, sy: number) => (
    <path key={`${x}${y}`} className="d" d={`M${r1(x)} ${r1(y + sy * 14)}L${r1(x + sx * 14)} ${r1(y)}`} />
  );
  return (
    <g>
      <rect className="o" x={-sw / 2} y={-h / 2} width={sw} height={18} rx={2} />
      <path className="d" d={`M${-sw / 2 + 4} ${-h / 2 + 9}H${sw / 2 - 4}`} />
      <rect className="o" x={-w / 2} y={-h / 2 + 18} width={t} height={h - 36} />
      <rect className="o" x={w / 2 - t} y={-h / 2 + 18} width={t} height={h - 36} />
      <path className="d" d={`M${-w / 2 + t / 2} ${-h / 2 + 22}V${h / 2 - 22}M${w / 2 - t / 2} ${-h / 2 + 22}V${h / 2 - 22}`} />
      <rect className="o" x={-w / 2} y={h / 2 - 18} width={w} height={18} rx={2} />
      <path className="d" d={`M${-w / 2 + 4} ${h / 2 - 9}H${w / 2 - 4}`} />
      <rect className="o" x={-w / 2 + t} y={-4} width={w - 2 * t} height={8} />
      {g(-w / 2 + t, -h / 2 + 18, 1, 1)}
      {g(w / 2 - t, -h / 2 + 18, -1, 1)}
      {g(-w / 2 + t, h / 2 - 18, 1, -1)}
      {g(w / 2 - t, h / 2 - 18, -1, -1)}
      <path className="c" d={`M0 ${-h / 2 - 14}V${h / 2 + 14}`} />
    </g>
  );
}

// Two-finger gripper, hanging down.
export function Gripper({ w = 40, h = 46 }: { w?: number; h?: number }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h * 0.38} rx={3} />
      <path className="o" d={`M${-w / 2 + 3} ${r1(-h / 2 + h * 0.38)}L${-w / 2 + 6} ${h / 2}H${-w / 2 + 14}L${-w / 2 + 15} ${r1(-h / 2 + h * 0.38)}`} />
      <path className="o" d={`M${w / 2 - 3} ${r1(-h / 2 + h * 0.38)}L${w / 2 - 6} ${h / 2}H${w / 2 - 14}L${w / 2 - 15} ${r1(-h / 2 + h * 0.38)}`} />
      <path className="d" d={`M${-w / 2 + 6} ${r1(-h / 2 + 8)}H${w / 2 - 6}`} />
      <circle className="d" cx={0} cy={r1(-h / 2 + h * 0.19)} r={2.4} />
    </g>
  );
}

// Foot plate seen from the front.
export function Foot({ w = 94, h = 18 }: { w?: number; h?: number }) {
  return (
    <g>
      <path className="o" d={`M${-w / 2} ${h / 2}V${-h / 2 + 6}Q${-w / 2} ${-h / 2} ${-w / 2 + 8} ${-h / 2}H${w / 2 - 8}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 6}V${h / 2}Z`} />
      <path className="d" d={`M${-w / 2 + 4} ${h / 2 - 5}H${w / 2 - 4}`} />
      <rect className="d" x={-12} y={-h / 2 - 6} width={24} height={6} />
    </g>
  );
}

// A bolt seen from the side, pointing down.
export function Bolt() {
  return (
    <g>
      <rect className="o" x={-4} y={-9} width={8} height={5} rx={1} />
      <path className="o" d="M-2 -4V9H2V-4" />
      <path className="d" d="M-2 -1H2M-2 2H2M-2 5H2" />
    </g>
  );
}

// A cable bundle as a doubled line along a path.
export function Harness({ d }: { d: string }) {
  return (
    <g>
      <path className="hn" d={d} />
      <path className="d" d={d} />
    </g>
  );
}

// A hobby bus servo seen from the side: the case, its label recess, mounting ears and the horn.
// horn "face": the output shaft points at you (a round horn). "top": the horn sits on top, seen edge-on.
export function Servo({ w = 46, h = 34, horn = "face" }: { w?: number; h?: number; horn?: "face" | "top" }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={2.5} />
      <path className="d" d={`M${r1(-w / 2 - 5)} ${r1(-h / 2 + 5)}H${r1(w / 2 + 5)}`} />
      <rect className="d" x={r1(-w / 2 + 5)} y={r1(-h / 2 + 9)} width={r1(w - 10)} height={r1(h - 15)} rx={1.5} />
      {horn === "face" ? (
        <g transform={`translate(${r1(w / 2 - h * 0.42)} ${r1(h * 0.08)})`}>
          <circle className="o" r={r1(h * 0.32)} />
          <circle className="d" r={r1(h * 0.12)} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            return <circle key={i} className="d" cx={r1(Math.cos(a) * h * 0.22)} cy={r1(Math.sin(a) * h * 0.22)} r={1.1} />;
          })}
          <path className="c" d={`M${r1(-h * 0.45)} 0H${r1(h * 0.45)}M0 ${r1(-h * 0.45)}V${r1(h * 0.45)}`} />
        </g>
      ) : (
        <>
          <rect className="o" x={r1(w / 2 - 20)} y={r1(-h / 2 - 7)} width={14} height={7} rx={1.5} />
          <rect className="o" x={r1(w / 2 - 28)} y={r1(-h / 2 - 10)} width={30} height={3.5} rx={1} />
          <path className="c" d={`M${r1(w / 2 - 13)} ${r1(-h / 2 - 16)}V${r1(h / 2 + 6)}`} />
        </>
      )}
    </g>
  );
}

// A printed circuit board seen from above, with chips and a pin header.
export function Pcb({ w = 70, h = 46, chips = 2, header = true }: { w?: number; h?: number; chips?: number; header?: boolean }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={2.5} />
      {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} className="d" cx={r1(sx * (w / 2 - 4))} cy={r1(sy * (h / 2 - 4))} r={1.6} />))}
      {Array.from({ length: chips }, (_, i) => (
        <rect key={i} className="d" x={r1(-w / 2 + 10 + i * (w * 0.32))} y={r1(-h * 0.12)} width={r1(w * 0.22)} height={r1(h * 0.34)} />
      ))}
      {header && <path className="d" d={`M${r1(-w / 2 + 8)} ${r1(-h / 2 + 7)}H${r1(w / 2 - 8)}M${r1(-w / 2 + 8)} ${r1(-h / 2 + 10)}H${r1(w / 2 - 8)}`} />}
    </g>
  );
}

// A battery pack or power brick: a rounded block with a lead and a plug.
export function Brick({ w = 70, h = 34, lead = true, label }: { w?: number; h?: number; lead?: boolean; label?: string }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={5} />
      <rect className="d" x={r1(-w / 2 + 5)} y={r1(-h / 2 + 5)} width={r1(w - 10)} height={r1(h - 10)} rx={3} />
      {lead && (
        <>
          <path className="d" d={`M${r1(w / 2)} 0C${r1(w / 2 + 18)} 0 ${r1(w / 2 + 14)} ${r1(h / 2 + 10)} ${r1(w / 2 + 30)} ${r1(h / 2 + 10)}`} />
          <rect className="o" x={r1(w / 2 + 30)} y={r1(h / 2 + 6)} width={9} height={8} rx={1.5} />
        </>
      )}
      {label && (
        <text className="tx" x={0} y={3} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

// A USB stick.
export function Stick({ w = 34, h = 12 }: { w?: number; h?: number }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w - 9} height={h} rx={2.5} />
      <rect className="o" x={r1(w / 2 - 10)} y={r1(-h / 2 + 2)} width={10} height={r1(h - 4)} rx={0.8} />
      <path className="d" d={`M${r1(w / 2 - 7)} -1h4M${r1(w / 2 - 7)} 1.5h4`} />
    </g>
  );
}

// A USB cable, coiled.
export function Coil({ r = 18 }: { r?: number }) {
  return (
    <g>
      <circle className="o" r={r} />
      <circle className="d" r={r1(r * 0.72)} />
      <circle className="d" r={r1(r * 0.46)} />
      <path className="d" d={`M${r} 0C${r + 10} 0 ${r + 8} ${r * 0.7} ${r + 20} ${r * 0.7}`} />
      <rect className="o" x={r + 20} y={r1(r * 0.7 - 3.5)} width={12} height={7} rx={1.5} />
    </g>
  );
}

// A C-clamp seen from the side.
export function Clamp({ s = 1 }: { s?: number }) {
  const k = (v: number) => r1(v * s);
  return (
    <g>
      <path className="o" d={`M${k(-14)} ${k(-26)}H${k(16)}V${k(-18)}H${k(-6)}V${k(18)}H${k(16)}V${k(26)}H${k(-14)}Z`} />
      <path className="o" d={`M${k(9)} ${k(18)}V${k(40)}`} />
      <rect className="o" x={k(2)} y={k(40)} width={k(14)} height={k(5)} rx={1} />
      <rect className="o" x={k(4)} y={k(12)} width={k(10)} height={k(6)} rx={1} />
    </g>
  );
}

// A screwdriver lying down.
export function Driver({ len = 110 }: { len?: number }) {
  const hl = len * 0.42;
  return (
    <g>
      <rect className="o" x={r1(-len / 2)} y={-7} width={r1(hl)} height={14} rx={5} />
      {[0.25, 0.5, 0.75].map((t) => (
        <path key={t} className="d" d={`M${r1(-len / 2 + hl * t)} -7V7`} />
      ))}
      <rect className="o" x={r1(-len / 2 + hl)} y={-2.5} width={r1(len - hl - 6)} height={5} />
      <path className="o" d={`M${r1(len / 2 - 6)} -2.5L${r1(len / 2)} 0L${r1(len / 2 - 6)} 2.5Z`} />
    </g>
  );
}

// A game controller seen from above.
export function Pad({ w = 86, h = 50 }: { w?: number; h?: number }) {
  return (
    <g>
      <path
        className="o"
        d={`M${r1(-w / 2 + 14)} ${r1(-h / 2)}H${r1(w / 2 - 14)}C${r1(w / 2 + 2)} ${r1(-h / 2)} ${r1(w / 2 + 4)} ${r1(h / 2 + 4)} ${r1(w / 2 - 6)} ${r1(h / 2)}C${r1(w / 2 - 14)} ${r1(h / 2 - 4)} ${r1(w * 0.18)} ${r1(h * 0.18)} 0 ${r1(h * 0.18)}C${r1(-w * 0.18)} ${r1(h * 0.18)} ${r1(-w / 2 + 14)} ${r1(h / 2 - 4)} ${r1(-w / 2 + 6)} ${r1(h / 2)}C${r1(-w / 2 - 4)} ${r1(h / 2 + 4)} ${r1(-w / 2 - 2)} ${r1(-h / 2)} ${r1(-w / 2 + 14)} ${r1(-h / 2)}Z`}
      />
      <path className="d" d={`M${r1(-w * 0.3)} -6v10M${r1(-w * 0.3 - 5)} -1h10`} />
      {[
        [0.28, -7],
        [0.36, -1],
        [0.2, -1],
        [0.28, 5],
      ].map(([x, y], i) => (
        <circle key={i} className="d" cx={r1(w * x)} cy={y} r={2.4} />
      ))}
      <circle className="d" cx={r1(-w * 0.12)} cy={8} r={5} />
      <circle className="d" cx={r1(w * 0.12)} cy={8} r={5} />
    </g>
  );
}

// A screen seen from the front, with a face on it.
export function Screen({ s = 66 }: { s?: number }) {
  return (
    <g>
      <rect className="o" x={-s / 2} y={-s / 2} width={s} height={s} rx={6} />
      <rect className="d" x={r1(-s / 2 + 6)} y={r1(-s / 2 + 6)} width={r1(s - 12)} height={r1(s - 12)} rx={3} />
      <circle className="d" cx={r1(-s * 0.16)} cy={r1(-s * 0.06)} r={r1(s * 0.07)} />
      <circle className="d" cx={r1(s * 0.16)} cy={r1(-s * 0.06)} r={r1(s * 0.07)} />
      <path className="d" d={`M${r1(-s * 0.12)} ${r1(s * 0.16)}Q0 ${r1(s * 0.24)} ${r1(s * 0.12)} ${r1(s * 0.16)}`} />
    </g>
  );
}

// A ball (squash ball feet).
export function Ball({ r = 13 }: { r?: number }) {
  return (
    <g>
      <circle className="o" r={r} />
      <path className="d" d={`M${r1(-r * 0.7)} ${r1(-r * 0.3)}Q0 ${r1(r * 0.3)} ${r1(r * 0.7)} ${r1(-r * 0.3)}`} />
      <circle className="d" cx={r1(r * 0.3)} cy={r1(-r * 0.45)} r={1.5} />
    </g>
  );
}

// A printed plate or bracket: a rounded rectangle with a cutout and bolt holes.
export function Plate({ w, h, cut = true }: { w: number; h: number; cut?: boolean }) {
  return (
    <g>
      <rect className="o" x={-w / 2} y={-h / 2} width={w} height={h} rx={r1(Math.min(w, h) * 0.18)} />
      {cut && <rect className="d" x={r1(-w * 0.32)} y={r1(-h * 0.22)} width={r1(w * 0.64)} height={r1(h * 0.44)} rx={r1(Math.min(w, h) * 0.12)} />}
      {[-1, 1].map((sx) => (
        <circle key={sx} className="d" cx={r1(sx * (w / 2 - 6))} cy={0} r={1.8} />
      ))}
    </g>
  );
}
