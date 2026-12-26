const fs = require("node:fs");
const { chromium } = require("playwright-core");
const jobs = [];
exports.enqueue = (data, lang) => jobs.push({ data, lang });
const origin = "https://navycoder70.github.io";
const a = (url, text) =>
  '<a href="' + new URL(url, origin).href + '">' + text + " ↗</a>";
const font = (name) =>
  fs.readFileSync("inter-" + name + "-wght-normal.woff2").toString("base64");
function sheet({ items, intro, role, linkedin, gh, cv, available }, lang) {
  const t = (en, tr) => (lang === "tr" ? tr : en);
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>Mehmet Özlü · ${t("Selected projects", "Seçili projeler")}</title>
 <style>
 @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font("latin")});font-weight:100 900}
 @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font("latin-ext")});unicode-range:U+0100-024F;font-weight:100 900}
 @page{size:A4;margin:0}
 *{box-sizing:border-box}
 body{margin:0;background:#fffef9;color:#112f40;font:14px/1.45 Inter,sans-serif;print-color-adjust:exact}
 header{background:#112f40;color:white;padding:40px 49px 30px}
 h1,h2,p{margin:0}h1{font:48px/1.1 Georgia;margin:7px 0 12px}
 small{font-size:12px;letter-spacing:.6px;font-weight:660}
 header small,header a{color:#93f1ce}
 header p{color:#e6f0f4;margin-bottom:14px}
 main{padding:0 49px}
 section{padding:15px 0;border-bottom:1px solid #ccd6da}
 .row{display:flex;justify-content:space-between;align-items:baseline}
 h2{font:29px Georgia}section small{color:#205781;letter-spacing:0}
 section p{margin:5px 0;color:#243e50}
 .note{color:#425d6a;font-size:13px}
 a{font-size:13px;text-decoration:none;font-weight:650;margin-right:16px;color:#12599c}
 footer{padding:17px 0 0;color:#234757;font-size:12px;font-weight:600}
 </style><header><div class="row"><small>MEHMET ÖZLÜ &nbsp; / &nbsp; ${t("SELECTED PROJECTS", "SEÇİLİ PROJELER")}</small><small>${t("Independent work", "Kişisel çalışmalar")}</small></div>
 <h1>Mehmet Özlü</h1><p><b>${role}</b> · ${available}</p><p>${intro}</p>
 ${a("/" + lang + "/", t("Portfolio", "Portföy"))}${a(linkedin, "LinkedIn")}${a(gh, "GitHub")}${a(cv, t("Résumé", "Özgeçmiş"))}</header>
 <main>${items.map((x, i) => '<section><div class="row"><h2>0' + (i + 1) + " &nbsp; " + x.name + "</h2><small>" + x.stack + "</small></div><p><strong>" + x.question + "</strong></p><p>" + x.text + '</p><p class="note">' + x.limit + "</p>" + a(x.live, t("Try demo", "Demoyu dene")) + a(x.details, t("Case study", "İnceleme")) + a(x.proof, x.evidence) + "</section>").join("")}
 <footer class="row"><span>navycoder70.github.io/${lang}/</span><span>01 / 01</span></footer></main></html>`;
}
async function generate() {
  process.env.PROJECT_SHEETS = "1";
  require("./build.cjs");
  if (jobs.length !== 2) throw Error("Both locales required");
  const browser = await chromium.launch({
    channel: process.env.BROWSER || "msedge",
  });
  try {
    for (const { data, lang } of jobs) {
      const page = await browser.newPage({
        viewport: { width: 794, height: 1122 },
      });
      await page.setContent(sheet(data, lang));
      await page.evaluate(() => document.fonts.ready);
      const bottom = await page
        .locator("footer")
        .evaluate((el) => el.getBoundingClientRect().bottom);
      if (bottom > 1115) throw Error(lang + " overflow " + bottom);
      const pdf = await page.pdf({
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
      });
      if (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length !== 1)
        throw Error("Page count");
      fs.writeFileSync("." + data.file, pdf);
      if (process.env.PREVIEW)
        await page.screenshot({
          path: process.env.TEMP + "/sheet-" + lang + ".png",
        });
      console.log(lang, bottom, pdf.length);
    }
  } finally {
    await browser.close();
  }
}
if (require.main === module)
  generate().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
