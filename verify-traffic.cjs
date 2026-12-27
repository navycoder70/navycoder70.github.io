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
    const requests = [];
    ctx.on("request", (req) => {
      if (req.url().startsWith(url)) requests.push(req.url());
    });
    const p = await ctx.newPage();
    for (const lang of ["tr", "en"]) {
      await p.goto(origin + "/" + lang + "/");
      assert.equal(await p.locator(".now").count(), 1);
      assert.equal(await p.locator(".traffic").count(), 0);
      await p.locator('.stats a[href*="focus=ongoru"]').click();
      await p.waitForSelector('[data-proof="ongoru"]:visible');
      assert.match(await p.innerText('[data-proof="ongoru"]'), /45/);
      await p.locator(".reading-note a").click();
      assert.equal(
        new URL(p.url()).pathname,
        "/" + lang + "/blog/atlas-reader/",
      );
      assert.equal(
        await p.innerText('#contact a[href^="mailto:"]'),
        "mehmetozlu0@gmail.com",
      );
    }
    assert.deepEqual(requests, []);
    console.log("No counter calls, focus links, technical note and email OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
