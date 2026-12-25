const fs = require("node:fs"),
  assert = require("node:assert/strict");
const repos = require("./catalog.json").slice(0, 4);
const routes = [
  ["ai/retrieval-results.json", "atlas.json"],
  ["ai/sql-results.json", "mercek.json"],
  ["timeline.json", "pusula.json"],
  ["metrics.json", "forecast.json"],
];
async function get(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "portfolio-build" },
  });
  if (!res.ok) throw Error(res.status + " " + url);
  return res.json();
}
(async () => {
  const summary = {};
  for (const [i, [id, name, repo]] of repos.entries()) {
    const base = "https://api.github.com/repos/navycoder70/" + repo;
    const run = (
      await get(base + "/actions/runs?branch=main&event=push&per_page=15")
    ).workflow_runs.find((job) => job.conclusion === "success");
    assert(run && run.conclusion === "success" && run.head_branch === "main");
    const info = {
      url: run.html_url,
      status: run.status,
      result: run.conclusion,
      sha: run.head_sha,
      date: run.updated_at,
    };
    const [file, local] = routes[i];
    const raw =
      "https://raw.githubusercontent.com/navycoder70/" +
      repo +
      "/" +
      info.sha +
      "/";
    const source = await get(raw + file);
    // Evidence changes need editorial review. Never execute fetched code.
    assert.deepEqual(
      source,
      JSON.parse(fs.readFileSync("evidence/" + local, "utf8")),
      repo + " changed its measurements",
    );
    if (i === 3) {
      assert.deepEqual(
        await get(raw + "trees.json"),
        require("./evidence/trees.json"),
      );
      const lags = await fetch(raw + "lags.bin");
      assert(
        lags.ok &&
          Buffer.from(await lags.arrayBuffer()).equals(
            fs.readFileSync("evidence/lags.bin"),
          ),
      );
    }
    summary[repo] = info;
    console.log(id, info.sha.slice(0, 7), info.date);
  }
  fs.writeFileSync(
    "evidence/builds.json",
    JSON.stringify(summary, null, 2) + "\n",
  );
})();
