// The robot dog, Pupper v3 (Stanford Student Robotics), as a 3D model. A printed body on four legs with twelve
// GIM4305 actuators, a Raspberry Pi stack on top, a face screen at the front, two DeWalt batteries underneath,
// squash-ball feet, and its controller and tools on the floor. Every piece belongs to one part on ROBOTS.dog.parts.
// See kit3d.ts for how pieces are drawn.

import * as THREE from "three";
import { makeBuilder, rbox, cyl, bar, type Mats, type Shape, type Built, type V3 } from "./kit3d";

const FLAT_X: V3 = [0, 0, Math.PI / 2]; // a cylinder lying along x
const ALONG_Z: V3 = [Math.PI / 2, 0, 0]; // a cylinder along z

// A GIM4305 pancake actuator along x (side = which way its output faces) or along z.
function gim(axis: "x" | "z", side = 1): Shape[] {
  const rot = axis === "x" ? FLAT_X : ALONG_Z;
  const o = (k: number): V3 => (axis === "x" ? [side * k, 0, 0] : [0, 0, side * k]);
  return [
    { geo: cyl(0.024, 0.024), mat: "graphite", rot },
    { geo: cyl(0.019, 0.005), mat: "alu", at: o(0.0145), rot },
    { geo: cyl(0.025, 0.006), mat: "graphite", at: o(-0.011), rot },
    { geo: cyl(0.006, 0.004, 12), mat: "dark", at: o(0.0185), rot, fine: true },
  ];
}

export function buildDog(mats: Mats): Built {
  const { add, done } = makeBuilder(mats, 2.0);

  const BY = 0.19; // body center height
  const top = BY + 0.0325;

  // ── 01 printed body and legs ──
  add(1, "body", [0, BY, 0], [0, 0, 0], [
    { geo: rbox(0.105, 0.065, 0.25, 0.014), mat: "shell" },
    { geo: rbox(0.07, 0.004, 0.16, 0.002), mat: "shell", at: [0, 0.034, -0.01] },
    { geo: rbox(0.106, 0.008, 0.18, 0.003), mat: "graphite", at: [0, -0.018, 0], fine: true },
  ]);

  for (const s of [-1, 1] as const)
    for (const f of [-1, 1] as const) {
      const sd = `${s > 0 ? "l" : "r"}${f > 0 ? "f" : "b"}`;
      const hip: V3 = [s * 0.078, BY - 0.01, f * 0.1];
      const legX = s * 0.124;
      const H: V3 = [legX, hip[1], hip[2]];
      const K: V3 = [legX, H[1] - 0.08, H[2] - 0.034];
      const F: V3 = [legX, 0.02, H[2] - 0.004];
      const rel = (p: V3): V3 => [p[0] - H[0], p[1] - H[1], p[2] - H[2]];

      // printed bracket from the abduction motor out to the hip motor
      add(1, `bracket-${sd}`, [s * 0.06, BY - 0.004, f * 0.152], [s * 0.04, 0, f * 0.05], [
        { geo: rbox(0.085, 0.05, 0.008, 0.004), mat: "shell" },
        { geo: rbox(0.05, 0.006, 0.062, 0.003), mat: "shell", at: [s * 0.018, 0.021, f * -0.03] },
      ]);
      // upper and lower leg, and the rod that drives the knee
      add(1, `legs-${sd}`, H, [s * 0.1, 0, 0], [
        bar([0, 0, 0], rel(K), 0.01, 0.026, "shell", 0.004),
        bar(rel(K), rel(F), 0.01, 0.022, "shell", 0.004),
        bar([-s * 0.006, 0.004, -0.016], [rel(K)[0] - s * 0.006, rel(K)[1] + 0.012, rel(K)[2] + 0.012], 0.004, 0.006, "alu", 0.0015, true),
      ]);

      add(11, `abduction-${sd}`, [s * 0.036, BY - 0.004, f * 0.137], [s * 0.02, 0.03, f * 0.09], gim("z", f));
      add(10, `hip-${sd}`, hip, [s * 0.06, 0.02, f * 0.02], gim("x", s));
      add(12, `knee-${sd}`, [s * 0.104, hip[1], hip[2]], [s * 0.1, 0.03, f * 0.02], gim("x", s));
      add(13, `foot-${sd}`, F, [s * 0.14, 0, f * 0.03], [
        { geo: new THREE.SphereGeometry(0.02, 20, 14), mat: "dark" },
        { geo: cyl(0.0042, 0.002, 12), mat: "tape", at: [s * 0.0195, 0.003, 0], rot: FLAT_X, fine: true },
      ]);
    }

  // ── 02 fasteners ──
  add(2, "bolts", [0, top, 0], [0, 0.13, 0], [
    ...[-1, 1].flatMap((sx) => [-0.105, 0, 0.105].map((z): Shape => ({ geo: cyl(0.0038, 0.004, 8), mat: "dark", at: [sx * 0.042, 0.002, z] }))),
  ]);

  // ── 03–08 electronics on top ──
  add(3, "pi", [0, top + 0.008, -0.035], [0, 0.08, 0], [
    { geo: rbox(0.056, 0.004, 0.085, 0.002), mat: "graphite" },
    { geo: rbox(0.016, 0.003, 0.016, 0.001), mat: "alu", at: [-0.006, 0.0035, 0.008] },
    { geo: rbox(0.018, 0.014, 0.017, 0.001), mat: "alu", at: [-0.015, 0.009, -0.034], fine: true },
    { geo: rbox(0.016, 0.013, 0.017, 0.001), mat: "alu", at: [0.012, 0.0085, -0.034], fine: true },
  ]);
  add(8, "header", [0.022, top + 0.016, -0.035], [0.02, 0.13, 0], [{ geo: rbox(0.006, 0.01, 0.052, 0.001), mat: "dark" }]);
  add(4, "hat", [0, top + 0.026, -0.04], [0, 0.18, 0], [
    { geo: rbox(0.056, 0.004, 0.065, 0.002), mat: "graphite" },
    { geo: rbox(0.012, 0.008, 0.03, 0.001), mat: "dark", at: [-0.016, 0.006, 0.006], fine: true },
    ...[-0.02, -0.008, 0.004].map((z): Shape => ({ geo: rbox(0.008, 0.006, 0.008, 0.001), mat: "dark", at: [0.017, 0.005, z], fine: true })),
  ]);
  add(5, "power", [0, top + 0.004, -0.098], [0, 0.1, -0.1], [
    { geo: rbox(0.05, 0.004, 0.034, 0.002), mat: "graphite" },
    { geo: rbox(0.012, 0.004, 0.006, 0.001), mat: "tape", at: [-0.028, 0, 0.008] },
    { geo: rbox(0.012, 0.004, 0.006, 0.001), mat: "tape", at: [0.028, 0, 0.008] },
    { geo: rbox(0.03, 0.008, 0.008, 0.001), mat: "dark", at: [0, 0.006, -0.008], fine: true },
  ]);
  add(7, "storage", [0.012, top + 0.017, -0.091], [0.08, 0.06, -0.06], [
    { geo: rbox(0.014, 0.006, 0.032, 0.002), mat: "dark" },
    { geo: rbox(0.012, 0.0045, 0.008, 0.001), mat: "alu", at: [0, 0, 0.018], fine: true },
  ]);
  add(6, "screen", [0, BY + 0.092, 0.118], [0, 0.06, 0.14], [
    { geo: rbox(0.104, 0.104, 0.012, 0.006), mat: "graphite" },
    { geo: rbox(0.09, 0.08, 0.002, 0.002), mat: "dark", at: [0, 0.004, 0.0065], fine: true },
    { geo: rbox(0.02, 0.024, 0.002, 0.007), mat: "tape", at: [-0.021, 0.008, 0.008], fine: true },
    { geo: rbox(0.02, 0.024, 0.002, 0.007), mat: "tape", at: [0.021, 0.008, 0.008], fine: true },
    { geo: rbox(0.03, 0.03, 0.026, 0.004), mat: "shell", at: [0, -0.056, -0.012] },
  ], [-0.22, 0, 0]);

  // ── 09 batteries underneath ──
  const battery = (z: number, ex: V3) =>
    add(9, `battery-${z > 0 ? "f" : "b"}`, [0, BY - 0.0325 - 0.026, z], ex, [
      { geo: rbox(0.07, 0.036, 0.085, 0.006), mat: "graphite", at: [0, -0.004, 0] },
      { geo: rbox(0.072, 0.016, 0.087, 0.004), mat: "tape", at: [0, 0.018, 0] },
      { geo: rbox(0.02, 0.006, 0.012, 0.002), mat: "dark", at: [0, -0.004, 0.044], fine: true },
    ]);
  battery(0.048, [0.17, -0.06, 0.03]);
  battery(-0.048, [-0.17, -0.06, -0.03]);

  // ── 14 controller and 15 tools, on the floor ──
  add(14, "controller", [0.15, 0.016, 0.25], [0.06, 0, 0.1], [
    { geo: rbox(0.1, 0.03, 0.05, 0.014), mat: "shell", at: [0, 0, 0.004] },
    { geo: rbox(0.03, 0.028, 0.062, 0.013), mat: "shell", at: [-0.04, -0.001, -0.026], rot: [0, -0.35, 0] },
    { geo: rbox(0.03, 0.028, 0.062, 0.013), mat: "shell", at: [0.04, -0.001, -0.026], rot: [0, 0.35, 0] },
    { geo: rbox(0.044, 0.004, 0.024, 0.003), mat: "dark", at: [0, 0.015, 0.008], fine: true },
    { geo: cyl(0.008, 0.008, 16), mat: "dark", at: [-0.018, 0.016, -0.012], fine: true },
    { geo: cyl(0.008, 0.008, 16), mat: "dark", at: [0.018, 0.016, -0.012], fine: true },
  ], [0, -0.5, 0]);
  add(15, "tools", [-0.16, 0, 0.21], [-0.08, 0, 0.08], [
    { geo: cyl(0.016, 0.085, 20), mat: "graphite", at: [0, 0.016, 0], rot: FLAT_X },
    { geo: cyl(0.0166, 0.02, 20), mat: "tape", at: [0.022, 0.016, 0], rot: FLAT_X },
    { geo: cyl(0.0032, 0.03, 8), mat: "alu", at: [0.057, 0.016, 0], rot: FLAT_X },
    { geo: rbox(0.014, 0.012, 0.045, 0.004), mat: "shell", at: [-0.006, 0.006, 0.05] },
    { geo: cyl(0.004, 0.01, 10), mat: "dark", at: [-0.006, 0.006, 0.077], rot: ALONG_Z, fine: true },
  ], [0, 0.5, 0]);

  return done({ target: [0, 0.27, 0.05], dist: 2.3, distNarrow: 3.1, lift: 0.18 });
}
