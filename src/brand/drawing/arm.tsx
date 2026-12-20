// SO-101 follower arm, side view, as an exploded assembly drawing. Part numbers match ROBOTS.arm.parts.

import { Brick, Clamp, Coil, Driver, Link, Pcb, Plate, Servo } from "./kit";
import { seg } from "./geo";
import type { Geom, Piece } from "./types";

const SH: [number, number] = [790, 600]; // shoulder axis
const EL: [number, number] = [842, 392]; // elbow axis
const WR: [number, number] = [1010, 352]; // wrist flex axis
const ua = seg(SH, EL);
const fa = seg(EL, WR);

const pieces: Piece[] = [
  // the table and what lies on it
  { part: 9, key: "psu", x: 560, y: 764, ex: -60, ey: 0, r: 36, shape: <Brick w={72} h={32} label="5V" /> },
  { part: 8, key: "board", x: 640, y: 704, ex: -50, ey: -50, r: 34, shape: <Pcb w={62} h={40} chips={2} /> },
  { part: 10, key: "usb", x: 610, y: 640, ex: -40, ey: -60, r: 20, shape: <Coil r={16} /> },
  { part: 12, key: "driver", x: 1090, y: 772, ex: 50, ey: 6, r: 50, shape: <Driver len={112} /> },
  { part: 11, key: "clamp-l", x: 712, y: 800, ex: -36, ey: 30, r: 24, shape: <Clamp /> },
  { part: 11, key: "clamp-r", x: 880, y: 800, ex: 36, ey: 30, r: 24, shape: <Clamp /> },
  // printed frame first, so the servos sit on top of it
  { part: 1, key: "base", x: 796, y: 772, ex: 0, ey: 40, r: 60, shape: <Plate w={196} h={22} /> },
  { part: 1, key: "bracket", x: 792, y: 660, ex: -84, ey: -20, r: 36, shape: <Plate w={64} h={86} /> },
  { part: 1, key: "upper", x: ua.x, y: ua.y, rot: ua.rot, ex: -70, ey: -70, r: 40, shape: <Link len={ua.len + 10} w={34} /> },
  { part: 1, key: "fore", x: fa.x, y: fa.y, rot: fa.rot, ex: 16, ey: -96, r: 40, shape: <Link len={fa.len + 6} w={30} /> },
  { part: 1, key: "jaw-f", x: WR[0] + 16, y: WR[1] + 118, rot: -6, ex: 64, ey: 30, r: 34, shape: <Plate w={28} h={72} /> },
  { part: 1, key: "jaw-m", x: WR[0] + 50, y: WR[1] + 150, rot: -22, ex: 84, ey: 52, r: 28, shape: <Plate w={20} h={56} /> },
  // servos, base up
  { part: 2, key: "pan", x: 796, y: 738, ex: -110, ey: 6, r: 30, shape: <Servo w={58} h={40} horn="top" /> },
  { part: 3, key: "lift", x: SH[0], y: SH[1], rot: ua.rot - 90, ex: -120, ey: -54, r: 28, shape: <Servo w={54} h={38} /> },
  { part: 4, key: "elbow", x: EL[0], y: EL[1], rot: fa.rot + 90, ex: -40, ey: -112, r: 26, shape: <Servo w={50} h={36} /> },
  { part: 5, key: "flex", x: WR[0], y: WR[1], rot: 0, ex: 70, ey: -96, r: 24, shape: <Servo w={46} h={32} /> },
  { part: 6, key: "roll", x: WR[0] + 22, y: WR[1] + 50, rot: 180, ex: 88, ey: -40, r: 22, shape: <Servo w={40} h={30} horn="top" /> },
  { part: 7, key: "grip", x: WR[0] + 52, y: WR[1] + 104, rot: 90, ex: 96, ey: 10, r: 22, shape: <Servo w={40} h={28} /> },
];

export const ARM: Geom = {
  viewBox: [-40, 196, 1700, 834],
  compactBox: [430, 230, 860, 640],
  colL: 486,
  colR: 1214,
  pieces,
  callouts: [
    { part: 10, side: "l", y: 300, piece: "usb" },
    { part: 8, side: "l", y: 370, piece: "board" },
    { part: 3, side: "l", y: 440, piece: "lift" },
    { part: 2, side: "l", y: 510, piece: "pan" },
    { part: 9, side: "l", y: 580, piece: "psu" },
    { part: 4, side: "r", y: 250, piece: "elbow" },
    { part: 5, side: "r", y: 310, piece: "flex" },
    { part: 6, side: "r", y: 370, piece: "roll" },
    { part: 7, side: "r", y: 430, piece: "grip" },
    { part: 1, side: "r", y: 490, piece: "fore" },
    { part: 12, side: "r", y: 690, piece: "driver" },
  ],
  axes: `M${SH[0]} 300V840`,
  ground: "M420 790H1260",
};
