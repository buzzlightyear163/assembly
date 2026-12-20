// The three robots a coin can build, each from an open design with a public parts list.
// Every price is the one the design's own bill of materials gives, in USD, with the page it comes from.
// Parts are funded in order: when a coin's pot covers the next part, that part is Funded.
// A part is only Ordered when a real order exists, and then it carries the receipt (see api/ and the station page).
//
// Shared by the site (drawings, parts lists, launch cards) and the API (pot → parts).

export type RobotKind = "arm" | "dog" | "humanoid";

export type Part = {
  n: number; // part number on the drawing, also the funding order
  name: string; // what it is, short
  spec: string; // the exact item
  qty: number;
  usd: number; // line total in USD, from the source
  supplier: string;
  buy?: string; // where the item is sold (supplier page)
  source: string; // the page the price comes from
};

export type Robot = {
  kind: RobotKind;
  name: string; // Arm · Robot dog · Humanoid
  design: string; // the open design it is built from
  by: string; // who made the design
  designUrl: string; // the design's own page
  bomUrl: string; // the public parts list
  license: string;
  dof: number; // degrees of freedom
  blurb: string; // one line for the launch card
  parts: Part[];
};

const SO101_BOM = "https://github.com/TheRobotStudio/SO-ARM100#sourcing-parts";
const PUPPER_BOM = "https://docs.google.com/spreadsheets/d/1e6Hyhc8V6_9mfPMaPCI1v3W4uGBJp4r0xIzH3rUtAeI/edit?usp=sharing";
const BHL_PAPER = "https://arxiv.org/abs/2504.17249";
const BHL_BOM = "https://docs.google.com/spreadsheets/d/1AQEHcH_nPkXYfor2-h7bwNIUMmsePtAm53epnsWgZXc/edit?usp=sharing";

const STS3215 = "https://www.alibaba.com/product-detail/Top-Seller-Low-Cost-Feetech-STS3215_1600999461525.html";
const GIM4305 = "https://aifitlab.com/products/steadywin-gim4305-planetary-reducer-servo-motor?variant=43449192677512";

export const ROBOTS: Record<RobotKind, Robot> = {
  arm: {
    kind: "arm",
    name: "Arm",
    design: "SO-101",
    by: "TheRobotStudio × Hugging Face",
    designUrl: "https://github.com/TheRobotStudio/SO-ARM100",
    bomUrl: SO101_BOM,
    license: "Apache-2.0",
    dof: 6,
    blurb: "The open arm LeRobot is trained on. Six bus servos, a printed frame and a clamp.",
    parts: [
      { n: 1, name: "Printed frame", spec: "SO-101 3D printed parts, full set", qty: 1, usd: 29.9, supplier: "Seeed Studio", buy: "https://www.seeedstudio.com/SO-101-3D-printed-Enclosure-p-6428.html", source: "https://www.seeedstudio.com/SO-101-3D-printed-Enclosure-p-6428.html" },
      { n: 2, name: "Base servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 3, name: "Shoulder servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 4, name: "Elbow servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 5, name: "Wrist flex servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 6, name: "Wrist roll servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 7, name: "Gripper servo", spec: "Feetech STS3215, 7.4 V, 1/345", qty: 1, usd: 13.89, supplier: "Alibaba", buy: STS3215, source: SO101_BOM },
      { n: 8, name: "Servo bus board", spec: "Waveshare bus servo driver board", qty: 1, usd: 10.6, supplier: "Amazon", buy: "https://www.amazon.com/Waveshare-Integrates-Control-Circuit-Supports/dp/B0CTMM4LWK/", source: SO101_BOM },
      { n: 9, name: "Power supply", spec: "5 V switching supply, 5.5×2.1 mm", qty: 1, usd: 10, supplier: "Amazon", buy: "https://www.amazon.com/Facmogu-Switching-Transformer-Compatible-5-5x2-1mm/dp/B087LY41PV/", source: SO101_BOM },
      { n: 10, name: "USB-C cables", spec: "Braided USB-C cable, 2 pcs", qty: 1, usd: 7, supplier: "Amazon", buy: "https://www.amazon.com/Charging-etguuds-Charger-Braided-Compatible/dp/B0B8NWLLW2/", source: SO101_BOM },
      { n: 11, name: "Table clamps", spec: "6 inch C-clamp, 2 pcs", qty: 1, usd: 5, supplier: "Amazon", buy: "https://www.amazon.com/Mr-Pen-Carpenter-Clamp-6inch/dp/B092L925J4/", source: SO101_BOM },
      { n: 12, name: "Screwdriver set", spec: "Precision Phillips #0 and #1", qty: 1, usd: 6, supplier: "Amazon", buy: "https://www.amazon.com/Precision-Phillips-Screwdriver-Electronics-Computer/dp/B0DB227RTH", source: SO101_BOM },
    ],
  },
  dog: {
    kind: "dog",
    name: "Robot dog",
    design: "Pupper v3",
    by: "Stanford Student Robotics",
    designUrl: "https://pupper-v3-documentation.readthedocs.io/en/latest/",
    bomUrl: PUPPER_BOM,
    license: "Open source",
    dof: 12,
    blurb: "Stanford's open quadruped. Twelve planetary actuators, a Raspberry Pi 5 and a face.",
    parts: [
      { n: 1, name: "Printed body and legs", spec: "PETG HF 1.75 mm filament", qty: 1, usd: 20, supplier: "Bambu Lab", buy: "https://us.store.bambulab.com/products/petg-hf", source: PUPPER_BOM },
      { n: 2, name: "Fasteners and inserts", spec: "M2.5×10 ×100, M2.5 heat-set inserts ×100, M3×8 ×50", qty: 1, usd: 28, supplier: "McMaster-Carr", buy: "https://www.mcmaster.com/91292A014/", source: PUPPER_BOM },
      { n: 3, name: "Brain", spec: "Raspberry Pi 5, 8 GB", qty: 1, usd: 80, supplier: "DigiKey", buy: "https://www.digikey.com/en/products/detail/raspberry-pi/SC1112/21658257", source: PUPPER_BOM },
      { n: 4, name: "Control board", spec: "Pupper v3 Pi hat, Rev 3.5 (custom PCB)", qty: 1, usd: 60, supplier: "JLCPCB", source: PUPPER_BOM },
      { n: 5, name: "Power board", spec: "Pupper v3 power distribution, Rev 3.5, with tabs", qty: 1, usd: 15.42, supplier: "JLCPCB", source: PUPPER_BOM },
      { n: 6, name: "Face screen", spec: "Waveshare 4×4 in HDMI screen", qty: 1, usd: 75.99, supplier: "Amazon", buy: "https://a.co/d/3MEXcrK", source: PUPPER_BOM },
      { n: 7, name: "Storage", spec: "USB flash drive, 128 GB", qty: 1, usd: 14, supplier: "Amazon", buy: "https://a.co/d/8FcB6HJ", source: PUPPER_BOM },
      { n: 8, name: "Header extension", spec: "2×20 female header extension", qty: 1, usd: 2.5, supplier: "Adafruit", buy: "https://www.adafruit.com/product/2223", source: PUPPER_BOM },
      { n: 9, name: "Batteries", spec: "DeWalt 20 V PowerStack 1.7 Ah", qty: 2, usd: 100, supplier: "Amazon", buy: "https://a.co/d/bhMHnd7", source: PUPPER_BOM },
      { n: 10, name: "Hip actuators", spec: "SteadyWin GIM4305 with SHS driver", qty: 4, usd: 440, supplier: "AI FIT Lab", buy: GIM4305, source: PUPPER_BOM },
      { n: 11, name: "Abduction actuators", spec: "SteadyWin GIM4305 with SHS driver", qty: 4, usd: 440, supplier: "AI FIT Lab", buy: GIM4305, source: PUPPER_BOM },
      { n: 12, name: "Knee actuators", spec: "SteadyWin GIM4305 with SHS driver", qty: 4, usd: 440, supplier: "AI FIT Lab", buy: GIM4305, source: PUPPER_BOM },
      { n: 13, name: "Feet", spec: "Squash balls, single or double yellow dot", qty: 4, usd: 15, supplier: "Amazon", source: PUPPER_BOM },
      { n: 14, name: "Controller", spec: "PS5 wireless controller", qty: 1, usd: 75, supplier: "Amazon", buy: "https://a.co/d/045sGAZZ", source: PUPPER_BOM },
      { n: 15, name: "Tools", spec: "Electric screwdriver and super glue", qty: 1, usd: 40, supplier: "Amazon", buy: "https://a.co/d/02gu4Xn0", source: PUPPER_BOM },
    ],
  },
  humanoid: {
    kind: "humanoid",
    name: "Humanoid",
    design: "Berkeley Humanoid Lite",
    by: "UC Berkeley Hybrid Robotics",
    designUrl: "https://lite.berkeley-humanoid.org",
    bomUrl: BHL_BOM,
    license: "Open source",
    dof: 22,
    blurb: "A one-meter open humanoid. Twenty-two printed cycloidal actuators, a mini PC and two grippers.",
    // Prices from Table III of the paper (US column). Actuator sizes: 6512 in the legs, 5010 in the arms and ankle roll.
    parts: [
      { n: 1, name: "Torso frame", spec: "Aluminum extrusions", qty: 1, usd: 39, supplier: "Misumi / Amazon", source: BHL_PAPER },
      { n: 2, name: "IMU", spec: "BNO085", qty: 1, usd: 13, supplier: "Adafruit", source: BHL_PAPER },
      { n: 3, name: "Battery", spec: "6S LiPo, 4000 mAh", qty: 1, usd: 70, supplier: "Amazon", source: BHL_PAPER },
      { n: 4, name: "Compute", spec: "Mini PC, Intel N95", qty: 1, usd: 129, supplier: "Amazon", source: BHL_PAPER },
      { n: 5, name: "CAN bus", spec: "USB-CAN adapters", qty: 4, usd: 68, supplier: "Amazon", source: BHL_PAPER },
      { n: 6, name: "Hip pitch actuators", spec: "6512: MAD M6C12 + B-G431B-ESC1 + AS5600", qty: 2, usd: 376, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 7, name: "Knee actuators", spec: "6512: MAD M6C12 + B-G431B-ESC1 + AS5600", qty: 2, usd: 376, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 8, name: "Hip roll actuators", spec: "6512: MAD M6C12 + B-G431B-ESC1 + AS5600", qty: 2, usd: 376, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 9, name: "Hip yaw actuators", spec: "6512: MAD M6C12 + B-G431B-ESC1 + AS5600", qty: 2, usd: 376, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 10, name: "Ankle pitch actuators", spec: "6512: MAD M6C12 + B-G431B-ESC1 + AS5600", qty: 2, usd: 376, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 11, name: "Ankle roll actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 12, name: "Shoulder pitch actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 13, name: "Shoulder roll actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 14, name: "Shoulder yaw actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 15, name: "Elbow pitch actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 16, name: "Elbow yaw actuators", spec: "5010 drone motor + B-G431B-ESC1 + AS5600", qty: 2, usd: 272, supplier: "Built from BOM", buy: BHL_BOM, source: BHL_PAPER },
      { n: 17, name: "Grippers", spec: "Two-finger gripper", qty: 2, usd: 72, supplier: "Built from BOM", source: BHL_PAPER },
      { n: 18, name: "USB hubs", spec: "USB hub", qty: 2, usd: 36, supplier: "Amazon", source: BHL_PAPER },
      { n: 19, name: "Printed shell and links", spec: "PLA, printed on a 200 mm FDM printer", qty: 1, usd: 200, supplier: "Bambu Lab / Hatchbox", buy: "https://www.amazon.com/dp/B00J0GMMP6", source: BHL_PAPER },
      { n: 20, name: "Fasteners and brackets", spec: "Misc. structural components", qty: 1, usd: 50, supplier: "Amazon", source: BHL_PAPER },
      { n: 21, name: "Wiring and electronics", spec: "Misc. electronic components", qty: 1, usd: 123, supplier: "Amazon / DigiKey", source: BHL_PAPER },
    ],
  },
};

export const ROBOT_ORDER: RobotKind[] = ["arm", "dog", "humanoid"];

export const bomTotal = (r: Robot) => Math.round(r.parts.reduce((s, p) => s + p.usd, 0) * 100) / 100;

// How far a pot (in USD) gets through a robot's parts, in order.
export function progress(r: Robot, potUsd: number) {
  let left = potUsd;
  let funded = 0;
  for (const p of r.parts) {
    if (left + 1e-9 >= p.usd) {
      left -= p.usd;
      funded++;
    } else break;
  }
  const next = r.parts[funded];
  const total = bomTotal(r);
  return {
    funded, // parts funded so far
    of: r.parts.length,
    next, // undefined when the robot is fully funded
    toNext: next ? Math.max(0, next.usd - left) : 0, // USD still missing for the next part
    share: total ? Math.min(1, potUsd / total) : 0, // share of the full bill of materials covered
    total,
  };
}

// ── Parts pots ──
// A coin's pot is the platform fee its own pool has earned (read from the pool on chain), plus the LP fees
// its locked liquidity earns after graduation (recorded with the harvest transaction).
// When the pot covers the next part at the SOL price of that moment, the part is Funded, and that much SOL
// is set aside for it. A Funded part stays Funded. It is Ordered only once a real order with a receipt exists.

export type FundMark = { n: number; at: number; solUsd: number; sol: number };
export type Harvest = { sol: number; tx: string; at: number };
export type PotLedger = {
  mint: string;
  robot: RobotKind;
  curveMaxSol: number; // highest platform fee seen in the pool (it moves to the platform vault at graduation)
  harvests: Harvest[]; // LP fees harvested for this coin after graduation
  funded: FundMark[];
  updated: number;
};

export const potSol = (l: PotLedger) => l.curveMaxSol + l.harvests.reduce((s, h) => s + h.sol, 0);
export const setAsideSol = (l: PotLedger) => l.funded.reduce((s, f) => s + f.sol, 0);

export function newLedger(mint: string, robot: RobotKind): PotLedger {
  return { mint, robot, curveMaxSol: 0, harvests: [], funded: [], updated: 0 };
}

// Reads the pool's platform fee into the ledger and funds every part the pot now covers. Returns whether anything changed.
export function advance(l: PotLedger, poolFeeSol: number, solUsd: number, now = Date.now()): boolean {
  let changed = false;
  if (poolFeeSol > l.curveMaxSol + 1e-9) {
    l.curveMaxSol = poolFeeSol;
    changed = true;
  }
  if (!(solUsd > 0)) return changed;
  const r = ROBOTS[l.robot];
  let free = potSol(l) - setAsideSol(l);
  for (;;) {
    const next = r.parts[l.funded.length];
    if (!next) break;
    const need = next.usd / solUsd;
    if (free + 1e-9 < need) break;
    l.funded.push({ n: next.n, at: now, solUsd, sol: need });
    free -= need;
    changed = true;
  }
  if (changed) l.updated = now;
  return changed;
}

// What a station shows: progress through the parts and what the next part still needs.
export function stationState(l: PotLedger, solUsd: number) {
  const r = ROBOTS[l.robot];
  const pot = potSol(l);
  const free = Math.max(0, pot - setAsideSol(l));
  const funded = l.funded.length;
  const next = r.parts[funded];
  const fundedUsd = r.parts.slice(0, funded).reduce((s, p) => s + p.usd, 0);
  const total = bomTotal(r);
  return {
    robot: l.robot,
    potSol: pot,
    freeSol: free,
    funded,
    of: r.parts.length,
    next: next ? next.n : null,
    toNextUsd: next ? Math.max(0, next.usd - free * solUsd) : 0,
    fundedUsd,
    share: total ? fundedUsd / total : 0,
    marks: l.funded,
    harvests: l.harvests,
  };
}
export type StationState = ReturnType<typeof stationState>;

// One part order, with its receipt. Written by the platform admin from /receipts.
export type Order = {
  id: string;
  mint: string;
  number: number; // robot number
  robot: RobotKind;
  part: number;
  supplier: string;
  item: string;
  usd: number;
  ref: string; // the supplier's order number
  receipt: string; // URL of the uploaded receipt
  tx?: string; // payment transaction, if paid on chain
  at: number;
};
