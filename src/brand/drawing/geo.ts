// Placing a vertical shape (a link) between two points.
export function seg(a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, len: Math.hypot(dx, dy), rot: (Math.atan2(-dx, dy) * 180) / Math.PI };
}
