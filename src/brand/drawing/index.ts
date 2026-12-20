import type { RobotKind } from "../../../shared/robots";
import type { Geom } from "./types";
import { HUMANOID } from "./humanoid";
import { ARM } from "./arm";
import { DOG } from "./dog";

export const GEOMS: Record<RobotKind, Geom> = { humanoid: HUMANOID, arm: ARM, dog: DOG };
