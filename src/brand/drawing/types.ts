import type { ReactNode } from "react";

// One drawn piece of a part. A part (one line of the parts list) can have several pieces, for example a pair of knee actuators.
export type Piece = {
  part: number; // part number, the same as Part.n in shared/robots.ts
  key: string;
  x: number; // assembled position
  y: number;
  rot?: number; // degrees
  ex: number; // exploded offset: where the piece floats while it isn't funded
  ey: number;
  r: number; // rough radius, for leader lines and balloons
  b?: [number, number]; // where the balloon sits, relative to the piece (default: along the explode direction)
  shape: ReactNode;
};

// A text label in the left or right column, with a leader line to one piece.
export type Callout = { part: number; side: "l" | "r"; y: number; piece?: string };

export type Geom = {
  viewBox: [number, number, number, number]; // the full sheet, with the label columns
  compactBox: [number, number, number, number]; // the robot alone, for small screens
  colL: number; // x where the left labels end
  colR: number; // x where the right labels start
  pieces: Piece[];
  callouts: Callout[];
  axes?: string; // center lines of the assembly, drawn faint under everything
  ground?: string; // a table top or the floor, drawn as a hatched line
};
