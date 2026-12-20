// Pupper v3, side view facing right, as an exploded assembly drawing. Part numbers match ROBOTS.dog.parts.
// The far-side legs sit a little behind and above the near-side ones.

import { Ball, Bolt, Brick, Can, Disc, Driver, Link, Pad, Pcb, Plate, Screen, Stick } from "./kit";
import { seg } from "./geo";
import type { Geom, Piece } from "./types";

function leg(hx: number, side: 1 | -1, far: boolean): Piece[] {
  const o = far ? { x: 22, y: -14 } : { x: 0, y: 0 };
  const hip: [number, number] = [hx + o.x, 432 + o.y];
  const knee: [number, number] = [hx - 26 + o.x, 530 + o.y];
  const foot: [number, number] = [hx + 4 + o.x, 630 + o.y];
  const u = seg(hip, knee);
  const l = seg(knee, foot);
  const ex = (k: number) => ({ ex: side * (10 + 8 * k), ey: 11 * k });
  const t = `${side > 0 ? "f" : "r"}${far ? "2" : "1"}`;
  return [
    { part: 11, key: `ab-${t}`, x: hip[0], y: 404 + o.y, ...ex(1), r: 26, shape: <Can len={50} dia={42} axis="h" /> },
    { part: 10, key: `hp-${t}`, x: hip[0], y: hip[1], ...ex(2), r: 24, shape: <Disc r={23} /> },
    { part: 1, key: `ul-${t}`, x: u.x, y: u.y, rot: u.rot, ...ex(3), r: 40, shape: <Link len={u.len + 8} w={26} /> },
    { part: 12, key: `kn-${t}`, x: knee[0], y: knee[1], ...ex(4), r: 20, shape: <Disc r={19} /> },
    { part: 1, key: `ll-${t}`, x: l.x, y: l.y, rot: l.rot, ...ex(5), r: 40, shape: <Link len={l.len + 6} w={20} /> },
    { part: 13, key: `ft-${t}`, x: foot[0], y: foot[1] + 10, ...ex(6), r: 14, shape: <Ball r={13} /> },
  ];
}

const F = 1010;
const R = 690;

const pieces: Piece[] = [
  ...leg(R, -1, true),
  ...leg(F, 1, true),
  { part: 1, key: "body-lo", x: 850, y: 404, ex: 0, ey: 0, r: 120, shape: <Plate w={392} h={46} /> },
  { part: 1, key: "body-up", x: 850, y: 356, ex: 0, ey: -118, r: 120, shape: <Plate w={392} h={46} cut={false} /> },
  { part: 2, key: "bolt-r", x: 690, y: 326, ex: -10, ey: -150, r: 8, shape: <Bolt /> },
  { part: 2, key: "bolt-f", x: 1010, y: 326, ex: 10, ey: -150, r: 8, shape: <Bolt /> },
  { part: 3, key: "pi", x: 800, y: 382, ex: -40, ey: -168, r: 40, shape: <Pcb w={84} h={52} chips={2} /> },
  { part: 8, key: "hdr", x: 806, y: 360, ex: -40, ey: -214, r: 22, shape: <Plate w={46} h={7} cut={false} /> },
  { part: 4, key: "hat", x: 816, y: 372, ex: -20, ey: -262, r: 40, shape: <Pcb w={84} h={40} chips={1} /> },
  { part: 5, key: "pwr", x: 960, y: 388, ex: 70, ey: -168, r: 30, shape: <Pcb w={58} h={34} chips={1} header={false} /> },
  { part: 7, key: "usb", x: 706, y: 392, ex: -110, ey: -150, r: 18, shape: <Stick /> },
  { part: 6, key: "face", x: 1086, y: 344, ex: 96, ey: -60, r: 36, shape: <Screen s={68} /> },
  { part: 9, key: "bat-1", x: 812, y: 450, ex: -16, ey: 120, r: 38, shape: <Brick w={72} h={30} lead={false} label="20V" /> },
  { part: 9, key: "bat-2", x: 890, y: 450, ex: 16, ey: 120, r: 38, shape: <Brick w={72} h={30} lead={false} label="20V" /> },
  ...leg(R, -1, false),
  ...leg(F, 1, false),
  { part: 14, key: "pad", x: 476, y: 610, ex: -40, ey: 14, r: 44, shape: <Pad /> },
  { part: 15, key: "tools", x: 1232, y: 646, ex: 40, ey: 10, r: 50, shape: <Driver len={110} /> },
];

export const DOG: Geom = {
  viewBox: [-40, 20, 1700, 834],
  compactBox: [410, 80, 900, 690],
  colL: 486,
  colR: 1214,
  pieces,
  callouts: [
    { part: 3, side: "l", y: 160, piece: "pi" },
    { part: 7, side: "l", y: 230, piece: "usb" },
    { part: 2, side: "l", y: 300, piece: "bolt-r" },
    { part: 10, side: "l", y: 400, piece: "hp-r1" },
    { part: 12, side: "l", y: 470, piece: "kn-r1" },
    { part: 14, side: "l", y: 560, piece: "pad" },
    { part: 4, side: "r", y: 110, piece: "hat" },
    { part: 5, side: "r", y: 180, piece: "pwr" },
    { part: 6, side: "r", y: 250, piece: "face" },
    { part: 1, side: "r", y: 320, piece: "body-up" },
    { part: 11, side: "r", y: 400, piece: "ab-f1" },
    { part: 9, side: "r", y: 470, piece: "bat-2" },
    { part: 13, side: "r", y: 560, piece: "ft-f1" },
  ],
  axes: "M850 80V700",
  ground: "M420 654H1300",
};
