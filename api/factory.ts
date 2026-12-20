import { handle } from "./_lib/solana";
import { factory } from "./_lib/stations";

// The factory board and the floor: every station, its robot, its pot and its parts.
export default handle(async (_req, res) => {
  res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
  return factory();
});
