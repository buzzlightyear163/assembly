// Robot #001, Berkeley Humanoid Lite, as a 3D model made of simple shapes.
// Every piece belongs to one part on the parts list (ROBOTS.humanoid.parts) and has an assembled place and an
// exploded place. A piece is drawn twice: solid (with thin ink edges, like a technical illustration) and as dashed
// ink edges only. Funded parts show solid, the rest dashed.
// Units are meters. y is up, the robot faces +z.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Mats = {
  shell: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  alu: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  tape: THREE.MeshStandardMaterial;
};

export type Piece3D = {
  part: number;
  key: string;
  group: THREE.Group; // moved between home and home + explode
  home: THREE.Vector3;
  explode: THREE.Vector3;
  solid: THREE.Object3D[]; // meshes and their edge lines
  dash: THREE.LineSegments[];
  ghost: THREE.Mesh[]; // translucent fill shown for the next part
};

type Shape = { geo: THREE.BufferGeometry; mat: keyof Mats; at?: [number, number, number]; rot?: [number, number, number]; fine?: boolean }; // fine: a small detail, not drawn in the dashed outline

const AXIS_ROT: Record<"x" | "y" | "z", [number, number, number]> = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };

function rbox(w: number, h: number, d: number, r: number) {
  return new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
}
function cyl(r: number, h: number, seg = 32) {
  return new THREE.CylinderGeometry(r, r, h, seg);
}

// An actuator: a graphite housing, an aluminum output plate with bolts, and a hub, along one axis.
function actuator(axis: "x" | "y" | "z", big: boolean, side = 1): Shape[] {
  const r = big ? 0.043 : 0.034;
  const h = big ? 0.052 : 0.042;
  const rot = AXIS_ROT[axis];
  const dir = new THREE.Vector3(axis === "x" ? side : 0, axis === "y" ? -1 : 0, axis === "z" ? 1 : 0);
  const out: Shape[] = [
    { geo: cyl(r, h), mat: "graphite", rot },
    { geo: cyl(r * 0.8, 0.008), mat: "alu", at: dir.clone().multiplyScalar(h / 2 + 0.004).toArray() as [number, number, number], rot },
    { geo: cyl(r * 0.3, 0.012), mat: "dark", at: dir.clone().multiplyScalar(h / 2 + 0.01).toArray() as [number, number, number], rot, fine: true },
    { geo: cyl(r * 1.04, 0.01), mat: "graphite", at: dir.clone().multiplyScalar(-h / 2 + 0.005).toArray() as [number, number, number], rot },
  ];
  // bolt circle on the output plate
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = new THREE.Vector3();
    const u = r * 0.6 * Math.cos(a),
      v = r * 0.6 * Math.sin(a);
    if (axis === "x") p.set(dir.x * (h / 2 + 0.009), u, v);
    else if (axis === "y") p.set(u, dir.y * (h / 2 + 0.009), v);
    else p.set(u, v, dir.z * (h / 2 + 0.009));
    out.push({ geo: cyl(0.0035, 0.004, 8), mat: "dark", at: p.toArray() as [number, number, number], rot, fine: true });
  }
  return out;
}

// A printed link between two joints: a rounded white bar.
function link(len: number, w = 0.048, d = 0.052): Shape[] {
  return [
    { geo: rbox(w, len, d, 0.018), mat: "shell" },
    { geo: rbox(w * 0.5, len * 0.62, 0.004, 0.002), mat: "graphite", at: [0, 0, d / 2 + 0.001], fine: true },
  ];
}

export function buildHumanoid(mats: Mats) {
  const root = new THREE.Group();
  const pieces: Piece3D[] = [];
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x141412, transparent: true, opacity: 0.55 });
  const dashMat = new THREE.LineDashedMaterial({ color: 0x141412, dashSize: 0.011, gapSize: 0.008, transparent: true, opacity: 0.6 });
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffd21a, transparent: true, opacity: 0.28, depthWrite: false });

  function add(part: number, key: string, home: [number, number, number], explode: [number, number, number], shapes: Shape[], tilt?: [number, number, number]) {
    const g = new THREE.Group();
    g.position.set(...home);
    if (tilt) g.rotation.set(...tilt);
    const p: Piece3D = { part, key, group: g, home: new THREE.Vector3(...home), explode: new THREE.Vector3(...explode), solid: [], dash: [], ghost: [] };
    for (const s of shapes) {
      const m = new THREE.Mesh(s.geo, mats[s.mat].clone());
      m.castShadow = true;
      m.receiveShadow = true;
      if (s.at) m.position.set(...s.at);
      if (s.rot) m.rotation.set(...s.rot);
      const eg = new THREE.EdgesGeometry(s.geo, 30);
      const edges = new THREE.LineSegments(eg, edgeMat.clone());
      edges.position.copy(m.position);
      edges.rotation.copy(m.rotation);
      const dl = new THREE.LineSegments(eg, dashMat.clone());
      dl.computeLineDistances();
      dl.position.copy(m.position);
      dl.rotation.copy(m.rotation);
      dl.userData.fine = !!s.fine;
      const gh = new THREE.Mesh(s.geo, ghostMat.clone());
      gh.position.copy(m.position);
      gh.rotation.copy(m.rotation);
      gh.visible = false;
      m.userData.part = part;
      gh.userData.part = part;
      g.add(m, edges, dl, gh);
      p.solid.push(m, edges);
      if (!s.fine) p.dash.push(dl);
      else dl.visible = false;
      p.ghost.push(gh);
    }
    root.add(g);
    pieces.push(p);
  }

  // ── torso: an aluminum extrusion frame ──
  const TY = 0.705,
    TW = 0.24,
    TH = 0.3,
    TD = 0.15,
    t = 0.014;
  const frame: Shape[] = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) frame.push({ geo: rbox(t, TH, t, 0.002), mat: "alu", at: [(sx * (TW - t)) / 2, 0, (sz * (TD - t)) / 2] });
  for (const y of [-TH / 2 + t / 2, 0, TH / 2 - t / 2])
    for (const sz of [-1, 1]) frame.push({ geo: rbox(TW, t, t, 0.002), mat: "alu", at: [0, y, (sz * (TD - t)) / 2] });
  for (const y of [-TH / 2 + t / 2, TH / 2 - t / 2]) for (const sx of [-1, 1]) frame.push({ geo: rbox(t, t, TD, 0.002), mat: "alu", at: [(sx * (TW - t)) / 2, y, 0] });
  frame.push({ geo: rbox(0.33, 0.022, 0.05, 0.006), mat: "alu", at: [0, TH / 2 + 0.006, 0] }); // shoulder bar
  frame.push({ geo: rbox(0.17, 0.02, 0.1, 0.006), mat: "alu", at: [0, -TH / 2 - 0.004, 0] }); // hip plate
  add(1, "frame", [0, TY, 0], [0, 0, 0], frame);

  // ── electronics inside the frame ──
  add(4, "pc", [0, TY + 0.085, 0], [0, 0.2, 0.26], [
    { geo: rbox(0.16, 0.045, 0.11, 0.008), mat: "graphite" },
    ...[-0.05, -0.03, -0.01, 0.01, 0.03].map((x): Shape => ({ geo: rbox(0.008, 0.03, 0.002, 0.001), mat: "dark", at: [x, 0, 0.056], fine: true })),
  ]);
  add(18, "hubs", [0, TY + 0.03, 0], [0, 0.12, 0.3], [
    { geo: rbox(0.04, 0.012, 0.03, 0.003), mat: "dark", at: [-0.055, 0, 0] },
    { geo: rbox(0.04, 0.012, 0.03, 0.003), mat: "dark", at: [0.055, 0, 0] },
  ]);
  add(2, "imu", [0, TY + 0.005, 0.02], [0, 0.04, 0.36], [
    { geo: rbox(0.03, 0.004, 0.03, 0.001), mat: "dark" },
    { geo: rbox(0.01, 0.004, 0.01, 0.001), mat: "graphite", at: [0, 0.004, 0] },
  ]);
  add(3, "battery", [0, TY - 0.075, 0], [0, -0.05, 0.32], [
    { geo: rbox(0.15, 0.06, 0.095, 0.01), mat: "graphite" },
    { geo: rbox(0.152, 0.018, 0.097, 0.004), mat: "tape" },
  ]);
  add(5, "can", [0, TY - 0.01, 0], [0, 0, 0.18], [
    ...[-1, 1].flatMap((sx): Shape[] => [
      { geo: rbox(0.012, 0.036, 0.022, 0.003), mat: "dark", at: [sx * (TW / 2 + 0.008), 0.05, 0.02] },
      { geo: rbox(0.012, 0.036, 0.022, 0.003), mat: "dark", at: [sx * (TW / 2 + 0.008), -0.02, 0.02] },
    ]),
  ]);
  const wire = (pts: [number, number, number][]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, 0.0055, 6, false);
  add(21, "wiring", [0, TY, -0.045], [0, 0.02, -0.2], [
    { geo: wire([[-0.03, -0.07, 0], [-0.08, 0.02, 0], [-0.11, 0.12, 0], [-0.16, 0.15, 0]]), mat: "dark" },
    { geo: wire([[0.03, -0.07, 0], [0.08, 0.02, 0], [0.11, 0.12, 0], [0.16, 0.15, 0]]), mat: "dark" },
    { geo: wire([[-0.02, -0.09, 0], [-0.05, -0.14, 0], [-0.07, -0.2, 0]]), mat: "dark" },
    { geo: wire([[0.02, -0.09, 0], [0.05, -0.14, 0], [0.07, -0.2, 0]]), mat: "dark" },
  ]);
  add(
    20,
    "bolts",
    [0, TY, 0],
    [0, 0, 0],
    [-1, 1].flatMap((sx) =>
      [-1, 1].map((sz): Shape => ({ geo: cyl(0.0065, 0.014, 6), mat: "dark", at: [sx * (TW / 2 - 0.007), TH / 2 + 0.024, sz * 0.018] })),
    ),
  );

  // ── shells ──
  add(19, "chest", [0, TY + 0.02, TD / 2 + 0.014], [0, 0.02, 0.5], [{ geo: rbox(0.25, 0.24, 0.022, 0.01), mat: "shell" }, { geo: rbox(0.05, 0.012, 0.004, 0.002), mat: "tape", at: [0.05, 0.07, 0.012] }]);
  add(19, "pelvis", [0, 0.53, 0], [0, -0.02, 0.24], [{ geo: rbox(0.19, 0.06, 0.13, 0.02), mat: "shell" }]);

  // ── legs ──
  for (const s of [-1, 1] as const) {
    const x = s * 0.075;
    const k = (n: number): [number, number, number] => [s * 0.018 * n, -0.004 * Math.min(n, 4), 0.012 * n];
    const sd = s > 0 ? "l" : "r";
    add(8, `hip-roll-${sd}`, [x, 0.49, 0], k(1), actuator("z", true));
    add(9, `hip-yaw-${sd}`, [x, 0.445, 0], k(2), actuator("y", true));
    add(6, `hip-pitch-${sd}`, [s * 0.088, 0.4, 0], k(3), actuator("x", true, s));
    add(19, `thigh-${sd}`, [s * 0.088, 0.31, 0], k(4), link(0.14));
    add(7, `knee-${sd}`, [s * 0.088, 0.22, 0], k(5), actuator("x", true, s));
    add(19, `shin-${sd}`, [s * 0.088, 0.135, 0], k(6), link(0.12, 0.044, 0.048));
    add(10, `ankle-pitch-${sd}`, [s * 0.088, 0.066, 0], k(7), actuator("x", true, s));
    add(11, `ankle-roll-${sd}`, [s * 0.088, 0.038, 0.004], k(8), actuator("z", false));
    add(19, `foot-${sd}`, [s * 0.088, 0.0125, 0.022], k(9), [
      { geo: rbox(0.085, 0.025, 0.165, 0.01), mat: "shell" },
      { geo: rbox(0.087, 0.006, 0.167, 0.002), mat: "dark", at: [0, -0.011, 0] },
    ]);
  }

  // ── arms ──
  for (const s of [-1, 1] as const) {
    const k = (n: number): [number, number, number] => [s * (0.04 + 0.024 * n), -0.012 * n, 0.004 * n];
    const sd = s > 0 ? "l" : "r";
    const tilt: [number, number, number] = [0, 0, s * 0.08];
    add(12, `sh-pitch-${sd}`, [s * 0.19, 0.855, 0], k(1), actuator("x", false, s));
    add(13, `sh-roll-${sd}`, [s * 0.215, 0.81, 0], k(2), actuator("z", false), tilt);
    add(14, `sh-yaw-${sd}`, [s * 0.222, 0.76, 0], k(3), actuator("y", false), tilt);
    add(19, `upper-${sd}`, [s * 0.228, 0.68, 0], k(4), link(0.1, 0.042, 0.046), tilt);
    add(15, `elbow-pitch-${sd}`, [s * 0.236, 0.605, 0], k(5), actuator("x", false, s), tilt);
    add(16, `elbow-yaw-${sd}`, [s * 0.24, 0.555, 0], k(6), actuator("y", false), tilt);
    add(19, `fore-${sd}`, [s * 0.244, 0.49, 0], k(7), link(0.08, 0.038, 0.042), tilt);
    add(17, `grip-${sd}`, [s * 0.248, 0.415, 0], k(8), [
      { geo: rbox(0.045, 0.032, 0.05, 0.008), mat: "graphite" },
      { geo: rbox(0.012, 0.045, 0.018, 0.004), mat: "shell", at: [0, -0.035, 0.016] },
      { geo: rbox(0.012, 0.045, 0.018, 0.004), mat: "shell", at: [0, -0.035, -0.016] },
    ], tilt);
  }

  return { root, pieces, dispose: () => root.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }) };
}
