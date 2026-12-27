const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: process.env.BROWSER || "msedge",
    args:
      process.env.GITHUB_ACTIONS && !process.argv[2]
        ? ["--use-gl=angle", "--use-angle=swiftshader"]
        : [],
  });
  try {
    const p = await b.newPage();
    const base = process.argv[2] || "http://127.0.0.1:8988/";
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log("ERROR", e.message);
    });
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 160));
    });
    p.setDefaultTimeout(10000);
    await p.goto(base);
    console.log(
      "WebGL2",
      await p.evaluate(
        () => !!document.createElement("canvas").getContext("webgl2"),
      ),
    );
    await p.waitForSelector("nav a");
    const links = await p
      .locator("nav a")
      .evaluateAll((list) =>
        list.map((a) => [a.hash, a.firstChild.textContent]),
      );
    assert(links.length >= 36);
    for (let width of [360, 1280]) {
      await p.setViewportSize({ width, height: 840 });
      for (const [hash, name] of links) {
        await p.evaluate((h) => (location.hash = h), hash);
        await p.waitForFunction(
          (s) => document.querySelector("h1").textContent === s,
          name,
        );
        if (!(await p.locator("#result").count())) throw Error("empty " + name);
        const dim = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
        ]);
        assert(dim[0] <= dim[1], name + " overflow");
        if (width === 360) {
          const click = (sel) => p.click("#" + sel);
          const result = () => p.innerText("#result");
          if (name === "KeşfetTR") {
            await p.fill(
              "#query",
              "Eşimle Bursa 09.00 21.00 3.000 TL İskender",
            );
            await click("apply");
            assert.equal(await p.inputValue("#budget"), "3000");
            assert.match(await result(), /İskender/);
            await click("rain");
          }
          if (name === "PlakaAI") {
            await click("ocr");
            await p.waitForFunction(
              () => document.querySelector("#plate").value.length > 0,
              null,
              { timeout: 40000 },
            );
            console.log("OCR", await p.inputValue("#plate"));
            await click("log");
            assert.match(await result(), /•••/);
          }
          if (name === "ÇöpAI" || name === "ParkBul") {
            const frame = async (color) =>
              p.setInputFiles("#file", {
                name: "test.png",
                mimeType: "image/png",
                buffer: Buffer.from(
                  await p.evaluate((c) => {
                    let a = document.createElement("canvas");
                    a.width = 480;
                    a.height = 300;
                    let g = a.getContext("2d");
                    g.fillStyle = "white";
                    g.fillRect(0, 0, 480, 300);
                    g.fillStyle = c;
                    g.fillRect(10, 10, 100, 80);
                    return a.toDataURL().split(",")[1];
                  }, color),
                  "base64",
                ),
              });
            await frame("white");
            if (name === "ÇöpAI") {
              await p.waitForFunction(
                () =>
                  /İlk beş|Model açılamadı/.test(
                    document.querySelector("#msg").textContent,
                  ),
                null,
                { timeout: 60000 },
              );
              assert.match(await p.innerText("#msg"), /İlk beş/);
            } else {
              await p.waitForSelector("#calibrate", { state: "visible" });
              await click("calibrate");
              await frame("black");
              await p.waitForFunction(() =>
                document.querySelector("#msg").textContent.includes("Turuncu"),
              );
              await click("compare");
              assert.equal(
                await p.locator("[data-slot='0']").innerText(),
                "P1 · Dolu",
              );
              assert.match(await result(), /11/);
            }
          }
          if (name === "SayBak") assert.match(await result(), /7/);
          if (name === "YuvaAI") {
            await click("exec");
            assert.match(await result(), /%30/);
            await click("exit");
            assert.match(await result(), /0 W/);
          }
          if (name === "Evİkizi") await click("record");
          if (name === "Sula") {
            await click("pump");
            assert.equal(Number(await p.inputValue("#moist")), 65);
          }
          if (name === "TeklifAI") assert.match(await result(), /9.804/);
          if (name === "VardiyaAI") assert.match(await result(), /7. gün/);
          if (name === "OdaAI") {
            await click("place");
            assert(await p.isDisabled("#place"));
          }
          if (name === "RobotAI" || name === "DeneyAI") {
            await click("run");
            assert.match(await result(), /16 adım/);
          }
          if (name === "İşaretAI") {
            const buffer = await p.locator("#hand").screenshot();
            await p.setInputFiles("#file", {
              name: "blank.png",
              mimeType: "image/png",
              buffer,
            });
            await p.waitForFunction(
              () =>
                /bulunamadı|yüklenemedi/.test(
                  document.querySelector("#msg").textContent,
                ),
              null,
              { timeout: 45000 },
            );
            assert.match(await p.innerText("#msg"), /El bulunamadı/);
          }
        }
      }
      console.log(width, links.length, "checked");
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
