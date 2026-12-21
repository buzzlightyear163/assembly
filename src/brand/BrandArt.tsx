// Frames that scripts film into images (not pages anyone visits):
//   /?__brand=og                         the 1200×630 share card
//   /?__brand=pfp                        the 1000×1000 profile picture
//   /?__brand=banner                     the 1500×500 X banner (bottom left kept empty for the profile picture; everything
//                                        inside x 170–1330, because the X app on phones crops the sides)
//   /?__brand=drawing&robot=dog&funded=5 one robot's sheet, for checking the drawings
//   /?__brand=post&n=bom                 1600×900 images for X posts (see PostArt.tsx)

import { Mark } from "./Mark";
import { Exploded } from "./drawing/Exploded";
import { GEOMS } from "./drawing";
import { ROBOTS, bomTotal, type RobotKind } from "../../shared/robots";
import { money } from "./fmt";
import PostArt from "./PostArt";
import "./assembly.css";

const q = new URLSearchParams(window.location.search);

export const BRAND_ART = ["og", "pfp", "banner", "drawing", "post"];

export default function BrandArt({ kind }: { kind: string }) {
  if (kind === "pfp") return <Pfp />;
  if (kind === "banner") return <Banner />;
  if (kind === "post") return <PostArt />;
  if (kind === "drawing") {
    const robot = (q.get("robot") as RobotKind) || "humanoid";
    const funded = Number(q.get("funded") ?? 6);
    return (
      <div className="art-sheet">
        <Exploded robot={ROBOTS[robot]} geom={GEOMS[robot]} funded={funded} price={money} toNext="$120" intro={false} compact={q.has("compact")} />
      </div>
    );
  }
  return <Og />;
}

function Og() {
  const h = ROBOTS.humanoid;
  return (
    <div className="art-og">
      <div className="art-og-l">
        <div className="art-wm">
          <Mark size={48} />
          <span>ASSEMBLY</span>
        </div>
        <h1>
          Every coin
          <br />
          builds a robot.
        </h1>
        <p>An arm, a robot dog or a humanoid, each with a real parts list. Trading fees fund it part by part.</p>
        <div className="art-chips">
          <span className="art-tape">Live</span>
          <span>Raydium LaunchLab</span>
          <span>3 robots · real parts lists</span>
        </div>
      </div>
      <div className="art-og-r">
        <Exploded robot={h} geom={GEOMS.humanoid} funded={h.parts.length} price={money} intro={false} compact labels={false} />
        <span className="art-cap">Robot #001 · Humanoid · {money(bomTotal(h))}</span>
      </div>
    </div>
  );
}

function Pfp() {
  return (
    <div className="art-pfp">
      <svg viewBox="0 0 1000 1000" width="1000" height="1000">
        <rect width="1000" height="1000" style={{ fill: "var(--brand)" }} />
        <g style={{ stroke: "var(--text)", fill: "none" }}>
          {/* center lines */}
          <path d="M500 90V910M90 520H910" strokeWidth="5" strokeDasharray="44 14 8 14" opacity=".4" />
          {/* head */}
          <rect x="245" y="285" width="510" height="430" rx="64" strokeWidth="46" />
          {/* visor */}
          <rect x="350" y="420" width="300" height="104" rx="18" style={{ fill: "var(--text)" }} strokeWidth="0" />
          {/* ears */}
          <rect x="150" y="415" width="70" height="200" rx="14" style={{ fill: "var(--text)" }} strokeWidth="0" />
          <rect x="780" y="415" width="70" height="200" rx="14" style={{ fill: "var(--text)" }} strokeWidth="0" />
          {/* antenna */}
          <path d="M500 285V170" strokeWidth="40" strokeLinecap="square" />
          <circle cx="500" cy="150" r="40" style={{ fill: "var(--text)" }} strokeWidth="0" />
          {/* neck */}
          <rect x="420" y="738" width="160" height="80" style={{ fill: "var(--text)" }} strokeWidth="0" />
          {/* bolts */}
          {[
            [305, 345],
            [695, 345],
            [305, 655],
            [695, 655],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="13" style={{ fill: "var(--text)" }} strokeWidth="0" />
          ))}
          {/* mouth grille */}
          <path d="M400 600H600" strokeWidth="18" strokeDasharray="30 18" />
        </g>
      </svg>
    </div>
  );
}

function Banner() {
  const geom = { ...GEOMS.humanoid, viewBox: [180, 40, 1340, 830] as [number, number, number, number] };
  return (
    <div className="art-banner">
      <div className="art-banner-l">
        <h1>
          Every coin
          <br />
          builds a robot.
        </h1>
        <p>
          <span className="art-tape">Live</span> on Raydium LaunchLab · arm, robot dog or humanoid, funded part by part
        </p>
      </div>
      <div className="art-banner-r">
        <Exploded robot={ROBOTS.humanoid} geom={geom} funded={ROBOTS.humanoid.parts.length} price={money} intro={false} status={false} />
      </div>
    </div>
  );
}
