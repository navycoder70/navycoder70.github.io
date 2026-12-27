const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER || "msedge",
  });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 360, height: 800 },
    });
    const origin = "https://navycoder70.github.io";
    const url =
      "https://ozlu-portfolio-stats.candyladybird1024.chatgpt.site/api/stats";
    const live = process.argv.includes("--live");
    if (!live) {
      await ctx.route(origin + "/**", (route) => {
        let file = "." + new URL(route.request().url()).pathname;
        if (file.endsWith("/")) file += "index.html";
        return route.fulfill({ path: file });
      });
    }
    const p = await ctx.newPage();
    await p.goto(origin + "/tr/");
    await p.waitForSelector(".traffic[data-ready]", { timeout: 10000 });
    console.log(await p.innerText(".traffic summary"));
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (live) return;
    const ids = new Set();
    let clicks = 0,
      offline = false;
    await ctx.addInitScript(() =>
      Object.defineProperty(navigator, "webdriver", { get: () => false }),
    );
    await ctx.route(url, (route) => {
      if (offline) return route.abort();
      const { kind, id } = route.request().postDataJSON();
      assert.match(id, /^[0-9a-f]{32}$/);
      ids.add(id);
      if (kind === "click") clicks++;
      return route.fulfill({
        json: { active: ids.size, clicks },
        headers: { "Access-Control-Allow-Origin": origin },
      });
    });
    await p.reload();
    await p.waitForSelector(".traffic[data-ready]");
    await p.click(".traffic summary");
    assert.match(await p.innerText(".traffic div"), /2 dakika/);
    const q = await ctx.newPage();
    await q.goto(origin + "/en/");
    await q.waitForSelector(".traffic[data-ready]");
    assert.equal(ids.size, 1);
    assert.match(await q.innerText(".traffic summary"), /active now/);
    await q.evaluate(() =>
      window.addEventListener("click", (e) => e.preventDefault()),
    );
    await q.locator('a[href$=".pdf"]').first().click();
    await q.waitForFunction(
      () =>
        document.querySelector(".traffic b:last-of-type").textContent === "1",
    );
    assert.equal(clicks, 1);
    offline = true;
    await q.evaluate(() => window.dispatchEvent(new Event("online")));
    await q.waitForSelector(".traffic:not([data-ready])");
    assert.equal(await q.innerText(".traffic b"), "—");
    console.log("EN, TR, tabs, clicks, offline OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
