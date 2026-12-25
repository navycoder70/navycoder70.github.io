import { solve } from "../denge-public/src/core.js";
import fs from "node:fs";
const { trees } = JSON.parse(fs.readFileSync("../denge-public/trees.json"));
const rows = [],
  transfers = [];
for (let week = 1; week <= 12; week++) {
  const r = solve(trees, { week, budget: 28000 });
  const a = r.shops.map((s) => [
    s.id,
    s.city,
    week,
    s.used,
    s.capacity,
    0,
    0,
    0,
  ]);
  for (const x of r.rows) {
    const z = a[x.store - 1],
      supply = x.start + x.qty + x.net;
    z[5] += x.forecast;
    z[6] += Math.min(x.forecast, supply);
  }
  for (const m of r.moves) {
    a[m.to - 1][7] += m.qty;
    transfers.push([week, m.from, m.to, m.sku, m.qty]);
  }
  rows.push(...a);
}
fs.writeFileSync("evidence/nexus.json", JSON.stringify({ rows, transfers }));
