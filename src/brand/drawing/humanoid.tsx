// Berkeley Humanoid Lite, front view, as an exploded assembly drawing.
// Part numbers match ROBOTS.humanoid.parts. Image-left is the robot's right side.

import { Board, Bolt, Can, Disc, Foot, Frame, Gripper, Harness, Link } from "./kit";
import type { Geom, Piece } from "./types";

const CX = 850;
const TORSO_Y = 265;

function arm(side: 1 | -1): Piece[] {
  const th = (16 * Math.PI) / 180;
  const d = { x: side * Math.sin(th), y: Math.cos(th) }; // down the arm
  const n = { x: side * Math.cos(th), y: -Math.sin(th) }; // away from the body
  const ax = CX + side * 112;
  const ay = 222;
  const rot = -16 * side;
  const at = (u: number) => ({ x: ax + d.x * u, y: ay + d.y * u });
  const ex = (k: number) => ({ ex: n.x * (12 + 10 * k) + d.x * 10 * k, ey: n.y * (12 + 10 * k) + d.y * 10 * k });
  const s = side > 0 ? "r" : "l";
  return [
    { part: 12, key: `sp-${s}`, x: CX + side * 104, y: 196, ...ex(1), r: 26, shape: <Can len={38} dia={46} axis="h" /> },
    { part: 13, key: `sr-${s}`, ...at(26), rot, ...ex(2), r: 22, shape: <Disc r={21} /> },
    { part: 14, key: `sy-${s}`, ...at(72), rot, ...ex(3), r: 22, shape: <Can len={28} dia={40} axis="v" /> },
    { part: 19, key: `ua-${s}`, ...at(124), rot, ...ex(4), r: 36, shape: <Link len={70} w={28} /> },
    { part: 15, key: `ep-${s}`, ...at(182), rot, ...ex(5), r: 23, shape: <Can len={40} dia={42} axis="h" /> },
    { part: 16, key: `ey-${s}`, ...at(224), rot, ...ex(6), r: 18, shape: <Can len={26} dia={34} axis="v" /> },
    { part: 19, key: `fa-${s}`, ...at(264), rot, ...ex(7), r: 27, shape: <Link len={52} w={24} /> },
    { part: 17, key: `gr-${s}`, ...at(314), rot, ...ex(8), r: 24, shape: <Gripper /> },
  ];
}

function leg(side: 1 | -1): Piece[] {
  const x = CX + side * 34;
  const ex = (k: number) => ({ ex: side * (4 + 5 * k), ey: 7 * k });
  const s = side > 0 ? "r" : "l";
  return [
    { part: 8, key: `hr-${s}`, x, y: 378, ...ex(1), r: 22, b: [side * 46, -12], shape: <Disc r={22} /> },
    { part: 9, key: `hy-${s}`, x, y: 420, ...ex(2), r: 23, b: [side * 50, 0], shape: <Can len={28} dia={44} axis="v" /> },
    { part: 6, key: `hp-${s}`, x, y: 466, ...ex(3), r: 25, shape: <Can len={46} dia={48} axis="h" /> },
    { part: 19, key: `th-${s}`, x, y: 536, ...ex(4), r: 44, shape: <Link len={86} w={32} /> },
    { part: 7, key: `kn-${s}`, x, y: 602, ...ex(5), r: 24, shape: <Can len={44} dia={46} axis="h" /> },
    { part: 19, key: `sh-${s}`, x, y: 668, ...ex(6), r: 40, shape: <Link len={80} w={28} /> },
    { part: 10, key: `ap-${s}`, x, y: 728, ...ex(7), r: 21, b: [side * 50, -6], shape: <Can len={40} dia={40} axis="h" /> },
    { part: 11, key: `ar-${s}`, x, y: 762, ...ex(8), r: 16, b: [side * 44, 6], shape: <Disc r={16} /> },
    { part: 19, key: `ft-${s}`, x: x + side * 6, y: 788, ...ex(9), r: 30, shape: <Foot /> },
  ];
}

const harness = (
  <Harness
    d={`M-26 34C-46 10 -50 -30 -58 -70C-62 -82 -74 -88 -90 -88M26 34C46 10 50 -30 58 -70C62 -82 74 -88 90 -88M-20 52C-28 72 -32 92 -34 104M20 52C28 72 32 92 34 104`}
  />
);

const pieces: Piece[] = [
  { part: 21, key: "wire", x: CX, y: TORSO_Y, ex: 0, ey: 0, r: 60, b: [-112, 62], shape: harness },
  { part: 1, key: "frame", x: CX, y: TORSO_Y, ex: 0, ey: 0, r: 70, shape: <Frame w={136} h={176} /> },
  { part: 4, key: "pc", x: CX, y: 224, ex: -165, ey: -128, r: 44, shape: <Board w={96} h={36} kind="pc" /> },
  { part: 18, key: "hub-l", x: CX - 34, y: 260, ex: -118, ey: -110, r: 14, shape: <Board w={26} h={14} kind="hub" /> },
  { part: 18, key: "hub-r", x: CX + 34, y: 260, ex: 118, ey: -110, r: 14, shape: <Board w={26} h={14} kind="hub" /> },
  { part: 2, key: "imu", x: CX, y: 260, ex: 0, ey: -178, r: 12, shape: <Board w={18} h={18} kind="imu" /> },
  { part: 5, key: "can-1", x: CX - 74, y: 236, ex: -16, ey: -86, r: 12, shape: <Board w={12} h={20} kind="can" /> },
  { part: 5, key: "can-2", x: CX - 74, y: 300, ex: 4, ey: -150, r: 12, shape: <Board w={12} h={20} kind="can" /> },
  { part: 5, key: "can-3", x: CX + 74, y: 236, ex: 16, ey: -86, r: 12, shape: <Board w={12} h={20} kind="can" /> },
  { part: 5, key: "can-4", x: CX + 74, y: 300, ex: -4, ey: -150, r: 12, shape: <Board w={12} h={20} kind="can" /> },
  { part: 3, key: "bat", x: CX, y: 306, ex: 172, ey: -206, r: 44, shape: <Board w={84} h={44} kind="battery" /> },
  ...[-1, 1].flatMap((sx): Piece[] => [
    { part: 20, key: `bt-t${sx}`, x: CX + sx * 76, y: 168, ex: sx * 10, ey: -30, r: 8, b: [sx * -26, -26], shape: <Bolt /> },
    { part: 20, key: `bt-b${sx}`, x: CX + sx * 58, y: 343, ex: sx * 0, ey: 0, r: 8, shape: <Bolt /> },
  ]),
  ...leg(-1),
  ...leg(1),
  ...arm(-1),
  ...arm(1),
];

export const HUMANOID: Geom = {
  viewBox: [-40, 46, 1700, 834],
  compactBox: [528, 60, 644, 820],
  colL: 486,
  colR: 1214,
  pieces,
  callouts: [
    { part: 4, side: "l", y: 92, piece: "pc" },
    { part: 18, side: "l", y: 150, piece: "hub-l" },
    { part: 12, side: "l", y: 212, piece: "sp-l" },
    { part: 13, side: "l", y: 272, piece: "sr-l" },
    { part: 15, side: "l", y: 332, piece: "ep-l" },
    { part: 17, side: "l", y: 392, piece: "gr-l" },
    { part: 2, side: "r", y: 76, piece: "imu" },
    { part: 3, side: "r", y: 130, piece: "bat" },
    { part: 5, side: "r", y: 184, piece: "can-4" },
    { part: 1, side: "r", y: 238, piece: "frame" },
    { part: 14, side: "r", y: 292, piece: "sy-r" },
    { part: 16, side: "r", y: 346, piece: "ey-r" },
    { part: 6, side: "r", y: 400, piece: "hp-r" },
    { part: 7, side: "r", y: 454, piece: "kn-r" },
    { part: 19, side: "r", y: 508, piece: "th-r" },
  ],
  axes: `M${CX} 40V880`,
};
