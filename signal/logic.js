function median(nums) {
  if (!nums.length) return 0;
  nums.sort((a, b) => a - b);
  return (
    (nums[Math.floor(nums.length / 2)] +
      nums[Math.floor((nums.length - 1) / 2)]) /
    2
  );
}
export function transform(text, k = 3) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header.trim() !== "id,units") throw Error("id,units");
  const rows = new Map(),
    rejected = [];
  lines.forEach((line, i) => {
    const found = /^([A-Z0-9]{1,12}),([0-9]{1,6})$/.exec(line.trim());
    if (!found) rejected.push([i + 2, "format"]);
    else if (rows.has(found[1])) rejected.push([i + 2, "duplicate"]);
    else rows.set(found[1], +found[2]);
  });
  const values = [...rows.values()],
    mid = median(values),
    mad = median(values.map((x) => Math.abs(x - mid)));
  return {
    rows: [...rows],
    rejected,
    median: mid,
    mad,
    flagged: [...rows]
      .filter(([, x]) => Math.abs(x - mid) > k * Math.max(1, mad))
      .map(([key]) => key),
    units: values.reduce((a, b) => a + b, 0),
  };
}
