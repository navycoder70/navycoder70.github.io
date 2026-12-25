export function classify(q, model) {
  const s =
      " " + q.toLowerCase().replaceAll("\u0307", "").replaceAll("ı", "i") + " ",
    terms = new Map();
  for (let i = 0; i < s.length - 2; i++) {
    const k = s.slice(i, i + 3);
    terms.set(k, (terms.get(k) || 0) + 1);
  }
  const norm = Math.hypot(...terms.values()) || 1;
  const ranked = Object.entries(model.centers)
    .map(([k, c]) => [
      k,
      [...terms].reduce((a, [g, v]) => a + v * (c[g] || 0), 0) / norm,
    ])
    .sort((a, b) => b[1] - a[1]);
  return ranked[0][1] >= model.threshold ? ranked[0][0] : null;
}
