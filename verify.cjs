const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  http = require("http"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const root = process.argv[2] || "http://127.0.0.1:8934",
    b = await chromium.launch({
      channel: process.env.BROWSER || "msedge",
      headless: true,
    });
  let server;
  try {
    if (!process.argv[2])
      server = http
        .createServer((req, res) => {
          let loc = new URL(req.url, root).pathname;
          if (loc.endsWith("/")) loc += "index.html";
          if (
            !/^\/[a-zA-Z0-9.\-_/]+$/.test(loc) ||
            loc.includes("..") ||
            !fs.existsSync("." + loc) ||
            !fs.statSync("." + loc).isFile()
          )
            return res.writeHead(404).end();
          res.setHeader(
            "Content-Type",
            {
              html: "text/html; charset=utf-8",
              css: "text/css",
              js: "text/javascript",
              json: "application/json",
              png: "image/png",
              pdf: "application/pdf",
              woff2: "font/woff2",
            }[loc.split(".").at(-1)] || "application/octet-stream",
          );
          res.end(fs.readFileSync("." + loc));
        })
        .listen(8934, "127.0.0.1");
    const p = await b.newPage(),
      errors = [];
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (res) => {
      if (res.status() >= 400) errors.push(res.url() + " " + res.status());
    });
    const go = async (loc) => {
      const res = await p.goto(root + loc);
      assert(res.ok(), loc + " " + res.status());
      await p.evaluate(() => document.fonts.ready);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        loc + " horizontal overflow",
      );
    };
    for (const width of [360, 820, 1280]) {
      await p.setViewportSize({ width, height: 860 });
      for (const lang of ["tr", "en"]) {
        const base = "/" + lang + "/",
          prefix = base + (lang === "tr" ? "projeler" : "projects") + "/";
        await go(base + "solutions/excelpilot/");
        assert.equal(await p.locator(".pilot-step img").count(), 3);
        await p.locator(".pilot-step img").evaluateAll((images) =>
          Promise.all(
            images.map((img) => {
              img.loading = "eager";
              return img.decode();
            }),
          ),
        );
        await p.click(".example-sheet summary");
        assert(await p.isVisible(".example-sheet details p"));
        await p.click("#questions summary >> nth=0");
        assert(await p.isVisible("#questions details[open] p"));
        assert.equal(
          await p.locator('.pilot-guide a[href*="github.com/"]').count(),
          0,
        );
        await p.click('.pilot-guide a[href*="?product=excel"]');
        await p.waitForSelector("#product");
        assert.equal(await p.inputValue("#product"), "ExcelPilot");
        await go(base + "solutions/");
        assert.equal(
          await p.getAttribute("#pilot-excel a", "href"),
          base + "solutions/excelpilot/",
        );
        assert.equal(await p.locator(".product").count(), 12);
        assert.equal(
          await p.locator('.solutions a[href*="github.com/"]').count(),
          0,
        );
        await p.click('[data-category="1"]');
        assert.equal(await p.locator(".product:visible").count(), 3);
        await p.click('[data-category="-1"]');
        for (const [slug, name] of require("./solutions.json")) {
          await p.click("#pilot-" + slug + " button");
          await p.locator("#detail img").evaluate((img) => img.decode());
          assert.equal(await p.innerText("#detail h2"), name);
          if (slug === "excel") {
            assert.equal(await p.locator("[data-slide]").count(), 3);
            for (const id of ["excel", "excel-approved", "excel-map"]) {
              await p.click('[data-slide="' + id + '"]');
              const url = await p
                .locator("#detail img")
                .evaluate(async (img) => {
                  await img.decode();
                  return img.currentSrc;
                });
              assert(url.endsWith("/showcase/" + id + ".png"));
            }
          }
          if (slug === "akis") {
            await p.click("[data-request]");
            assert.equal(await p.inputValue("#product"), name);
          } else await p.click("#dismiss");
        }
        await p.fill("#need", "Sample workflow");
        await p.click("#brief button");
        assert(
          (await p.inputValue("#draft textarea")).includes("Sample workflow"),
        );
        assert(
          (await p.getAttribute("#draft a", "href")).startsWith(
            "https://www.linkedin.com/",
          ),
        );
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
        );
        await go(base);
        assert.equal(await p.locator('[data-proof]:visible').getAttribute('data-proof'),'denge');
        assert.equal(await p.locator('nav a').count(),7);
        assert.equal(await p.locator('[data-proof]').count(),6);
        assert.equal(await p.locator('[data-project]').count(),0);
        assert.match(await p.innerText('.stats'),/MAE/);
        assert.equal(await p.locator('.reading-note').count(),1);
        assert.match(await p.innerText('.reading-note'),/92.*80/s);
        assert.match(await p.innerText('.reading-note'),/12/);
        assert.equal(await p.locator('.career-flow div').count(),4);
        assert.equal(await p.locator('.now').count(),1);
        assert.equal(await p.locator('.traffic').count(),0);
        assert.equal(await p.getAttribute('#contact a[href^="mailto"]','href'),'mailto:mehmetozlu0@gmail.com');
        await checkSelection(p,lang);
        assert((await p.getAttribute("iframe","src")).includes("Mehmet-Ozlu-AI-"));
        await go(prefix);
        await p.selectOption('#audience','business');
        assert(await p.isVisible('[data-project="Denge"]'));
        assert(!(await p.isVisible('[data-id="git-master"]')));
        await p.selectOption('#audience','learn');
        assert(!(await p.isVisible('[data-project="Denge"]')));
        assert(await p.isVisible('[data-id="git-master"]'));
        await p.selectOption('#audience','');
        assert.equal(await p.locator("article").count(), require("./catalog.json").length);
        assert.equal(await p.locator("#metrics tbody tr").count(), 4);

        await p.click("#example");
        assert((await p.innerText("#evidence")).includes("Kubernetes"));
        assert.equal(await p.locator("#evidence a").count(), 9);
        await p.fill(
          "#job",
          "Python is not required. Golang, K8s, Azure OpenAI, 5 years of Machine Learning. Go to production.",
        );
        await p.click("#match");
        const text = await p.innerText("#evidence");
        for (const k of [
          "Kubernetes",
          "Go",
          "Azure AI",
          "5 ",
          lang === "tr" ? "Gerekli değil" : "Not required",
        ])
          assert(text.includes(k), text);
        assert.equal(await p.locator("#evidence a").count(), 2);
        await p.fill("#job", "Go to production");
        await p.click("#match");
        assert(!(await p.innerText("#evidence")).includes("Go ·"));
        await p.fill("#job", "semantic document search");
        await p.click("#match");
        assert(
          (await p.innerText("#evidence")).includes("Atlas"),
          await p.innerText("#evidence"),
        );
        await p.click("#erase");
        for (const q of [
          "Python",
          "LightGBM",
          "Machine Learning",
          "Cloudflare",
          "D1",
          "Optimization",
          "Retail",
          "Forecasting",
          "Allocation",
        ]) {
          await p.fill("#finder", q);
          assert(await p.isVisible('[data-project="Denge"]'), q);
        }

        await p.fill("#finder", "");
        for(const name of ["minik-transformer","izlek-agent"]){
          const demo=p.locator('#featured article a.primary[href="/'+name+'/?lang='+lang+'"]')
          assert(await demo.isVisible())
        }
        await p.fill("#finder", "Kovan");
        const kovan = p.locator('#featured article[data-project="Kovan"]');
        assert(await kovan.isVisible());
        assert.equal(await kovan.locator('a.primary').getAttribute('href'), '/kovan-agents/?id=1&lang=' + lang);
        await p.fill("#finder", "GitMaster");
        const gitCard = p.locator('#education article[data-project="GitMaster"]');
        assert(await gitCard.isVisible());
        assert.equal(await gitCard.locator("a.primary").getAttribute("href"), "/git-master/");
        assert.equal(await gitCard.locator('a[href="https://github.com/navycoder70/git-master"]').count(), 1);
        await p.fill("#finder", "motionlab");
        assert.equal(await p.locator("article:visible").count(), 1);
        await p.fill("#finder", "");
        await p.click("#stack summary");
        await p.click('[data-filter="Python"]');
        assert.equal(await p.locator("article:visible").count(), 12);
        await p.click('[data-filter="All"]');
        await p.click('[data-q="MCP"]');
        assert.equal(await p.locator("#answers a").count(), 3);
        await p.fill("form input", "Unknownxyz");
        await p.press("form input", "Enter");
        assert.equal(await p.locator("#answers a").count(), 0);
        await p.click("#theme");
        await go(base + "dashboard/");
        await p.waitForSelector("#measure");
        assert.equal(await p.getAttribute("#gozcu .primary","href"),"/retail-ai-engineering/gozcu/?lang="+lang);
        assert.equal(await p.locator("#arena meter").count(), 9);
        await go(base + "blog/denge/");
        await p.waitForSelector("#denge");
        await go(base + "dashboard/");
        await p.click("#probe");
        await p.waitForFunction(() =>
          document.querySelector("#timing").textContent.includes("200"),
        );
        await go(base + "playground/");
        assert.equal(await p.getAttribute(".studio .primary","href"),"/atolye/");
        assert(await p.isVisible('a[href="/arcade/duo/?lang='+lang+'"]'));
        await p.waitForSelector("#nxdata tbody tr");
        assert.equal(await p.locator("#nxdata tbody tr").count(), 20);
        await p.fill("#nxrate", "3");
        await p.click("#nxrun");
        assert((await p.innerText("#nxstate")).includes("SQLite"));
        await p.fill("#nxq", "unknown");
        await p.click("#nxrun");
        assert(await p.isDisabled("#nxaccept"));
        await go(base + "blog/atlas-reader/");
        await go(base + "blog/atlas/");
        assert.equal(
          JSON.parse(
            await p.locator('script[type="application/ld+json"]').textContent(),
          )["@type"],
          "TechArticle",
        );
        await go(base + "blog/");
        for (const [id] of require("./catalog.json")) {
          await go(prefix + id + "/");
          assert.equal(
            JSON.parse(
              await p
                .locator('script[type="application/ld+json"]')
                .textContent(),
            )["@type"],
            id === "learning" ? "Course" : id === "fis-defteri" ? "WebApplication" : "SoftwareSourceCode",
          );
          if (id === "fis-defteri") {
            const save = p.locator('#receipt-form [type=submit]');
            assert(await save.isDisabled());
            await p.fill('#receipt-form [name=milk]', "32,50");
            await save.click();
            assert.match(await p.innerText("#receipt-month"), /1[.,]297/);
            assert(await save.isDisabled());
            await p.click('#receipt-form [type=reset]');
            assert.match(await p.innerText("#receipt-month"), /1[.,]249/);
            assert.equal(await p.locator('main a[href*="github.com"]').count(),0);
            await go(base + "blog/fis-defteri/");
            assert(await p.isVisible('main a[href="' + prefix + 'fis-defteri/"]'));
          }
          if (id === "atlas") {
            await p.waitForSelector("#query");
            await p.selectOption("#query", "1");
            assert((await p.innerText("#output")).includes("MiniLM"));
          }
          if (id === "mercek") {
            await p.click("#sqlLive .primary");
            await p.waitForSelector("#sqlLive meter");
            assert.equal(await p.locator("#sqlLive meter").count(), 2);
            await p.click("#sqlLive button[type=button]");
            assert.equal(await p.locator("#sqlLive h3").count(), 1);
            assert((await p.innerText("#sqlLive output")).includes("2025"));
            await p.locator("#dialog summary").last().click();
            assert((await p.innerText("#dialog")).includes("1284"));
            await p.selectOption("#query", "71");
            assert((await p.innerText("#output")).includes("SELECT"));
          }
          if (id === "pusula") {
            await p.selectOption("#city", "1");
            assert.equal(await p.locator("#output details").count(), 8);
          }
          if (id === "ongoru") {
            await p.selectOption("#store", "99");
            await p.selectOption("#sku", "499");
            assert((await p.innerText("#output")).includes("TreeSHAP"));
            const old = await p.innerText(".chart");
            await p.selectOption("#offer", "3");
            assert.notEqual(old, await p.innerText(".chart"));
            await p.fill("#stock", "0");
            assert.equal(await p.locator(".chart i").count(), 12);
          }
        }
        console.log(width, lang, "OK");
      }
    }
    const nojs = await b.newPage({ javaScriptEnabled: false });
    await nojs.goto(root + "/tr/");
    assert.equal(await nojs.locator("[data-proof]").count(),6);
    await nojs.goto(root + "/tr/projeler/");
    assert.equal(await nojs.locator("article").count(), require("./catalog.json").length);
    await p.goto(root + "/?lang=tr#work", { waitUntil: "commit" });
    await p.waitForURL("**/tr/#work");
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
    if (server) server.close();
  }
})();

async function checkSelection(p,lang){
 for(const id of ["denge","atlas","ongoru","kovan-agents","orderflow","git-master"]){
 await p.locator('[data-focus="'+id+'"]').click()
 const panel=p.locator('[data-proof]:visible')
 assert.equal(await panel.count(),1)
 assert.equal(await panel.getAttribute("data-proof"),id)
 assert.equal(await panel.locator("a").count(),3)
 if(id==="ongoru")assert.match(await panel.innerText(),/8[.,]323.*4[.,]572.*45/s)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.reload()
 assert.equal(await p.locator('[data-proof]:visible').getAttribute("data-proof"),"git-master")
 assert((await p.locator('header .light').getAttribute("href")).endsWith('?focus=git-master'))
 assert.equal(await p.locator('.sheet').getAttribute('href'),'/Mehmet-Ozlu-Projects-'+lang.toUpperCase()+'.pdf')
 await p.locator('[data-focus="atlas"]').click()
}
