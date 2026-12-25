const fs = require("fs"),
  os = require("os"),
  path = require("path"),
  cp = require("child_process"),
  { chromium } = require("playwright-core"),
  assert = require("assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true }),
    local = "http://127.0.0.1:4578/";
  let s;
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => console.log(e.message));
    if (process.argv[2]) {
      await p.goto(process.argv[2]);
      await p.waitForSelector(".card");
      assert.equal(await p.locator(".card").count(), 6);
      await p.click("#add");
      assert(!(await p.isVisible("#fields")));
      console.log("public OK");
      return;
    }
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "tickets-")),
      env = { ...process.env, USERPROFILE: home, HOME: home };
    cp.execFileSync("node", ["ikibilet/server.cjs", "--init"], {
      env,
      input: JSON.stringify([
        ["a", "abc12345"],
        ["b", "abc12345"],
      ]),
    });
    s = cp.spawn("node", ["ikibilet/server.cjs"], { env });
    await new Promise((resolve, reject) => {
      s.once("exit", reject);
      s.stdout.once("data", resolve);
    });
    await p.goto(local);
    await p.waitForSelector(".card");
    for (const width of [1280, 360, 820]) {
      await p.setViewportSize({ width, height: 900 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 1280) await p.screenshot({ path: "ikibilet.png" });
    }
    await p.fill("#q", "Atlas");
    assert.equal(await p.locator(".card").count(), 1);
    async function login(page, u) {
      await page.goto(local);
      await page.click("#login");
      await page.fill("[name=user]", u);
      await page.fill("[name=password]", "abc12345");
      await page.click("#submit");
      await page.waitForFunction(
        (u) => document.querySelector("#identity").textContent === u,
        u,
      );
    }
    await login(p, "a");
    await p.click("#add");
    await p.fill("[name=title]", "Test Günlük");
    await p.selectOption("[name=kind]", "Sinema");
    await p.fill("[name=info]", "Salon 5");
    await p.click("#save");
    await p.waitForSelector(".card");
    const two = await b.newPage();
    two.setDefaultTimeout(4000);
    await login(two, "b");
    await two.click(".card");
    await two.fill("[name=title]", "Yeni");
    await two.click("#save");
    await two.waitForSelector('strong:text("Yeni")');
    await p.click(".card");
    await p.click("#save");
    await p.waitForSelector("#entry [role=alert]:not(:empty)");
    await p.reload();
    await p.waitForSelector('strong:text("Yeni")');
    p.once("dialog", (d) => d.accept());
    await p.click(".card");
    await p.click("#remove");
    await p.waitForSelector("#cards p");
    await p.click("#login");
    await p.waitForSelector(".card");
    assert.equal(await p.locator(".card").count(), 6);
    assert.equal(
      await p.evaluate(
        async () =>
          (
            await fetch("/api", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: '{"action":"delete"}',
            })
          ).status,
      ),
      401,
    );
    console.log("shared CRUD, stale writes, guest, viewport OK");
  } finally {
    s?.kill();
    await b.close();
  }
})();
