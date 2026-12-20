import type { RobotKind } from "../../../shared/robots";
import type { Geom } from "./types";
import { HUMANOID } from "./humanoid";

// One drawing per robot. The arm and the dog are drawn next; until then they use the humanoid sheet's frame.
export const GEOMS: Record<RobotKind, Geom> = {
  humanoid: HUMANOID,
  arm: HUMANOID,
  dog: HUMANOID,
};
