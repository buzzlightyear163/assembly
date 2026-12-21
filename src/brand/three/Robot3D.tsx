// The 3D robot stage: one robot (humanoid, arm or dog) in a paper studio with a floor grid. Drag to turn it.
// build: funded parts sit in place, solid; the rest float out of place as dashed outlines (the signature).
// assembled: every part in place, unfunded ones dashed. exploded: every part pulled apart.
// Funded parts glide into place on load, one after another, and so does any part funded while the page is open.

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { themeColor } from "../../lib/themes";
import { SHOT } from "../../lib/preview";
import type { Part, RobotKind } from "../../../shared/robots";
import type { Built, Mats, Piece3D } from "./kit3d";
import { buildHumanoid } from "./humanoid3d";
import { buildArm } from "./arm3d";
import { buildDog } from "./dog3d";

const BUILD: Record<RobotKind, (m: Mats) => Built> = { humanoid: buildHumanoid, arm: buildArm, dog: buildDog };
import { money, pad } from "../fmt";

export type ViewMode = "build" | "assembled" | "exploded";

type Props = {
  robot?: RobotKind;
  parts: Part[];
  funded: number;
  toNextUsd?: number;
  mode: ViewMode;
  spin: boolean;
  resetKey: number;
  className?: string;
  reserveRight?: number; // px on the right covered by a panel on wide screens; the callout stays clear of it
  interactive?: boolean; // false: no dragging or hover (a small preview)
  zoom?: number; // >1 moves the camera further out (for stills that need room, like the exploded view)
};

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function Robot3D({ robot: kind = "humanoid", parts, funded, toNextUsd, mode, spin, resetKey, className = "", reserveRight = 400, interactive = true, zoom = 1 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const call = useRef<HTMLDivElement>(null);
  const callLine = useRef<SVGPathElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const state = useRef({ funded, mode, spin, toNextUsd, resetKey, parts, reserveRight });
  state.current = { funded, mode, spin, toNextUsd, resetKey, parts, reserveRight };
  const api = useRef<{ reset: () => void; refund: (n: number) => void } | null>(null);
  const lastFunded = useRef(-1);

  useEffect(() => {
    const el = host.current!;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // ?film: the page is filmed frame by frame. Time only moves when the script calls window.__filmStep(ms).
    const film = new URLSearchParams(location.search).has("film");
    let vt = 1000;
    const clock = () => (film ? vt : performance.now());
    const instant = SHOT || reduce;
    const paper = new THREE.Color(themeColor("--bg") || "#f2eee4");
    const ink = new THREE.Color(themeColor("--text") || "#141412");
    const tapeC = new THREE.Color(themeColor("--brand") || "#ffd21a");
    const wash = paper.clone().lerp(ink, 0.07); // a light pencil wash for parts not funded yet

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: SHOT });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = paper;
    scene.fog = new THREE.Fog(paper, 3.2, 7.5);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;

    const mats: Mats = {
      shell: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.42, metalness: 0 }),
      graphite: new THREE.MeshStandardMaterial({ color: 0x2b2b2d, roughness: 0.45, metalness: 0.35 }),
      alu: new THREE.MeshStandardMaterial({ color: 0xc4c6c9, roughness: 0.3, metalness: 0.85 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.6, metalness: 0.2 }),
      tape: new THREE.MeshStandardMaterial({ color: tapeC, roughness: 0.5, metalness: 0 }),
    };
    const robot = BUILD[kind](mats);
    scene.add(robot.root);
    const view = robot.view;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 30);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enabled = interactive;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = view.dist * 0.6;
    controls.maxDistance = view.dist * 1.8;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.autoRotateSpeed = 0.7;
    const target = new THREE.Vector3(...view.target);
    controls.target.copy(target);

    const home = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      const narrow = w / h < 0.9;
      const d = (narrow ? view.distNarrow : view.dist) * zoom;
      camera.position.set(target.x + Math.sin(0.55) * d, target.y + view.lift + d * 0.16, target.z + Math.cos(0.55) * d);
      controls.target.copy(target);
      controls.update();
    };

    // light
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(1.6, 3.2, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 8;
    (sun.shadow.camera as THREE.OrthographicCamera).left = -1.2;
    (sun.shadow.camera as THREE.OrthographicCamera).right = 1.2;
    (sun.shadow.camera as THREE.OrthographicCamera).top = 1.4;
    (sun.shadow.camera as THREE.OrthographicCamera).bottom = -0.6;
    sun.shadow.radius = 6;
    scene.add(sun);

    // floor: a shadow catcher and a drafting grid
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.14 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const gridFine = new THREE.GridHelper(12, 120, ink, ink);
    (gridFine.material as THREE.Material).transparent = true;
    (gridFine.material as THREE.Material).opacity = 0.07;
    gridFine.position.y = 0.0005;
    scene.add(gridFine);
    const gridBold = new THREE.GridHelper(12, 24, ink, ink);
    (gridBold.material as THREE.Material).transparent = true;
    (gridBold.material as THREE.Material).opacity = 0.14;
    gridBold.position.y = 0.001;
    scene.add(gridBold);

    // Each piece eases its own t (0 out of place → 1 in place) and s (0 dashed → 1 solid).
    type Live = { p: Piece3D; t: number; s: number; start: number };
    const live: Live[] = robot.pieces.map((p) => ({ p, t: 0, s: 0, start: Infinity }));
    const startFor = (n: number, base: number, k: number) => base + (n - 1) * k;
    const schedule = (from: number, to: number, first: boolean) => {
      const now = clock();
      for (const l of live) {
        if (l.p.part > from && l.p.part <= to) l.start = instant ? -1 : first ? startFor(l.p.part, now + 500, 160) : now + 80 + (l.p.part - from - 1) * 220;
      }
    };
    api.current = {
      reset: home,
      refund: (n) => {
        const prev = lastFunded.current;
        if (n > prev) schedule(Math.max(0, prev), n, prev < 0);
        else for (const l of live) if (l.p.part > n) l.start = Infinity;
        lastFunded.current = n;
      },
    };
    api.current.refund(state.current.funded);

    // How far out of place an unfunded part floats: a little in Build, all the way in Exploded.
    let spread = 0.4;
    const apply = (l: Live) => {
      const k = 1 - ease(Math.min(1, Math.max(0, l.t)));
      l.p.group.position.copy(l.p.home).addScaledVector(l.p.explode, k * spread);
      const s = l.s;
      for (const o of l.p.solid) {
        const m = (o as THREE.Mesh).material as THREE.Material;
        m.transparent = s < 0.999;
        m.opacity = s;
        m.depthWrite = s > 0.5;
        m.colorWrite = s > 0.01;
        if ((o as THREE.Mesh).isMesh) o.castShadow = s > 0.5;
      }
      for (const d of l.p.dash) {
        const m = d.material as THREE.LineDashedMaterial;
        m.opacity = 0.75 * (1 - s);
        d.visible = s < 0.99;
      }
    };

    // hover: which part is under the pointer
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let hover = 0;
    let px = 0,
      py = 0,
      overCanvas = false;
    const hits: THREE.Object3D[] = [];
    for (const p of robot.pieces) for (const o of p.solid) if ((o as THREE.Mesh).isMesh) hits.push(o);
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      ptr.set((px / r.width) * 2 - 1, -(py / r.height) * 2 + 1);
      overCanvas = true;
    };
    const onLeave = () => {
      overCanvas = false;
      hover = 0;
    };
    if (interactive) {
      renderer.domElement.addEventListener("pointermove", onMove);
      renderer.domElement.addEventListener("pointerleave", onLeave);
    }

    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    home();
    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const v = new THREE.Vector3();
    let last = clock();
    let raf = 0;
    let lastReset = state.current.resetKey;
    const frame = (now: number) => {
      if (!film) raf = requestAnimationFrame(frame);
      if (!film && (!visible || document.hidden)) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = state.current;
      if (st.resetKey !== lastReset) {
        lastReset = st.resetKey;
        home();
      }
      controls.autoRotate = st.spin && !instant;
      controls.update();
      const spreadTarget = st.mode === "exploded" ? 1 : 0.4;
      spread += (spreadTarget - spread) * (instant ? 1 : Math.min(1, dt * 4));

      const next = st.funded < st.parts.length ? st.funded + 1 : 0;
      for (const l of live) {
        const n = l.p.part;
        const isFunded = n <= st.funded && now >= l.start;
        const tt = st.mode === "assembled" ? 1 : st.mode === "exploded" ? 0 : isFunded ? 1 : 0;
        const ss = isFunded ? 1 : 0;
        if (instant) {
          l.t = tt;
          l.s = ss;
        } else {
          l.t += Math.sign(tt - l.t) * Math.min(Math.abs(tt - l.t), dt / 0.85);
          // solid fades in over the last part of the glide
          const sTarget = ss && (l.t > 0.6 || l.s > 0.95 || st.mode !== "build") ? 1 : 0;
          l.s += Math.sign(sTarget - l.s) * Math.min(Math.abs(sTarget - l.s), dt / 0.35);
        }
        apply(l);
        const hot = n === next || n === hover;
        for (const g of l.p.ghost) {
          const gm = g.material as THREE.MeshBasicMaterial;
          g.visible = l.s < 0.5;
          gm.color.copy(hot ? tapeC : wash);
          gm.opacity = n === hover ? 0.5 : n === next ? 0.3 + 0.16 * Math.sin(now / 320) : 0.34;
        }
      }

      // hover test
      if (overCanvas) {
        ray.setFromCamera(ptr, camera);
        const hit = ray.intersectObjects(hits, false)[0];
        hover = hit ? (hit.object.userData.part as number) : 0;
      }
      renderer.domElement.style.cursor = !interactive ? "default" : hover ? "pointer" : "grab";

      renderer.render(scene, camera);

      // callout for the next part, and the hover tip
      const w = el.clientWidth,
        h = el.clientHeight;
      const c = call.current,
        line = callLine.current;
      const np = next ? live.find((l) => l.p.part === next) : undefined;
      if (c && line) {
        if (np && st.mode !== "assembled") {
          np.p.group.getWorldPosition(v);
          v.project(camera);
          const ax = (v.x * 0.5 + 0.5) * w,
            ay = (-v.y * 0.5 + 0.5) * h;
          if (w < 640) {
            // narrow: above the part, with a straight line down to it
            const lx = Math.max(10, Math.min(w - 230, ax - 60));
            const ly = Math.max(10, ay - 110);
            c.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
            c.style.opacity = "1";
            const bx = Math.max(lx + 8, Math.min(lx + 120, ax));
            line.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${(ly + 54).toFixed(1)}`);
          } else {
            // to the right of the part, clear of the side panel on wide screens
            // the first screen's panel covers the right side above 860px (340px wide, 300px up to 1180px)
            const reserve = st.reserveRight > 0 && w > 860 ? (w > 1180 ? st.reserveRight : st.reserveRight - 40) : 10;
            const room = w - reserve;
            const lx = Math.max(10, Math.min(room - 230, ax + 110));
            const ly = Math.max(40, Math.min(h - 120, ay - 64));
            c.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
            c.style.opacity = "1";
            line.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)}L${(lx - 22).toFixed(1)} ${(ly + 11).toFixed(1)}H${(lx - 4).toFixed(1)}`);
          }
          line.style.opacity = "1";
        } else {
          c.style.opacity = "0";
          line.style.opacity = "0";
        }
      }
      const tp = tip.current;
      if (tp) {
        if (hover && hover !== next) {
          const part = st.parts.find((p) => p.n === hover);
          if (part) {
            const status = hover <= st.funded ? "Funded" : "Waiting";
            tp.dataset.k = String(hover);
            tp.innerHTML = `<b>${pad(part.n, 2)} · ${part.name}${part.qty > 1 ? ` ×${part.qty}` : ""}</b><span>${money(part.usd)} · ${status}</span>`;
            tp.style.transform = `translate(${Math.min(w - 250, px + 16)}px, ${Math.max(8, py - 54)}px)`;
            tp.style.opacity = "1";
          }
        } else tp.style.opacity = "0";
      }
    };
    if (film) {
      (window as any).__filmStep = (ms: number) => {
        vt += ms;
        frame(vt);
      };
      frame(vt);
    } else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      robot.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
      lastFunded.current = -1;
    };
  }, [kind, interactive]);

  useEffect(() => {
    api.current?.refund(funded);
  }, [funded]);

  const next = funded < parts.length ? parts[funded] : undefined;
  return (
    <div className={`r3d ${className}`}>
      <div ref={host} className="r3d-gl" />
      <svg className="r3d-lines" aria-hidden="true">
        <path ref={callLine} />
      </svg>
      {next && (
        <div ref={call} className="r3d-call">
          <span className="r3d-call-n">
            {pad(next.n, 2)} · {next.name}
            {next.qty > 1 ? ` ×${next.qty}` : ""}
          </span>
          <span className="r3d-call-tag">Next · {money(toNextUsd ?? next.usd)} to go</span>
        </div>
      )}
      <div ref={tip} className="r3d-tip" />
    </div>
  );
}
