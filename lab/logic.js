export function position(points, f) {
  const legs = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let d = f * legs.reduce((a, b) => a + b);
  for (let i = 0; i < legs.length; i++) {
    if (d <= legs[i])
      return points[i].map(
        (v, j) => v + ((points[i + 1][j] - v) * d) / legs[i],
      );
    d -= legs[i];
  }
  return points.at(-1);
}
export function cost([input, cache, output], calls, prompt, response, hit) {
  return (
    (calls *
      ((prompt * (input * (100 - hit) + cache * hit)) / 100 +
        response * output)) /
    1e6
  );
}
export function classify(samples, [x, y], k) {
  const nearest = samples
    .slice()
    .sort(
      (a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y),
    )
    .slice(0, k);
  return {
    nearest,
    type: Number(nearest.filter((p) => p[2]).length > nearest.length / 2),
  };
}
export function reconcile(stock, counts) {
  const counted = stock.filter(([id]) => Object.hasOwn(counts, id));
  const diff = counted.map(([id, , , qty]) => counts[id] - qty);
  return [
    counted.length,
    diff.reduce((a, x) => a + Math.max(0, -x), 0),
    diff.reduce((a, x) => a + Math.max(0, x), 0),
  ];
}
