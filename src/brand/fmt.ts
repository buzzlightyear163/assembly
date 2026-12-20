// Small formatters for the drawings and part lists.

export const pad = (n: number, w = 2) => String(Math.max(0, Math.floor(n))).padStart(w, "0");

// USD with cents under $100, whole dollars above.
export function money(v: number) {
  if (!isFinite(v)) return "–";
  if (v < 100) return `$${v.toFixed(2).replace(/\.00$/, "")}`;
  return `$${Math.round(v).toLocaleString("en-US")}`;
}
