// Not a page anyone visits: scripts/brand_assets.py films the favicon, mark-512, the apple touch icon and the og card here.
//   /?__brand=mark   the mark at 512 px on a transparent background
//   /?__brand=touch  the mark at 180 px on the theme background
//   /?__brand=og     the 1200×630 share card
//   /?__brand=r3d&robot=arm&mode=assembled&funded=5   one 3D robot, full screen, for checking the models
// window.__markSvg holds the standalone favicon SVG once it is ready.

import { useEffect } from "react";
import { Mark } from "../brand/Mark";
import { COPY } from "../brand/copy";
import { BRAND } from "../../shared/brand";
import { GradSol, OpenSol, TotalFee } from "../components/Live";
import { markSvg } from "../lib/mark";
import { ACTIVE_LAYOUT } from "../lib/preview";
import CurveVisual from "../visuals/CurveVisual";
import { HeroVisual } from "../visuals/HeroVisual";
import BrandArt, { BRAND_ART } from "../brand/BrandArt";
import { Robot3D, type ViewMode } from "../brand/three/Robot3D";
import { ROBOTS, type RobotKind } from "../../shared/robots";

export default function BrandStage({ kind }: { kind: string }) {
  useEffect(() => {
    document.documentElement.dataset.stage = kind;
    const t = setTimeout(() => markSvg(64).then((s) => ((window as any).__markSvg = s)), 300);
    return () => clearTimeout(t);
  }, [kind]);

  if (kind === "mark")
    return (
      <div className="stage-mark">
        <Mark size={512} />
      </div>
    );
  if (kind === "touch")
    return (
      <div className="stage-touch">
        <Mark size={180} />
      </div>
    );

  if (BRAND_ART.includes(kind)) return <BrandArt kind={kind} />;
  if (kind === "r3d") {
    const q = new URLSearchParams(location.search);
    const robot = (q.get("robot") as RobotKind) || "humanoid";
    return (
      <div style={{ position: "fixed", inset: 0 }}>
        <Robot3D robot={robot} parts={ROBOTS[robot].parts} funded={Number(q.get("funded") ?? 4)} mode={(q.get("mode") as ViewMode) || "build"} spin={false} resetKey={0} reserveRight={0} />
      </div>
    );
  }

  const [a, b] = COPY.hero.title;
  const chips = COPY.og?.chips ?? [
    <>
      <i>
        <OpenSol /> → <GradSol />
      </i>{" "}
      every coin
    </>,
    <>
      <i>
        <TotalFee />
      </i>{" "}
      per trade
    </>,
  ];
  return (
    <div className="og">
      <div className="og-l">
        <div className="og-wm">
          <Mark size={46} />
          <span>{BRAND.name}</span>
        </div>
        <h1 className="og-h">
          {a}
          <br />
          {b}
        </h1>
        {COPY.og?.lead && <p className="og-p">{COPY.og.lead}</p>}
      </div>
      <div className="og-r">{ACTIVE_LAYOUT.visual === "curve" ? <CurveVisual still coins={[]} /> : <HeroVisual kind={ACTIVE_LAYOUT.visual} />}</div>
      <div className="og-f">
        {chips.slice(0, 2).map((c, i) => (
          <span key={i}>{c}</span>
        ))}
        <span>Raydium LaunchLab</span>
      </div>
    </div>
  );
}
