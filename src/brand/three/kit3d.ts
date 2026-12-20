// Shared 3D kit for the robots: materials, shapes and the piece builder.
// Every piece belongs to one part on its robot's parts list and has an assembled place (home) and an exploded
// place (home + explode). A piece is drawn twice: solid (with thin ink edges, like a technical illustration) and as
// dashed ink edges only. Funded parts show solid, the rest dashed. Units are meters before the robot's own scale.
// y is up, the robot faces +z.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Mats = {
  shell: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  alu: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  tape: THREE.MeshStandardMaterial;
};

export type V3 = [number, number, number];

export type Piece3D = {
  part: number;
  key: string;
  group: THREE.Group; // moved between home and home + explode
  home: THREE.Vector3;
  explode: THREE.Vector3;
  solid: THREE.Object3D[]; // meshes and their edge lines
  dash: THREE.LineSegments[];
  ghost: THREE.Mesh[]; // translucent fill for parts not funded yet
};

// fine: a small detail, not drawn in the dashed outline
export type Shape = { geo: THREE.BufferGeometry; mat: keyof Mats; at?: V3; rot?: V3; q?: THREE.Quaternion; fine?: boolean };

// How the camera frames the robot: what it looks at, how far away (wide and narrow screens), how high above.
export type View = { target: V3; dist: number; distNarrow: number; lift: number };

export type Built = { root: THREE.Group; pieces: Piece3D[]; view: View; dispose: () => void };

export function rbox(w: number, h: number, d: number, r: number) {
  return new RoundedBoxGeometry(w, h, d, 3, Math.max(1e-4, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));
}
export function cyl(r: number, h: number, seg = 32) {
  return new THREE.CylinderGeometry(r, r, h, seg);
}

const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a: V3) => new THREE.Vector3(...a);
const shapeQ = (s: Shape) => (s.q ? s.q.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(...(s.rot ?? [0, 0, 0]))));

// A rounded bar from one point to another. w is its width along x (for bars in the yz plane), d its depth.
export function bar(from: V3, to: V3, w: number, d: number, mat: keyof Mats, r = 0.006, fine = false): Shape {
  const a = v3(from),
    b = v3(to);
  const dir = b.clone().sub(a);
  const len = dir.length();
  return { geo: rbox(w, len, d, r), mat, at: a.add(b).multiplyScalar(0.5).toArray() as V3, q: new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize()), fine };
}

// Turn and move a set of shapes drawn in a local frame. The local x axis goes to `long`, the local y axis to `axis`.
export function orient(shapes: Shape[], axis: V3, long: V3, origin: V3 = [0, 0, 0]): Shape[] {
  const a = v3(axis).normalize();
  const l = v3(long).normalize();
  const z = l.clone().cross(a);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l, a, z));
  const o = v3(origin);
  return shapes.map((s) => ({ ...s, rot: undefined, at: v3(s.at ?? [0, 0, 0]).applyQuaternion(q).add(o).toArray() as V3, q: q.clone().multiply(shapeQ(s)) }));
}

// Move a set of shapes without turning them.
export const shift = (shapes: Shape[], by: V3): Shape[] => shapes.map((s) => ({ ...s, at: v3(s.at ?? [0, 0, 0]).add(v3(by)).toArray() as V3 }));

// A Feetech STS3215 bus servo, drawn with its output horn on +y and its body running along +x from the shaft.
// The local origin is on the output axis, in the middle of the body, so place it at the joint.
export function servo(axis: V3, long: V3, origin: V3 = [0, 0, 0]): Shape[] {
  const local: Shape[] = [
    { geo: rbox(0.045, 0.035, 0.025, 0.003), mat: "graphite", at: [-0.011, 0, 0] },
    { geo: rbox(0.056, 0.004, 0.025, 0.0015), mat: "graphite", at: [-0.011, 0.006, 0], fine: true }, // mounting ears
    { geo: cyl(0.011, 0.004), mat: "alu", at: [0, 0.0195, 0] },
    { geo: cyl(0.0045, 0.003, 12), mat: "dark", at: [0, 0.023, 0], fine: true },
    { geo: rbox(0.028, 0.012, 0.001, 0.0005), mat: "dark", at: [-0.014, 0, 0.0128], fine: true }, // label
  ];
  return orient(local, axis, long, origin);
}

export function makeBuilder(mats: Mats, scale = 1) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  const pieces: Piece3D[] = [];
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x141412, transparent: true, opacity: 0.55 });
  const dashMat = new THREE.LineDashedMaterial({ color: 0x141412, dashSize: 0.011 / scale, gapSize: 0.008 / scale, transparent: true, opacity: 0.6 });
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffd21a, transparent: true, opacity: 0.28, depthWrite: false });

  function add(part: number, key: string, home: V3, explode: V3, shapes: Shape[], tilt?: V3) {
    const g = new THREE.Group();
    g.position.set(...home);
    if (tilt) g.rotation.set(...tilt);
    const p: Piece3D = { part, key, group: g, home: v3(home), explode: v3(explode), solid: [], dash: [], ghost: [] };
    for (const s of shapes) {
      const m = new THREE.Mesh(s.geo, mats[s.mat].clone());
      m.castShadow = true;
      m.receiveShadow = true;
      if (s.at) m.position.set(...s.at);
      if (s.q) m.quaternion.copy(s.q);
      else if (s.rot) m.rotation.set(...s.rot);
      const eg = new THREE.EdgesGeometry(s.geo, 30);
      const edges = new THREE.LineSegments(eg, edgeMat.clone());
      edges.position.copy(m.position);
      edges.quaternion.copy(m.quaternion);
      const dl = new THREE.LineSegments(eg, dashMat.clone());
      dl.computeLineDistances();
      dl.position.copy(m.position);
      dl.quaternion.copy(m.quaternion);
      const gh = new THREE.Mesh(s.geo, ghostMat.clone());
      gh.position.copy(m.position);
      gh.quaternion.copy(m.quaternion);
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

  const done = (view: View): Built => ({
    root,
    pieces,
    view,
    dispose: () =>
      root.traverse((o: any) => {
        o.geometry?.dispose?.();
        o.material?.dispose?.();
      }),
  });
  return { add, done };
}
