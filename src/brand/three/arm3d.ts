// The arm, SO-101 (TheRobotStudio × Hugging Face), as a 3D model. Six STS3215 servos on a printed frame, with the
// rest of its kit (bus board, power supply, cables, clamps, screwdrivers) laid out on the floor around the base.
// Every piece belongs to one part on ROBOTS.arm.parts. See kit3d.ts for how pieces are drawn.

import * as THREE from "three";
import { makeBuilder, rbox, cyl, bar, servo, orient, type Mats, type Shape, type Built, type V3 } from "./kit3d";

const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const deg = (d: number) => (d * Math.PI) / 180;
const FLAT_X: V3 = [0, 0, Math.PI / 2]; // a cylinder lying along x
const FLAT: V3 = [-Math.PI / 2, 0, 0]; // a torus lying on the floor

export function buildArm(mats: Mats): Built {
  const { add, done } = makeBuilder(mats, 2.6);

  // the pose: shoulder, elbow, wrist flex, wrist roll, gripper
  const S: V3 = [0, 0.1, 0];
  const d1: V3 = [0, Math.cos(deg(15)), Math.sin(deg(15))];
  const E = add3(S, d1, 0.112);
  const d2: V3 = [0, -Math.sin(deg(10)), Math.cos(deg(10))];
  const W = add3(E, d2, 0.13);
  const d3: V3 = [0, -Math.sin(deg(55)), Math.cos(deg(55))];
  const R = add3(W, d3, 0.045);
  const G = add3(R, d3, 0.032);
  const d4: V3 = [0, -0.9, 0.436];
  const X: V3 = [1, 0, 0];
  const local = (p: V3, o: V3): V3 => [p[0] - o[0], p[1] - o[1], p[2] - o[2]];

  // ── 01 printed frame ──
  add(1, "base", [0, 0, 0], [0.0, 0.0, 0.0], [
    { geo: rbox(0.1, 0.012, 0.09, 0.006), mat: "shell", at: [0, 0.006, -0.005] },
    { geo: rbox(0.03, 0.006, 0.001, 0.0005), mat: "tape", at: [0.026, 0.006, 0.0405], fine: true },
  ]);
  add(1, "turntable", [0, 0.055, 0], [0.0, 0.03, 0.0], [
    { geo: cyl(0.032, 0.008), mat: "shell" },
    { geo: rbox(0.03, 0.018, 0.04, 0.004), mat: "shell", at: [0, 0.013, -0.004] },
  ]);
  const e = local(E, S);
  add(1, "upper", S, [-0.053, 0.022, 0.0], [-1, 1].map((sx) => bar([sx * 0.024, 0, 0], [sx * 0.024, e[1], e[2]], 0.005, 0.03, "shell", 0.002)));
  add(1, "forearm", E, [-0.06, 0.045, 0.0], [bar(local(add3(E, d2, 0.022), E), local(add3(W, d2, -0.012), E), 0.022, 0.028, "shell", 0.006)]);
  const r = local(R, W);
  add(1, "wrist", W, [-0.06, 0.038, 0.015], [-1, 1].map((sx) => bar([sx * 0.024, 0, 0], [sx * 0.024, r[1], r[2]], 0.005, 0.026, "shell", 0.002)));
  add(1, "jaws", G, [-0.038, -0.015, 0.06], [
    bar(local(add3(G, d3, -0.008), G), local(add3(G, d3, 0.008), G), 0.05, 0.03, "shell", 0.005),
    bar([-0.014, 0, 0], add3([-0.014, 0, 0], d4, 0.06), 0.008, 0.018, "shell", 0.003),
    bar([0.014, 0, 0], add3([0.03, 0, 0], d4, 0.055), 0.008, 0.018, "shell", 0.003),
  ]);

  // ── 02–07 servos ──
  add(2, "base-servo", [0, 0.0295, 0], [0.09, 0.0, 0.06], servo([0, 1, 0], X));
  add(3, "shoulder-servo", S, [0.068, 0.022, 0.0], servo(X, d1));
  add(4, "elbow-servo", E, [0.068, 0.045, 0.0], servo(X, d1));
  add(5, "wrist-flex-servo", W, [0.068, 0.038, 0.022], servo(X, d2));
  add(6, "wrist-roll-servo", R, [0.053, 0.0, 0.06], servo(d3, X));
  add(7, "gripper-servo", add3(G, [0.045, 0, -0.004]), [0.068, -0.015, 0.053], servo(X, d3.map((v) => -v) as V3));

  // ── the rest of the kit, on the floor ──
  add(8, "board", [-0.1, 0, -0.045], [-0.045, 0.0, -0.045], [
    { geo: rbox(0.048, 0.003, 0.066, 0.001), mat: "graphite", at: [0, 0.0045, 0] },
    { geo: rbox(0.03, 0.008, 0.008, 0.001), mat: "dark", at: [0, 0.01, 0.026] },
    { geo: rbox(0.01, 0.006, 0.012, 0.001), mat: "alu", at: [0.012, 0.009, -0.03], fine: true },
    ...[-0.012, 0, 0.012].map((x): Shape => ({ geo: rbox(0.007, 0.006, 0.01, 0.001), mat: "dark", at: [x, 0.009, -0.006], fine: true })),
  ]);
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.042, 0.008, 0], [-0.07, 0.004, 0.02], [-0.1, 0.004, 0.0], [-0.13, 0.004, 0.03]].map((p) => new THREE.Vector3(...(p as V3)))), 24, 0.003, 6, false);
  add(9, "psu", [0.125, 0, -0.06], [0.053, 0.0, -0.045], [
    { geo: rbox(0.085, 0.032, 0.05, 0.008), mat: "dark", at: [0, 0.016, 0] },
    { geo: rbox(0.05, 0.001, 0.03, 0.0005), mat: "graphite", at: [0, 0.0325, 0], fine: true },
    { geo: tail, mat: "dark", at: [0, 0, 0] },
  ]);
  add(10, "usb", [-0.11, 0, 0.075], [-0.045, 0.0, 0.038], [
    { geo: new THREE.TorusGeometry(0.028, 0.0028, 8, 40), mat: "dark", at: [0, 0.003, 0], rot: FLAT },
    { geo: new THREE.TorusGeometry(0.023, 0.0028, 8, 40), mat: "dark", at: [0.004, 0.0085, 0.003], rot: FLAT },
    { geo: rbox(0.008, 0.005, 0.014, 0.001), mat: "alu", at: [0.03, 0.003, 0.004], fine: true },
  ]);
  const clamp = (at: V3, turn: number): Shape[] =>
    orient(
      [
        { geo: new THREE.TorusGeometry(0.022, 0.005, 8, 28, Math.PI * 1.3), mat: "graphite", rot: [-Math.PI / 2, 0, Math.PI * 0.85] },
        { geo: cyl(0.0028, 0.05, 10), mat: "alu", at: [0, 0, 0.004], rot: [Math.PI / 2, 0, 0] },
        { geo: cyl(0.0024, 0.026, 10), mat: "alu", at: [0, 0, -0.024], rot: FLAT_X, fine: true },
      ],
      [0, 1, 0],
      [Math.cos(turn), 0, Math.sin(turn)],
      at,
    );
  add(11, "clamps", [0.12, 0.006, 0.065], [0.053, 0.0, 0.045], [...clamp([0, 0, 0], 0.3), ...clamp([0.022, 0, 0.052], -0.4)]);
  const driver = (z: number, len: number): Shape[] => [
    { geo: cyl(0.007, 0.05, 16), mat: "graphite", at: [0, 0, z], rot: FLAT_X },
    { geo: cyl(0.0074, 0.012, 16), mat: "tape", at: [0.012, 0, z], rot: FLAT_X },
    { geo: cyl(0.0016, len, 8), mat: "alu", at: [0.025 + len / 2, 0, z], rot: FLAT_X },
  ];
  add(12, "drivers", [-0.06, 0.007, 0.135], [-0.038, 0.0, 0.06], [...driver(0, 0.04), ...driver(0.022, 0.032)]);

  return done({ target: [0, 0.2, 0.14], dist: 2.25, distNarrow: 3.2, lift: 0.2 });
}
