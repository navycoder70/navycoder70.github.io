const fs = require("fs"),
  json = (x) => JSON.parse(fs.readFileSync(x + ".json", "utf8")),
  list = json("catalog"),
  ev = (x) => json("evidence/" + x),
  builds = ev("builds"),
  atlas = ev("atlas"),
  sql = ev("mercek"),
  ml = ev("forecast");
const host = "https://navycoder70.github.io",
  gh = "https://github.com/navycoder70/",
  linkedin = "https://www.linkedin.com/in/mehmet-%C3%B6zl%C3%BC-88b704173/";
const email = "mehmetozlu0@gmail.com";
const urls = [];
const img = (id) => "/" + (id === "ongoru" ? "bosphorus" : id) + ".png";
const write = (path, str) => {
  fs.mkdirSync("." + path, { recursive: true });
  fs.writeFileSync("." + path + "index.html", str);
};
const link = (href, label, c = "") =>
  '<a class="' + c + '" href="' + href + '">' + label + "</a>";
const table = (head, rows) =>
  '<div class="scroll"><table><thead><tr>' +
  head.map((x) => "<th>" + x + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      (row) => "<tr>" + row.map((x) => "<td>" + x + "</td>").join("") + "</tr>",
    )
    .join("") +
  "</tbody></table></div>";
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
for (const lang of ["en", "tr"]) {
  const tr = lang === "tr",
    t = (a, b) => (tr ? b : a),
    root = "/" + lang + "/",
    prefix = t("projects", "projeler"),
    path = (id) => root + prefix + "/" + id + "/",
    cv = "/Mehmet-Ozlu-AI-" + lang.toUpperCase() + ".pdf";
  const fmt = (n) =>
      Number(n).toLocaleString(lang, { maximumFractionDigits: 4 }),
    pct = (n) => (tr ? "%" + fmt(n) : fmt(n) + "%"),
    last = ml.folds.at(-1),
    gain = Math.round(100 * (1 - last.LightGBM.mae / last.Seasonal.mae));
  const metrics = [
    pct(atlas.report["Hybrid + trigrams"].hits) + " Recall@3" + t(" · synthetic test"," · sentetik test"),
    sql.passed + "/" + sql.total + t(" SQL checks", " SQL kontrolü") + t(" · synthetic test"," · sentetik test"),
    t("1 timeout · 2/2 recovered", "Tek zaman aşımı · 2/2 kurtarıldı") + t(" · synthetic test"," · sentetik test"),
    pct(gain) + t(" lower forecast MAE · synthetic backtest", " MAE azalması · sentetik tahmin testi"),
  ];
  const archive = root + prefix + "/";
  const duo = "/arcade/duo/?lang=" + lang;
  const chessLink = link(duo + "&game=chess",t("3D Chess","3D Satranç"));
  const text = (a, i) => a[i + Number(tr)],
    slug = (a) => a[0],
    demo = (a) => {
      const id = slug(a),
        i = list.indexOf(a);
      if (["minik-transformer", "izlek-agent"].includes(id)) return "/" + id + "/?lang=" + lang;
      if (id === "fis-defteri") return path(id) + "#demo";
      if (id === "arcade") return duo;
      if (id === "kovan-agents") return "/kovan-agents/?id=1&lang=" + lang;
      if (id === "git-master") return "/git-master/";
      if (id === "super-lig-predictor") return "/super-lig-predictor/";
      if (id === "nexus") return "/nexus/";
      if (id === "ikibilet") return "/iki-bilet/";
      return i < 3
        ? "/demo.html?project=" + id + "&lang=" + lang
        : i === 3
          ? path(id) + "#lab"
          : i < 8
            ? "/lab/?app=" + id + "&lang=" + lang
            : i === 8
              ? "/learning-ai/"
              : "/" + id + "/?lang=" + lang;
    };
  function page(route, title, desc, body, project) {
    const other = route
      .replace("/" + lang + "/", t("/tr/", "/en/"))
      .replace("/" + prefix + "/", t("/projeler/", "/projects/"));
    const en = tr ? other : route,
      tu = tr ? route : other;
    const schema = project
      ? {
          "@type": project[0] === "learning" ? "Course" : project[2] ? "SoftwareSourceCode" : "WebApplication",
          name: project[1],
          ...(project[2] ? { codeRepository: gh + project[2] } : { applicationCategory: "FinanceApplication", operatingSystem: "Web" }),
          url: host + route,
          author: { "@type": "Person", name: "Mehmet Özlü" },
        }
      : route === root
        ? {
            "@type": "Person",
            name: "Mehmet Özlü",
            jobTitle: "Software Engineer",
            url: host + route,
            sameAs: [gh.slice(0, -1), linkedin],
          }
        : {
            "@type": route.endsWith("/blog/")
              ? "Blog"
              : route === archive || route.endsWith("/solutions/") || route.endsWith("/dashboard/") || route.endsWith("/playground/")
                ? "CollectionPage"
                : "TechArticle",
            name: title,
            url: host + route,
          };
    const html = `<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Mehmet Özlü</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${host + route}"><link rel="alternate" hreflang="tr" href="${host + tu}"><link rel="alternate" hreflang="en" href="${host + en}">
<meta property="og:title" content="${title} · Mehmet Özlü"><meta property="og:type" content="website"><meta property="og:url" content="${host + route}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${host + (route.includes("/solutions/") ? "/showcase/excel.png" : img(project?.[0] || (route.endsWith("/blog/fis-defteri/") ? "fis-defteri" : "bosphorus")))}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...schema })}</script><link rel="icon" href="data:,"><link rel="stylesheet" href="/portfolio.css">${route.includes("/solutions/") ? '<link rel="stylesheet" href="/solutions.css">' : ""}${route === archive ? '<script defer src="/concepts.js"></script>' : ""}<script defer src="/site.js"></script>${project?.[0] === "fis-defteri" ? '<link rel="stylesheet" href="/receipt.css"><script defer src="/receipt.js"></script>' : ""}${route.endsWith("/blog/pusula-coder/")?'<link rel="stylesheet" href="/guide.css"><script defer src="/guide.js"></script>':""}
<body>${route === root ? '<p class="now">' + t("This month I’m checking how often Atlas ranks the right source first.", "Bu ay Atlas’ta doğru kaynağın ne sıklıkla ilk sıraya çıktığını inceliyorum.") + "</p>" : ""}<header>${link(root, "MÖ<span>.</span>", "brand")}<nav>${link(root,t("Home","Ana Sayfa"))}${link(root+"solutions/",t("Business solutions","Kurumsal Çözümler"))}${link(root+"playground/","AI Lab")}${link(archive,t("Projects","Projeler"))}${link(root+"blog/",t("Writing","Teknik Yazılar"))}${link(root+"#experience",t("About","Hakkımda"))}${link(root+"#contact",t("Contact","İletişim"))}</nav><div class="actions">${link(other, t("TR", "EN"), "light")}<button id="theme" aria-label="${t("Toggle theme", "Temayı değiştir")}">◐</button></div></header>
<main>${body}</main><footer id="contact"><h2>${t("Get in touch", "İletişim")}</h2><p>${t("Open to remote software engineering and applied AI roles.", "Uzaktan yazılım mühendisliği ve uygulamalı yapay zekâ rollerine açığım.")}</p><div class="actions">${link("mailto:"+email,email)}${link(linkedin, "LinkedIn ↗")}${link(gh, "GitHub ↗")}${link(cv, t("View résumé", "Özgeçmişi gör"))}</div></footer></body></html>`;
    write(route, html);
    urls.push(host + route);
    if (route === root) write("/", html);
  }
  const ext = require("./engineering.cjs")({
    t,
    root,
    path,
    gh,
    link,
    table,
    ml,
    atlas,
    fmt,
    pct,
    ev,
    list,
    page,
  });
  const deep = require("./deep.cjs")({
    t,
    root,
    path,
    gh,
    link,
    table,
    ev,
    fmt,
    pct,
    page,
    ext,
  });
  const tags = (a) => a[3].split(",");
  function card(a) {
    const i = list.indexOf(a),
      [id, name, repo] = a;
    return `<article data-id="${id}" data-project="${name}" data-tags="${a[3]}"><a href="${path(id)}" tabindex="-1" aria-hidden="true">${i === 3 ? '<div class="spark">' + ml.examples["1-43"].forecast.map((n) => '<i style="height:' + n * 1.6 + '%"></i>').join("") + "</div>" : '<img loading="lazy" src="' + img(id) + '" alt="">'}</a><div class="copy"><small>${ext.label(i === 13 ? 2 : 1)} · ${tags(a).slice(0, 4).map(label).join(" · ")}</small><h3>${link(path(id), name)}</h3><p>${text(a, 6)}</p><div class="badge">${metrics[i] || { "fis-defteri":t("Price check · sample receipt","Fiyat kontrolü · örnek fiş"), "minik-transformer":t("1,808 weights · Turkish sample","1.808 ağırlık · Türkçe örnek"), "izlek-agent":t("54/56 · synthetic tool choices","54/56 · yapay araç seçimi testi"), arcade: t("4 online games · 9 solo puzzles","4 çevrimiçi oyun · 9 solo bulmaca"), "kovan-agents": t("5 agents · 100 scenarios","5 ajan · 100 senaryo"), "git-master": t("40 lessons · 12 scenarios", "40 ders · 12 senaryo"), yanki: t("16/16 sample intents", "16/16 örnek komut"), kitapeka: t("547 book-years", "547 kitap-yıl"), pulse: "ESP32 · 128 × 64", motionlab: t("42 presets", "42 hazır hareket"), "pati-adasi": t("3 agents · 5 goals", "3 ajan · 5 hedef"), mola: t("Fictional cafés", "Kurgusal kafeler") }[id] || t("Browser demo", "Tarayıcı demosu")}</div><p class="fine">${i < 3 ? t("Synthetic browser demo · ", "Sentetik tarayıcı demosu · ") + (i === 2 ? "LangGraph / Python" : "Docker · " + t("Optional Ollama", "İsteğe bağlı Ollama")) : i === 3 ? t("Live LightGBM · Local API", "Canlı LightGBM · Yerel API") : id === "izlek-agent" ? t("Cached model scores · live CLI", "Kayıtlı model puanları · yerel çıkarım") : id === "arcade" ? t("Chess · Computer or friend","Satranç · Yapay zekâ veya arkadaş") : id === "fis-defteri" ? t("On-device OCR · private records","Cihazda metin okuma · özel kayıtlar") : id === "ikibilet" ? t("Browser storage", "Tarayıcı depolaması") : t("Local execution", "Yerel çalışır")}</p><div class="actions">${link(demo(a), t("Try demo", "Dene") + " ↗", "primary")}${id==="arcade"?chessLink:""}${link(path(id), t("Case study", "İnceleme"))}${repo ? link(gh + repo, "GitHub") : link(root + "blog/" + id + "/", t("How I built it","Nasıl yaptım?"))}</div></div></article>`;
  }
  function group(id, title, arr) {
    return (
      '<section id="' +
      id +
      '" class="group"><h2>' +
      title +
      '</h2><div class="cards">' +
      arr.map(card).join("") +
      "</div></section>"
    );
  }
  const groups = [
    [list.find(a=>a[0]==="izlek-agent"),list.find(a=>a[0]==="minik-transformer"),list.find(a=>a[0]==="kovan-agents"), list.find(a=>a[0]==="nexus"), list.find(a=>a[0]==="super-lig-predictor"), list[1], list[0], list[3], list[2]],
    [list[12], list[13]],
    [list.find(a => a[0] === "fis-defteri"), ...list.slice(4, 8)],
    [list.find(a => a[0] === "git-master"), list[8]],
    [...list.slice(9, 12), list[14]],
    list.slice(15).filter(a=>!["fis-defteri","minik-transformer","izlek-agent"].includes(a[0]) && a[0]!=="kovan-agents" && a[0]!=="git-master" && a[0]!=="nexus" && a[0]!=="super-lig-predictor"),
  ];

  const summary = t(
    "I’ve built enterprise software and data systems since 2019. At LC Waikiki, I develop retail planning applications. My independent projects explore retrieval, AI agents, text-to-SQL and demand forecasting through reproducible experiments.",
    "2019’dan bu yana kurumsal yazılım ve veri sistemleri geliştiriyorum. LC Waikiki’de perakende planlama uygulamaları üzerine çalışıyorum. Kişisel projelerimde RAG, yapay zekâ ajanları, doğal dilden SQL üretimi ve talep tahmini sistemleri tasarlıyor, geliştiriyor ve ölçüyorum.",
  );
  const experience = t(
    "I’m moving store planning workflows from desktop software to the web. I build Angular and DevExtreme interfaces, C# REST APIs and SQL Server queries, and automate recurring reports.",
    "Mağaza planlama süreçlerini masaüstünden web’e taşıyorum. Angular ve DevExtreme ile ekranları, C# ile REST servislerini geliştiriyorum. SQL Server sorgularını iyileştiriyor ve düzenli raporları otomatikleştiriyorum.",
  );
  const categories = [
    [
      "Planning",
      "Planlama",
      "Cloudflare,D1,Optimization,Retail,Forecasting,Allocation",
    ],
    ["Languages", "Diller", "C#,Python,SQL,JavaScript,TypeScript,C++"],
    ["Backend", "Sunucu", "ASP.NET Core,FastAPI,REST API,WebSocket"],
    [
      "Frontend",
      "Arayüz",
      "React,Angular,ECharts,Tailwind,SVG,CSS,Web Animations API",
    ],
    [
      "AI Engineering",
      "Yapay zekâ",
      "OCR,Tesseract.js,RAG,Ollama,LangGraph,MCP,NLP,LightGBM,XGBoost,TreeSHAP,k-NN,scikit-learn",
    ],
    [
      "Data",
      "Veri",
      "R2,Pandas,Plotly,Streamlit,NumPy,SQLite,PostgreSQL,Redis,SQL Server,DuckDB,Qdrant",
    ],
    ["DevOps", "Altyapı", "Docker,PlatformIO,ESP32"],
    ["Architecture", "Mimari", "Data Processing,Agent Workflows"],
  ];
  const label = (k) =>
    tr
      ? {
          "Agent Workflows": "Yapay zekâ ajanları",
          "Data Processing": "Veri işleme",
          "Machine Learning": "Makine öğrenmesi",
        }[k] || k
      : k === "Agent Workflows"
        ? "AI Agents"
        : k;
  const quick = [
    "Python",
    "C#",
    "ASP.NET Core",
    "SQL",
    "RAG",
    "Agent Workflows",
    "Machine Learning",
    "Docker",
  ];
  const buttons = categories
    .map(
      ([en, tu, words]) =>
        "<div><small>" +
        t(en, tu) +
        '</small><div class="actions">' +
        words
          .split(",")
          .filter(
            (k) =>
              !quick.includes(k) &&
              (ext.tags.includes(k) || list.some((a) => tags(a).includes(k))),
          )
          .map(
            (k) => '<button data-filter="' + k + '">' + label(k) + "</button>",
          )
          .join("") +
        "</div></div>",
    )
    .join("");
  const selection = require("./selection.cjs")({ext,t,root,gh,link,cv,linkedin,list,path,demo,atlas,last,gain,pct,fmt});
  if(process.env.PROJECT_SHEETS==="1") require("./sheets.cjs").enqueue(selection, lang);
  const method = "Hybrid + trigrams";
  const first = ev("answers")[method];
  const ranks = atlas.traces.filter(x => x.mode === method);
  const lower = ranks.filter(x => x.rank === 2 || x.rank === 3).length;
  const hits = atlas.report[method].hits;
  const readingNote = `<div class="reading-note">
    <small>Atlas · ${t("Technical note","Teknik not")}</small>
    <h2>${t("Why did "+pct(hits)+" Recall@3 yield only "+first.correct+" correct first answers?", "Recall@3 "+pct(hits)+" iken ilk yanıt neden sadece "+first.correct+" soruda doğruydu?")}</h2>
    <p class="note">${t(
      "On "+first.total+" synthetic questions, Atlas showed the first result. In "+lower+" cases the right source ranked second or third. Recall@3 counted those as hits, but the reader never saw them.",
      "Atlas, "+first.total+" sentetik soruda kullanıcıya yalnızca ilk sonucu gösterdi. "+lower+" soruda doğru kaynak ikinci veya üçüncü sıradaydı. Recall@3 bu sonuçları başarılı saydı ama kullanıcı doğru kaynağı göremedi."
    )}</p>${link(root+"blog/atlas-reader/",t("Read the experiment","Deneyi incele")+" →")}
  </div>`;
  const workflow = [
    t(["Import","Bring spreadsheet rows into the web app in one batch."],["Veri aktarımı","Excel satırlarını tek seferde web uygulamasına aktar."]),
    t(["Capacity","Review the planned quantities against store capacity."],["Kapasite kontrolü","Planlanan miktarları mağaza kapasitesiyle karşılaştır."]),
    t(["Approval","Check which stage the plan has reached."],["Onay takibi","Planın hangi onay adımında olduğunu gör."]),
    t(["Reporting","Review the automatically generated report."],["Raporlama","Otomatik hazırlanan raporu incele."])
  ];
  const planning = `<div class="planning"><h4>${t("What can a planner do on the web?", "Planlamacı web’de ne yapabiliyor?")}</h4>
  <div class="career-flow">${workflow.map(([label,detail],i)=>'<div><span>0'+(i+1)+'</span><b>'+label+'</b><p>'+detail+'</p></div>').join("")}</div>
  <small>${t("Illustrative workflow. No internal screens or company data.", "Temsili iş akışı. Şirket ekranı veya kurum içi veri içermez.")}</small></div>`;
  const home = `${selection.hero}
<div class="stats">${[
    ["2019", t("Started in software", "Yazılım kariyerimin başlangıcı")],
    [ext.gain, t("Denge · less unmet demand · 52 simulated weeks", "Denge · talep açığında azalma · 52 sentetik hafta")],
    [pct(atlas.report["Hybrid + trigrams"].hits), t("Atlas · Recall@3 · 100 synthetic queries", "Atlas · Recall@3 · 100 sentetik soru")],
    [pct(gain), t("Öngörü · lower MAE · 12 synthetic weeks", "Öngörü · MAE azalması · 12 sentetik hafta")],
  ]
    .map(
      ([n, label], i) =>
        "<div>" +
        link(
          [
            "#experience",
            ext.casePath + "#study",
            path("atlas") + "#lab",
            root + "?focus=ongoru#selection",
          ][i],
          "<strong>" + n + "</strong>" + label,
        ) +
        "</div>",
    )
    .join("")}</div>
${readingNote}
<div id="work"><label class="audience">${t("Who is exploring?","Hangi açıdan incelemek istiyorsun?")}<select id="audience"><option value="">${t("All audiences","Tüm projeler")}</option><option value="business">${t("Business & operations","İş ve operasyon ekipleri")}</option><option value="tech">${t("Engineering & AI","Yazılım ve yapay zekâ ekipleri")}</option><option value="learn">${t("Learning & games","Öğrenme ve oyunlar")}</option></select></label><label for="finder">${t("Search projects", "Proje ara")}<input id="finder" type="search" placeholder="Atlas, Angular, MCP…"></label><p id="count" role="status"></p><div class="actions"><button data-filter="All">${t("All", "Hepsi")}</button>${quick.map((k) => '<button data-filter="' + k + '">' + (k === "ASP.NET Core" ? ".NET" : label(k)) + "</button>").join("")}</div><details id="stack"><summary>${t("All technologies", "Tüm teknolojiler")}</summary>${buttons}<p>LC Waikiki · DevExtreme · Azure DevOps · Jira</p><div id="matches" aria-live="polite"></div></details>
${group("featured", t("Featured AI engineering", "Öne çıkan yapay zekâ projeleri"), groups[0])}
<section id="ask"><small>${t("Ask Mehmet", "Mehmet’e sor")}</small><h2>${t("What would you like to know?", "Neyi merak ediyorsun?")}</h2><p>${t("Local answers with sources. History stays on this page.", "Kaynaklı yerel yanıtlar. Soru geçmişi bu sayfada tutulur.")}</p><form><input maxlength="180" aria-label="${t("Question", "Soru")}" required placeholder="${t("Which projects use Python?", "Hangi projelerde Python kullandın?")}"><button class="primary">${t("Ask", "Sor")}</button></form><div class="actions">${["Python", "RAG", "SQL Server", "MCP", "AI Engineer"].map((q) => '<button data-q="' + q + '">' + q + "</button>").join("")}</div><div id="answers" aria-live="polite"></div></section>
${group("ml", t("Machine learning & data science", "Makine öğrenmesi ve veri bilimi"), groups[1])}
${group("labs", t("Interactive laboratory", "İnteraktif laboratuvar"), groups[2])}
<p>${t("Raf and Rota illustrate tool arguments. The Python MCP server runs locally.", "Raf ve Rota araç parametrelerini gösterir. Python MCP sunucusu yerelde çalışır.")} ${link(gh + "field-ai-lab#local-mcp", "MCP ↗")}</p>
${group("creative", t("Creative engineering", "Yaratıcı mühendislik"), groups[5])}
${group("education", t("Open tools & education", "Açık araçlar ve eğitim"), groups[3])}
${group("experiments", t("Engineering experiments", "Mühendislik deneyleri"), groups[4])}</div>
<section id="metrics"><small>${t("Engineering metrics", "Mühendislik sonuçları")}</small><h2>${t("Tests & builds", "Testler ve derlemeler")}</h2>${table(
    [
      t("Project", "Proje"),
      t("Local tests", "Yerel test"),
      t("Measurement", "Ölçüm"),
      "GitHub Actions",
    ],
    list
      .slice(0, 4)
      .map((a, i) => [
        link(path(a[0]) + "#lab", a[1]),
        [4, 6, 5, 2][i],
        metrics[i],
        link(
          builds[a[2]].url,
          t(builds[a[2]].result, "başarılı") +
            " · " +
            builds[a[2]].date.slice(0, 10),
        ),
      ]),
  )}<p>${t("Snapshots of successful runs. Each project links to the underlying data and measurement method.", "Başarılı çalıştırmaların kayıtları. Her projede ölçüm yöntemine ve ham verilere ulaşabilirsin.")}</p></section>
<section id="experience"><small>2019 — ${t("Present", "Bugün")}</small><h2>${t("Experience", "Deneyim")}</h2><h3>LC Waikiki</h3><b>Application Development Engineer · 02/2021 — ${t("Present", "Bugün")}</b><p id="career">${experience}</p>${planning}<h3>Sporzy</h3><b>Mobile Developer · 09/2019 — 11/2020</b><p>${t("Built and shipped an Ionic 5 and Firebase app connecting athletes with coaches.", "Sporcuları antrenörlerle buluşturan uygulamayı Ionic 5 ve Firebase ile geliştirip yayımladım.")}</p><h3>${t("Galatasaray University", "Galatasaray Üniversitesi")}</h3><p>${t("BSc Computer Engineering", "Bilgisayar Mühendisliği Lisans")} · 2016 — 2021</p><h3>${t("Technical skills","Teknik yetkinlikler")}</h3><p>.NET · Angular · SQL Server · Python · FastAPI · LightGBM · LangGraph · Docker · Azure DevOps</p><details><summary>${t("Résumé preview", "Özgeçmiş önizlemesi")}</summary><iframe loading="lazy" src="${cv}" title="CV"></iframe></details></section>`;
  const cut = (start, end) =>
    home.slice(home.indexOf(start), home.indexOf(end, home.indexOf(start)));
  require("./solutions.cjs")({t,root,link,linkedin,page});
  require("./excelpilot.cjs")({page,t,root,link});
  const dashboard = root + "dashboard/";
  const front = home.slice(0,home.indexOf('<div id="work"')) +
    '<div class="actions" id="work">' +
    link(archive,t("Browse all projects","Tüm projeleri incele") + " →","primary") +
    link(archive+"#matcher", t("Match a job","İlan eşleştir")) +
    link(dashboard,t("Engineering dashboard","Mühendislik paneli")) + "</div>" +
    home.slice(home.indexOf('<section id="experience"'));
  const guide = require("./guide.cjs")({t,root,link,esc,page,records:ev("credentials")});
  const credentials = require("./credentials.cjs")(ev("credentials"), t);
  const guideLink = '<div class="actions">'+link(guide.route,guide.title+" →","primary")+link(guide.route+"#try",t("Try the Python example","Python örneğini dene"))+'</div>';
  page(root,selection.role,summary,front + credentials.replace("</h2>","</h2>"+guideLink));
  const title=t("Project archive","Proje arşivi");
  const desc=t("Filter working demos by audience and technology.","Demoları hedef kitleye ve teknolojiye göre filtrele.");
  page(archive,title,desc,
    "<h1>"+title+"</h1><p>"+desc+"</p>" +
    link("/atolye/",t("Application workshop · 36 Turkish prototypes","Uygulama Atölyesi · 36 prototip")+" ↗") +
    cut('<div id="work"', '<section id="featured"') + ext.feature +
    cut('<section id="featured"', '<section id="ask"') +
    cut('<section id="ml"', '<section id="metrics"') +
    cut('<section id="metrics"', '<section id="experience"') +
    ext.matcher + cut('<section id="ask"', '<section id="ml"') +
    ext.architecture + ext.journey +
    '<section id="retail"><h2>' + t("Retail AI laboratory", "Perakende yapay zekâ laboratuvarı") +

          "</h2><p>" +
          t(
            "Research archive · Denge v1 uses CP-SAT for one item in one week. The live v2 service tests eight variants over 52 weeks.",
            "Araştırma arşivi · Denge v1 tek ürün ve tek hafta için CP-SAT kullanır. Canlı Denge v2 sekiz varyantı 52 haftada sınar.",
          ) +
          '</p><div class="actions">' +
          ["Denge v1", "Gözcü", "Damga", "Görü", "Akış", "Terazi"]
            .map((name, i) =>
              link(
                i===1?"/retail-ai-engineering/gozcu/?lang="+lang:"/retail-ai-engineering/#" +
                  ["denge", "gozcu", "damga", "goru", "akis", "terazi"][i],
                name + " · " + ext.label([2, 1, 4, 3, 2, 3][i]),
              ),
            )
            .join("") +
          '</div></section><p id="career" hidden>' + experience + '</p>'
  );


  const mlrows = ml.folds.flatMap((row) =>
    ["Seasonal", "LightGBM", "XGBoost"].map((model) => [
      row.origin + 1 + "–" + (row.origin + 12),
      model,
      ...["mae", "rmse", "wape", "batch_ms"].map((k) =>
        row[model][k] == null ? "—" : fmt(row[model][k]),
      ),
    ]),
  );
  const panels = [
    table(
      [t("Method", "Yöntem"), "Recall@3", "MRR", "p95 ms", "API USD"],
      Object.entries(atlas.report).map(([k, r]) => [
        k,
        pct(r.hits),
        fmt(r.mrr),
        fmt(r.p95),
        r.api_usd,
      ]),
    ),
    table(
      [t("Queries", "Sorgu"), t("Exact matches", "Tam eşleşme"), "p95 ms"],
      [[sql.total, sql.passed, fmt(sql.p95)]],
    ),
    table(
      [
        t("Store", "Mağaza"),
        t("Events", "Adımlar"),
        t("Elapsed ms", "Geçen ms"),
      ],
      Object.entries(ev("pusula")).map(([k, log]) => [
        k,
        log.length,
        fmt(log.at(-1).elapsed_ms),
      ]),
    ),
    table(
      [
        t("Weeks", "Haftalar"),
        "Model",
        "MAE",
        "RMSE",
        "WAPE %",
        t("Batch ms", "Toplu ms"),
      ],
      mlrows,
    ),
  ];
  const scope = [
    t(
      "20 Turkish passages, 100 synthetic questions, one relevant passage per question. CPU query time excludes loading and indexing. This offline retrieval experiment is separate from the 12-question app test and does not measure generated answers.",
      "20 Türkçe metin, 100 sentetik soru ve soru başına tek doğru metin. CPU süresi yükleme ve dizinlemeyi dışarıda bırakır. Çevrimdışı arama deneyi 12 soruluk uygulama testinden ayrıdır. Üretilen yanıtların kalitesini ölçmez.",
    ),
    t(
      "Three metrics × six periods × two groupings × two store scopes. TestClient measures the local SQLite endpoint against independent Python aggregation. No free-form LLM or SQL Server benchmark.",
      "Üç ölçü × altı dönem × iki kırılım × iki mağaza kapsamı. TestClient yerel SQLite uç noktasını bağımsız Python toplamlarıyla karşılaştırır. Serbest dil modeli ve SQL Server ölçülmedi.",
    ),
    t(
      "Two recorded runs using deterministic Python tools and an automated approval callback. Time excludes real human review. The checkpoint exists only in memory.",
      "Deterministik Python araçları ve otomatik onayla kaydedilen iki çalıştırma. Gerçek insan bekleme süresi hariç. Kayıt yalnızca bellekte.",
    ),
    t(
      "7.8 million synthetic observations, 100 stores, 500 SKUs. Two thousand sampled series, 24,000 predictions per window. The final 12 weeks were held out. Empirical coverage was 88.92% with a target of 90%. Fictional holiday calendar.",
      "7,8 milyon sentetik gözlem, 100 mağaza, 500 ürün. 2 bin seri örneklendi, dönem başına 24 bin tahmin yapıldı. Son 12 hafta test için ayrıldı. %90 hedefli aralıkta gerçekleşen kapsama %88,92. Tatiller varsayımsal.",
    ),
  ];
  const architecture = {
    Microphone: t(
      "Browser speech recognition produces a transcript with permission. Audio may go to the provider. Typing bypasses the microphone.",
      "İzin verildiğinde tarayıcı konuşmayı yazıya çevirir. Ses sağlayıcıya gidebilir. Klavye girişi mikrofonu atlar.",
    ),
    "Intent routing": t(
      "Character trigrams compare the query to four trained centroids. Out-of-domain requests need fallback handling.",
      "Karakter üçlüleriyle soru dört sınıf merkezine göre puanlanır. Konu dışı sorularda ek doğrulama gerekir.",
    ),
    "Local tools": t(
      "Read-only tools select a saved retail result. Live queries would need a scoped API.",
      "Salt okunur araçlar örnek perakende sonuçlarını seçer. Canlı sorgular için yetkilendirilmiş bir API gerekir.",
    ),
    Speech: t(
      "Speech synthesis reads the response using installed voices. Text remains available if a voice is missing.",
      "Tarayıcı metni kurulu seslerle okur. Uygun ses yoksa kullanıcı yazılı yanıtı inceleyebilir.",
    ),
    Qdrant: t(
      "Stores passage vectors and metadata. Filtering by workspace narrows search. BM25 is a lexical alternative.",
      "Metin vektörlerini ve üst veriyi saklar. Çalışma alanı filtresi aramayı daraltır. Sözcük tabanlı alternatif BM25’tir.",
    ),
    "ASP.NET Core": t(
      "The C# gateway separates browser requests from the Python service. A direct API would reduce hops.",
      "C# katmanı tarayıcı isteklerini Python servisinden ayırır. Doğrudan API daha az ağ adımı gerektirir.",
    ),
    Angular: t(
      "Collect questions and present results in the local application. The hosted preview uses plain JavaScript.",
      "Yerel uygulamada soruyu alır ve sonuçları sunar. Web önizlemesi sade JavaScript kullanır.",
    ),
    FastAPI: t(
      "Validates requests and returns structured Python results. Batch jobs could use a CLI instead.",
      "İstekleri doğrular ve Python sonuçlarını yapılandırılmış olarak döndürür. Toplu işlemlerde komut satırı da kullanılabilir.",
    ),
    SQLite: t(
      "Read sample business records with parameterized SQL. A server database would support shared storage.",
      "Örnek kayıtları parametreli SQL ile okur. Paylaşılan veri için sunucu tabanlı veritabanı kullanılabilir.",
    ),
    SQLGlot: t(
      "Parse the generated query and verify its shape before execution. Fixed views would narrow the allowed questions.",
      "Üretilen sorguyu çalıştırmadan önce ayrıştırır ve biçimini denetler. Sabit görünümler soru çeşitliliğini azaltır.",
    ),
    LangGraph: t(
      "Runs analysis, charting and forecasts in parallel, then joins them at validation. A script would be simpler for a linear flow.",
      "Analiz, grafik ve tahmini paralel çalıştırıp doğrulamada birleştirir. Doğrusal akış için betik daha basit olurdu.",
    ),
    Checkpoint: t(
      "Retain the validated preview across a reviewer decision using InMemorySaver. A persistent store would survive a restart.",
      "Onay sırasında doğrulanmış önizlemeyi InMemorySaver ile korur. Kalıcı depolama yeniden başlatmaya dayanır.",
    ),
    LightGBM: t(
      "Fit boosted trees to lagged sales and planned promotions. XGBoost had a slightly lower final MAE.",
      "Gecikmeli talep ve planlı kampanyalarla ağaçlar eğitilir. XGBoost son testte biraz daha düşük MAE elde etti.",
    ),
    TreeSHAP: t(
      "Additive contributions explain week one. A global importance ranking cannot explain one prediction.",
      "Toplamsal katkılar ilk haftayı açıklar. Genel önem sırası tek bir tahmini açıklayamaz.",
    ),
    "Time split": t(
      "Train only on preceding weeks. Random splits can leak future information.",
      "Yalnızca geçmiş haftalarda eğitilir. Rastgele ayırma gelecek bilgilerini sızdırabilir.",
    ),
    NumPy: t(
      "Generate seeded synthetic weekly demand and indexed lag features.",
      "Sabit tohumla sentetik haftalık talep ve geçmiş dönem girdileri oluşturur.",
    ),
    Validation: t(
      "Recompute totals before approval. Invalid output stops the run.",
      "Onay öncesi toplamları yeniden hesaplar. Hata varsa akış durur.",
    ),
    Report: t(
      "Only approved runs include the declining category and July estimate.",
      "Düşen kategori ve temmuz tahmini yalnızca onaylanmış rapora eklenir.",
    ),
    Evidence: t(
      "The default mode returns source text. Ollama generation is optional.",
      "Varsayılan mod kaynak metni döndürür. Ollama ile üretim isteğe bağlıdır.",
    ),
  };
  const written = [...list.slice(0,4), list.find(a => a[0] === "fis-defteri")];
  const posts = written.map(([id]) => {
    const [head, ...paras] = fs
      .readFileSync("writing/" + id + "." + lang + ".md", "utf8")
      .trim()
      .replaceAll("\r", "")
      .split(/\n\n+/);
    return [head.slice(2), ...paras];
  });
  const article = (blocks, id) =>
    blocks
      .map((line) =>
        line.startsWith("## ")
          ? "<h3>" + esc(line.slice(3)) + "</h3>"
          : line.startsWith("```")
            ? "<pre><code>" +
              esc(line.split("\n").slice(1, -1).join("\n")).replace(
                /\b(SELECT|SUM|FROM|GROUP BY|for|in|assert|interrupt)\b/g,
                "<b>$1</b>",
              ) +
              "</code></pre>"
            : "<p>" + esc(line) + "</p>",
      )
      .join("");
  page(
    root + "blog/",
    t("Engineering notes", "Mühendislik notları"),
    summary,
    "<h1>" +
      t("Engineering notes", "Mühendislik notları") +
      "</h1><ol><li>" +
      link(root + "blog/fis-defteri/",posts.at(-1)[0]) + "</li><li>" +
      link(guide.route,guide.title) + "</li><li>" +
      link(root + "blog/atlas-reader/", deep.article) +
      "</li><li>" +
      link(
        ext.casePath,
        t(
          "Denge · allocation across 500 stores",
          "Denge · 500 mağazada ürün dağıtımı",
        ),
      ) +
      "</li>" +
      posts.slice(0,4)
        .map(
          ([title], i) =>
            "<li>" + link(root + "blog/" + written[i][0] + "/", title) + "</li>",
        )
        .join("") +
      "</ol>" +
      posts
        .map(
          ([title, ...paras], i) =>
            '<section id="' +
            written[i][0] +
            '"><small>' +
            written[i][1] +
            " · " +
            Math.ceil(paras.join(" ").split(/\s+/).length / 180) +
            t(" min read", " dk okuma") +
            "</small><h2>" +
            esc(title) +
            '</h2><p class="flow">' +
            written[i][5].replaceAll("|", " → ") +
            "</p>" +
            article(paras, written[i][0]) +
            link(
              path(written[i][0]),
              written[i][0] === "fis-defteri" ? t("Try the receipt","Örnek fişi dene") : t("See the evidence", "Ölçümleri incele") + " →",
            ) +
            "</section>",
        )
        .join(""),
  );
  posts.forEach(([title, ...body], i) =>
    page(
      root + "blog/" + written[i][0] + "/",
      title,
      body[0],
      "<h1>" +
        esc(title) +
        "</h1><p class=flow>" +
        written[i][5].replaceAll("|", " → ") +
        "</p>" +
        article(body, written[i][0]) +
        link(path(written[i][0]), written[i][1]),
    ),
  );
  page(
    dashboard,
    t("Engineering dashboard", "Mühendislik paneli"),
    summary,
    "<h1>" +
      t("Engineering dashboard", "Mühendislik paneli") +
      "</h1>" +
      ext.monitor +
      ext.arena +
      deep.study +
      deep.forecast +
      deep.sql +
      deep.readerBlock +
      "<h2>" +
      t("Recorded experiments", "Kayıtlı deneyler") +
      "</h2>" +
      table(
        [
          t("Project", "Proje"),
          t("Scope", "Kapsam"),
          "p95 ms",
          t("Evidence", "Kanıt"),
        ],
        list
          .slice(0, 4)
          .map((a, i) => [
            link(path(a[0]), a[1]),
            metrics[i],
            i === 0
              ? fmt(atlas.report["Hybrid + trigrams"].p95)
              : i === 1
                ? fmt(sql.p95)
                : "—",
            builds[a[2]]
              ? link(
                  builds[a[2]].url,
                  builds[a[2]].date.slice(0, 10) +
                    " · " +
                    builds[a[2]].sha.slice(0, 7),
                )
              : link(gh + a[2], "GitHub"),
          ]),
      ) +
      "<p>" +
      t(
        "Atlas CPU retrieval and Mercek SQLite API timings cover different tasks. These runs contain no token billing data.",
        "Atlas CPU araması ve Mercek SQLite API süreleri farklı işlemleri ölçer. Bu deneylerde token faturası verisi yoktur.",
      ) +
      "</p>" +
      ext.unmeasured +
      "<h2>MLflow · " +
      t("local candidate", "yerel aday") +
      " v" +
      ev("candidate").version +
      "</h2><p>PSI " +
      fmt(ev("candidate").psi) +
      " · " +
      link("/evidence/candidate.json", t("Registry snapshot", "Kayıt özeti")) +
      "</p><h2>LightGBM · " +
      ml.version +
      "</h2>" +
      panels[3] +
      "<p>WAPE " +
      pct(last.LightGBM.wape) +
      " · " +
      t("Interval coverage", "Aralık kapsaması") +
      " " +
      pct(ml.interval.test_coverage * 100) +
      "</p><h2>" +
      t("Live check", "Canlı kontrol") +
      '</h2><button id="probe">' +
      t("Measure portfolio response", "Portföy yanıtını ölç") +
      '</button><p id="timing"></p>',
  );
  for (const [i, a] of list.entries()) {
    if (a[0] === "fis-defteri") {
      require("./receipt.cjs")({t, path, root, page, link, project:a, text, title:posts.at(-1)[0]});
      continue;
    }
    const [id, name, repo, tech, file, diagram] = a,
      build = builds[repo],
      code = gh + repo + "/blob/" + (build?.sha || "main") + "/";
    const arch = diagram
      .split("|")
      .map((component, j) => {
        const lab = {
          "minik-transformer": [
            ["src/transformer.js",t("Build the vocabulary from the training rows only.","Sözlüğü sadece eğitim satırlarıyla oluştur.")],
            ["src/transformer.js",t("The last input attends to the five visible positions.","Son girdi, görünen beş konuma dikkat ağırlıkları verir.")],
            ["src/worker.js",t("The browser trains in a separate worker.","Tarayıcı eğitimi ayrı bir iş parçacığında yürütür.")],
            ["tests/core.test.js",t("Compare analytic gradients with finite differences.","Hesaplanan türevleri sonlu farklarla karşılaştır.")]
          ],
          "izlek-agent": [
            ["infer.py",t("The local worker loads a frozen language model.","Yerel sürüm, ağırlıkları sabit bir dil modeli yükler.")],
            ["train.py",t("Learn a rank-six update on seven output rows.","Yedi çıktı satırına uygulanan düşük dereceli güncellemeyi eğit.")],
            ["src/runtime.js",t("Permissions and explicit approval gate the actions.","Araç izinleri ve kullanıcı onayı eylemleri sınırlar.")],
            ["src/policy.json",t("Inspect held-out mistakes and the score table.","Testteki hataları ve puan tablosunu incele.")]
          ]
        }[id];
        const multiplayer = [
          t("Create a room and share its link privately. Keep the host tab open.", "Oda aç ve bağlantıyı özel olarak paylaş. Oyun sırasında odanın açıldığı sekme açık kalsın."),
          t("Two browsers exchange encrypted game packets through a public MQTT test broker.", "İki tarayıcı, şifrelenmiş oyun verilerini herkese açık bir MQTT test sunucusu üzerinden iletir."),
          t("The host checks turns, rejects stale moves and sends snapshots with hidden cards removed.", "Odayı açan cihaz sırayı kontrol eder, eski hamleleri reddeder ve kapalı kartların değerlerini diğer oyuncudan gizler.")
        ];
        const roles = [
          ["coordinator", t("Mira assigns a mission and accepts a verified plan or holds the sailing.", "Mira görevi dağıtır. Doğrulanan planı onaylar veya seferi durdurur.")],
          ["fleet", t("Bora checks vessel capacity, handling equipment and availability.", "Bora gemilerin kapasitesini, ekipmanını ve uygunluğunu kontrol eder.")],
          ["navigator", t("Lina enumerates open routes between required stops.", "Lina zorunlu duraklar arasındaki açık yolları bulur.")],
          ["analyst", t("Efe computes travel time, cost and emissions, then ranks feasible quotes.", "Efe süreyi, maliyeti ve salımı hesaplar. Sınırlara uyan teklifleri sıralar.")],
          ["auditor", t("Vera validates the proposal and requests a new plan after a disruption.", "Vera teklifi doğrular. Koşullar değiştiğinde yeni bir plan ister.")],
        ];
        const gitModules = [
          ["src/core/command-parser.ts", t("The parser accepts a limited command set. It never runs a system shell.", "Komut ayrıştırıcı yalnızca desteklenen komutları kabul eder. Bilgisayarında sistem komutu çalıştırmaz.")],
          ["src/core/git-engine.ts", t("isomorphic-git writes Git objects into a virtual file system. Exercises check the resulting repository state.", "isomorphic-git kayıtları sanal dosya sistemine Git nesneleri olarak yazar. Alıştırmalar deponun son durumunu kontrol eder.")],
          ["src/features/visualization.ts", t("D3 draws each commit and links it to its parents. Select a node to see the file changes.", "D3 her kaydı önceki kayıtlara bağlar. Bir noktaya tıklayarak değişen dosyaları görebilirsin.")],
          ["src/core/ai-mentor.ts", t("Local rules explain errors and suggest a next step. Optional model recommendations require a separate backend.", "Yerel kurallar hataları açıklar ve sonraki adımı önerir. İsteğe bağlı dil modeli bağlantısı için ayrı bir sunucu gerekir.")]
        ];
        const filePath = lab ? lab[j][0] : id === "arcade" ? ["web/duo/duo.js","web/duo/relay.js","web/duo/rules.js"][j] : id === "kovan-agents" ? "src/engine.ts#L" + [229,284,311,339,398][j] : id === "git-master" ? gitModules[j][0] : id === "super-lig-predictor" ? ["train.py","train.py","docs/sim.js","main.ts","api.py"][j] : id === "nexus" ? ["main.ts","gateway/Program.cs","ongoru.mjs","denge.js","flow.mjs"][j] : id === "pati-adasi" && component === "SVG" ? "art.js" :
          id === "yanki"
            ? j === 1
              ? "web/infer.js"
              : "web/app.js"
            : component === "ASP.NET Core"
              ? "api/Program.cs"
              : component === "FastAPI"
                ? i === 3
                  ? "api.py"
                  : "ai/main.py"
                : component === "Angular"
                  ? "web/main.ts"
                  : file;
        return (
          "<details " +
          (j === 0 ? "open" : "") +
          "><summary>" +
          String(j + 1).padStart(2, "0") +
          " · " +
          (tr
            ? {
                "Git engine": "Git motoru",
                "Commit graph": "Kayıt grafiği",
                Microphone: "Mikrofon",
                "Intent routing": "Niyet sınıflandırma",
                "Local tools": "Yerel araçlar",
                Speech: "Seslendirme",
                Evidence: "Kaynak",
                Validation: "Doğrulama",
                Report: "Rapor",
                Checkpoint: "Kayıt noktası",
                "Time split": "Zamana göre ayırma",
              }[component] || component
            : component) +
          "</summary><p>" +
          (lab ? lab[j][1] : id === "arcade" ? multiplayer[j] : id === "kovan-agents" ? roles[j][1] : id === "git-master" ? gitModules[j][1] : architecture[component] || text(a, 10)) +
          "</p>" +
          link(code + filePath, t("Source", "Kaynak") + " ↗") +
          "</details>"
        );
      })
      .join("");
    const decisions = [
      [
        t(
          "Combining lexical scores and embeddings recovers more sources, but encoding costs CPU. Batch document encoding before adding query workers.",
          "Sözcük ve vektör skorlarını birlikte kullanmak daha çok kaynağı buluyor. Kodlama CPU tükettiği için sorgu çalışanlarını artırmadan önce belgeleri toplu kodlamak mümkün.",
        ),
        t(
          "Recorded · BM25 missed the package arrival question. Even reranking leaves its source outside the first three.",
          "Ölçüldü · BM25 paket varış sorusunda belge bulamadı. Yeniden sıralama da doğru kaynağı ilk üçe taşıyamadı.",
        ),
      ],
      [
        t(
          "Bound parameters preserve a small decision space. Free SQL could express more queries. For larger panels index year, week and store.",
          "Bağlı parametreler sorgu alanını sınırlar. Serbest SQL daha esnek olurdu. Daha büyük tablolarda yıl, hafta ve mağaza dizinleri incelenebilir.",
        ),
        t(
          "Live test · omit the time window in a fresh session. The template asks for a period before execution.",
          "Canlı test · Yeni oturumda dönem belirtme. Şablon sorgudan önce kaç hafta istendiğini sorar.",
        ),
      ],
      [
        t(
          "Checkpoints let a reviewer pause parallel branches. In-memory state is cheap but a durable store is needed for restart recovery.",
          "Kayıt noktası paralel işlerden sonra inceleme için durmayı sağlar. Bellek içi durum düşük maliyetlidir. Süreç yeniden başladığında devam etmek için kalıcı depo gerekir.",
        ),
        t(
          "Injected SQL faults · one timeout recovered in both cities. Two consecutive timeouts halted both runs. No restart recovery test.",
          "Yapay SQL hatası · İlk zaman aşımından sonra iki şehirde de rapor kurtarıldı. İki ardışık zaman aşımında iki akış da durdu. Süreci yeniden başlatma sınanmadı.",
        ),
      ],
      [
        t(
          "Lagged features let trees learn seasonal effects. XGBoost has a slightly lower final MAE. Batched scoring limits per-series overhead.",
          "Gecikmeli özelliklerle ağaçlar sezon etkisini öğrenir. XGBoost son dönemde biraz daha düşük MAE elde etti. Toplu tahmin seri başına işlem yükünü sınırlar.",
        ),
        t(
          "Recorded · nominal 90% intervals covered ",
          "Ölçüldü · Hedefi %90 olan aralığın kapsaması ",
        ) +
          pct(ml.interval.test_coverage * 100) +
          t(
            ". New items without history remain untested.",
            ". Geçmişi olmayan ürünler henüz sınanmadı.",
          ),
      ],
    ];
    const decision =
      i < 4
        ? "<section><h2>" +
          t("Engineering decisions", "Mühendislik kararları") +
          "</h2><p>" +
          decisions[i][0] +
          "</p><h3>" +
          t("Failure cases", "Hata senaryoları") +
          "</h3><p>" +
          decisions[i][1] +
          "</p></section>"
        : "";
    const liveSQL =
      i === 1
        ? `<script defer src="/sql-asm.js"></script><script defer src="/sql-live.js"></script><section><small>SQLite · 312 ${t("synthetic rows", "sentetik satır")}</small><h2>${t("Live retail query", "Canlı mağaza sorgusu")}</h2><p>${t("A bounded template compares changes between the first and last week and sums period sales. Ask for 2–52 weeks.", "Sınırlı sorgu şablonu ilk ve son haftadaki değişimi karşılaştırır, dönem satışlarını toplar. 2–52 hafta seçebilirsin.")}</p><form id="sqlLive"><input aria-label="SQL" value="${t("Stores with rising capacity and falling sales in the last 12 weeks", "Son 12 haftada kapasitesi artmasına rağmen satışları düşen mağazaları getir")}"><button class="primary">${t("Run", "Çalıştır")}</button><button type="button">${t("Outlet + last year", "Outlet + geçen yıl")}</button><output aria-live="polite"></output></form></section>`
        : "";
    const dialog =
      i === 1
        ? '<section id="dialog"><small>' +
          t("Recorded interaction · SQLite", "Kaydedilmiş diyalog · SQLite") +
          "</small><h2>" +
          t("Three connected questions", "Birbirini izleyen üç soru") +
          "</h2><p>" +
          t(
            "Open each turn to see the retained filters. This two-year sample is separate from the single-year SQL tests.",
            "Korunan filtreleri görmek için adımları aç. Bu iki yıllık örnek tek yıllık SQL testlerinden ayrıdır.",
          ) +
          "</p>" +
          ev("dialog")
            .map(
              (turn, n) =>
                "<details " +
                (n === 0 ? "open" : "") +
                "><summary>" +
                (n + 1) +
                " · " +
                (tr
                  ? turn.message
                  : [
                      "Which stores gained capacity but lost sales over twelve weeks?",
                      "Only outlet stores.",
                      "Compare with the same period last year.",
                    ][n]) +
                "</summary><p>" +
                (turn.outlet
                  ? "Outlet"
                  : "Outlet + " + t("High street", "Cadde")) +
                " · " +
                t("Weeks 41–52", "41–52. haftalar") +
                "</p>" +
                table(
                  [
                    t("Store", "Mağaza"),
                    t("Capacity Δ", "Kapasite Δ"),
                    t("Sales Δ", "Satış Δ"),
                    "2026",
                    ...(turn.history ? ["2025"] : []),
                  ],
                  turn.rows.map((row) => row.slice(0, turn.history ? 5 : 4)),
                ) +
                "<p>" +
                t(
                  "First to last week change and 12-week totals.",
                  "İlk ve son hafta farkı ile 12 haftalık toplamlar.",
                ) +
                "</p></details>",
            )
            .join("") +
          link("/evidence/dialog.json", t("View SQL", "SQL’i gör")) +
          "</section>"
        : "";
    const extra =
      i < 4
        ? `<section id="lab" data-lab="${id}"><small>${t("Recorded experiments", "Kayıtlı deneyler")}</small><h2>${[t("Retrieval comparison", "Belge arama karşılaştırması"), t("SQL result checks", "SQL sonuç kontrolleri"), t("Execution timeline", "Çalışma akışı"), t("Demand forecast", "Talep tahmini")][i]}</h2>${panels[i]}<p>${scope[i]}</p><div id="controls"></div><div id="output" aria-live="polite"></div>${link("/evidence/" + (i === 3 ? "forecast" : id) + ".json", t("Raw results", "Ham sonuçlar") + " ↗")}${i === 2 ? link("/evidence/recovery.json", t(" · Recovery results", " · Kurtarma testi")) : i === 0 ? link("/evidence/playground.json", t(" · Top 5", " · İlk 5")) : ""}</section>
<section><h2>${t("Engineering evidence", "Mühendislik kanıtları")}</h2><p>${[4, 6, 5, 2][i]} ${t("local tests passed", "yerel test geçti")} · ${link(build.url, "GitHub Actions · " + t(build.result, "başarılı") + " · " + build.date.slice(0, 10), "ci")} · ${link(gh + repo + "/commit/" + build.sha, build.sha.slice(0, 7))}</p><p>${t("Local CPU run with no paid model calls. Hardware, hosting and maintenance costs are excluded.", "Yerel CPU deneyinde ücretli model çağrısı yok. Donanım, barındırma ve bakım giderleri hariç.")}</p><h3>${t("Lessons & next steps", "Çıkarımlar ve sonraki adımlar")}</h3><p>${text(a, 12)}</p>${link(root + "blog/#" + id, posts[i][0] + " →")}</section>`
        : "";
    page(
      path(id),
      name,
      text(a, 6),
      `<div class="case"><small>${ext.label(i === 13 ? 2 : 1)} · ${tech.split(",").join(" · ")}</small><h1>${name}</h1><p>${text(a, 6)}</p><div class="actions">${link(demo(a), t("Try demo", "Demoyu dene"), "primary")}${id==="arcade"?chessLink+link("/arcade/?lang="+lang,t("Solo puzzles","Tek kişilik bulmacalar")):""}${link("#architecture", t("Architecture", "Mimari"))}${link(gh + repo, "GitHub ↗")}${i < 2 ? link("https://raw.githubusercontent.com/navycoder70/" + repo + "/main/docs/demo.mp4", "Video ↗") : ""}</div></div>
<section><h2>${t("Problem & approach", "Problem ve yaklaşım")}</h2>${i < 4 || ["minik-transformer","izlek-agent"].includes(id) || id === "arcade" || id === "kovan-agents" || id === "git-master" ? "<p>" + text(a, 8) + "</p>" : ""}<p>${text(a, 10)}</p></section>
<section id="architecture"><h2>${t("Architecture explorer", "Mimari gezgini")}</h2><p class="flow">${id === "git-master" && tr ? "Terminal → Git motoru → Kayıt grafiği → Git Mentor" : diagram.replaceAll("|", " → ")}</p>${arch}</section>${id === "atlas" ? ext.answers : ""}${id === "ongoru" ? deep.forecast : id === "mercek" ? deep.sql : id === "atlas" ? deep.readerBlock : ""}${decision}${id === "pusula" ? ext.recovery : ""}${liveSQL}${dialog}${extra}${i >= 12 ? "<section>" + link(gh + repo + (["git-master","kovan-agents","izlek-agent","minik-transformer"].includes(id) ? "/blob/main/docs/architecture.md" : ["ikibilet", "pati-adasi", "nexus", "super-lig-predictor"].includes(id) ? "/blob/main/README.md" : "/blob/main/ENGINEERING_REVIEW.md"), t("Engineering review", "Teknik inceleme") + " ↗") + '<img loading="lazy" alt="' + name + '" src="/' + id + '.png"></section>' : ""}`,
      a,
    );
  }
}
urls.push(host + "/atolye/");
urls.push(host + "/arcade/duo/");
fs.writeFileSync(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
    "</urlset>",
);
