export const jobs = [
  [4, 3, 2, 3, 2, 4],
  [5, 4, 3, 2, 1, 3],
  [3, 4, 2, 5, 1, 3],
];
export const data = [
  [1, 1],
  [0, 6],
  [1, 5],
  [0, 2],
  [1, 8],
  [0, 7],
  [1, 3],
  [0, 4],
];
export const goals = [
  [1, 5],
  [0, 4],
  [1, 3],
];
export const confidence = [
  [
    [12, 0],
    [25, 0],
    [43, 0],
    [46, 1],
    [63, 1],
    [90, 1],
  ],
  [
    [20, 0],
    [45, 1],
    [58, 0],
    [60, 1],
    [72, 1],
    [91, 1],
  ],
  [
    [22, 0],
    [38, 1],
    [55, 0],
    [62, 0],
    [77, 1],
    [80, 1],
  ],
];
export function select(zone, min) {
  return data.map(([z, n]) => z === zone && n >= min);
}
export function errors(level, k) {
  let fp = 0,
    fn = 0;
  for (const [p, y] of confidence[level]) {
    if (p >= k && !y) fp++;
    if (p < k && y) fn++;
  }
  return { fp, fn, loss: fp + fn * [1, 3, 1][level] };
}
export function best(level) {
  return Math.min(
    ...Array.from({ length: 101 }, (_, k) => errors(level, k).loss),
  );
}
export function pack(sequence, choices) {
  const loads = [0, 0, 0];
  choices.forEach((v, i) => (loads[v] += sequence[i]));
  return loads;
}
