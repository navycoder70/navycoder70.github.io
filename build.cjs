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
const urls = [];
const metrics = [
  atlas.report["Hybrid + trigrams"].hits + "% Recall@3",
  sql.passed + "/" + sql.total + " SQL",
  ev("pusula").Ankara.length + " steps",
  ml.folds.at(-1).LightGBM.mae + " MAE",
];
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
  const text = (a, i) => a[i + Number(tr)],
    slug = (a) => a[0],
    demo = (a) => {
      const id = slug(a),
        i = list.indexOf(a);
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
          "@type": "SoftwareSourceCode",
          name: project[1],
          codeRepository: gh + project[2],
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
        : { "@type": "Blog", name: title, url: host + route };
    const html = `<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Mehmet Özlü</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${host + route}"><link rel="alternate" hreflang="tr" href="${host + tu}"><link rel="alternate" hreflang="en" href="${host + en}">
<meta property="og:title" content="${title} · Mehmet Özlü"><meta property="og:type" content="website"><meta property="og:url" content="${host + route}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${host + img(project?.[0] || "bosphorus")}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...schema })}</script><link rel="icon" href="data:,"><link rel="stylesheet" href="/portfolio.css"><script defer src="/site.js"></script>
<body><header>${link(root, "MÖ<span>.</span>", "brand")}<nav>${link(root + "#work", t("Projects", "Projeler"))}${link(root + "#labs", "AI Lab")}${link(root + "#metrics", t("Metrics", "Ölçümler"))}${link(root + "blog/", t("Writing", "Yazılar"))}${link(root + "#experience", t("Experience", "Deneyim"))}${link(root + "#contact", t("Contact", "İletişim"))}</nav><div class="actions">${link(other, t("TR", "EN"), "light")}<button id="theme" aria-label="${t("Toggle theme", "Temayı değiştir")}">◐</button></div></header>
<main>${body}</main><footer id="contact"><h2>${t("Get in touch", "İletişim")}</h2><p>${t("Open to remote software engineering and applied AI roles.", "Uzaktan yazılım mühendisliği ve uygulamalı yapay zekâ rollerine açığım.")}</p><div class="actions">${link(linkedin, "LinkedIn ↗")}${link(gh, "GitHub ↗")}${link(cv, t("View résumé", "Özgeçmişi gör"))}</div></footer></body></html>`;
    write(route, html);
    urls.push(host + route);
    if (route === root) write("/", html);
  }
  const tags = (a) => a[3].split(",");
  function card(a) {
    const i = list.indexOf(a),
      [id, name, repo] = a;
    return `<article data-project="${name}" data-tags="${a[3]}"><a href="${path(id)}" tabindex="-1" aria-hidden="true">${i === 3 ? '<div class="spark">' + ml.examples["1-43"].forecast.map((n) => '<i style="height:' + n * 1.6 + '%"></i>').join("") + "</div>" : '<img loading="lazy" src="' + img(id) + '" alt="">'}</a><div class="copy"><small>${tags(a).slice(0, 4).join(" · ")}</small><h3>${link(path(id), name)}</h3><p>${text(a, 6)}</p><div class="badge">${metrics[i] || t("Browser demo", "Tarayıcı demosu")}</div><p class="fine">${i < 3 ? t("Synthetic browser demo · ", "Sentetik tarayıcı demosu · ") + (i === 2 ? "LangGraph / Python" : "Docker · " + t("Optional Ollama", "İsteğe bağlı Ollama")) : i === 3 ? t("Live LightGBM · Local API", "Canlı LightGBM · Yerel API") : t("Local execution", "Yerel çalışır")}</p><div class="actions">${link(demo(a), t("Try demo", "Dene") + " ↗", "primary")}${link(path(id), t("Case study", "İnceleme"))}${link(gh + repo, "GitHub")}</div></div></article>`;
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
    list.slice(0, 3),
    list.slice(3, 4),
    list.slice(4, 8),
    list.slice(8, 9),
    list.slice(9),
  ];
  const today = new Date(),
    years = Math.floor(
      (15 + (today.getUTCFullYear() - 2021) * 12 + today.getUTCMonth() - 1) /
        12,
    );
  const summary = t(
    "I build retail applications at LC Waikiki with .NET, Angular and SQL Server. My own projects explore retrieval, AI workflows and demand forecasting.",
    "LC Waikiki’de .NET, Angular ve SQL Server ile perakende uygulamaları geliştiriyorum. Kendi projelerimde belge arama, yapay zekâ iş akışları ve talep tahmini üzerine çalışıyorum.",
  );
  const experience = t(
    "I work with retail teams on requirements, migrate desktop workflows to Angular and DevExtreme, build C# REST APIs and tune SQL Server queries. I manage releases in Azure DevOps and help colleagues adopt GitHub Copilot and Cursor.",
    "Perakende ekipleriyle ihtiyaçları belirliyor, masaüstü süreçlerini Angular ve DevExtreme ile web’e taşıyorum. C# REST API’leri geliştiriyor, SQL Server sorgularını iyileştiriyorum. Azure DevOps üzerinden sürümleri yönetiyor, ekibin GitHub Copilot ve Cursor kullanımına destek oluyorum.",
  );
  const home = `<div class="hero"><div><small>Software Engineer · Applied AI & Data Systems</small><h1>Mehmet Özlü<span>.</span></h1><p>${summary}</p><div class="actions">${link("#work", t("Explore projects", "Projeleri keşfet"), "primary")}${link("#demos", t("Live demos", "Canlı demolar"))}${link(gh, "GitHub ↗")}${link(cv, t("Résumé", "Özgeçmiş"))}</div></div><img src="/bosphorus.png" width="1254" height="1254" alt=""></div>
<div class="stats">${[
    [years + "+", t("Years in software", "Yıl deneyim")],
    [groups[0].length, t("Featured projects", "Öne çıkan proje")],
    [groups[2].length, t("Interactive labs", "İnteraktif deney")],
    [ev("lessons"), t("Turkish lessons", "Türkçe ders")],
  ]
    .map(([n, label]) => "<div><strong>" + n + "</strong>" + label + "</div>")
    .join("")}</div>
<details id="demos"><summary>${t("All demos", "Tüm demolar")} ↗</summary><div class="actions">${list.map((a) => link(demo(a), a[1])).join("")}</div></details>
<div id="work"><details id="stack"><summary>${t("Engineering stack · filter by technology", "Teknik yetkinlikler · teknolojiye göre filtrele")}</summary><div class="actions">${["All", ...new Set(list.flatMap(tags))].map((x) => '<button data-filter="' + x + '">' + (x === "All" ? t("All", "Hepsi") : x) + "</button>").join("")}</div><p>LC Waikiki · DevExtreme · Azure DevOps · Jira</p><div id="matches" aria-live="polite"></div></details>
${group("featured", t("Featured engineering projects", "Öne çıkan projeler"), groups[0])}
<section id="ask"><small>Ask My Portfolio</small><h2>${t("What would you like to know?", "Neyi merak ediyorsun?")}</h2><p>${t("Local search with cited excerpts from this portfolio.", "Bu portföyden kaynak gösteren yerel metin araması.")}</p><form><input maxlength="180" aria-label="${t("Question", "Soru")}" required placeholder="${t("Which projects use Python?", "Hangi projelerde Python kullandın?")}"><button class="primary">${t("Ask", "Sor")}</button></form><div class="actions">${["Python", "RAG", "SQL Server", "MCP", "AI Engineer"].map((q) => '<button data-q="' + q + '">' + q + "</button>").join("")}</div><div id="answers" aria-live="polite"></div></section>
${group("ml", t("Machine learning", "Makine öğrenmesi"), groups[1])}
${group("labs", t("Interactive laboratory", "İnteraktif laboratuvar"), groups[2])}
${group("education", t("Education & tools", "Eğitim ve araçlar"), groups[3])}
${group("experiments", t("Engineering experiments", "Mühendislik deneyleri"), groups[4])}</div>
<section id="metrics"><small>Engineering metrics</small><h2>${t("Tests & builds", "Testler ve derlemeler")}</h2>${table(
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
        [3, 6, 4, 2][i],
        metrics[i],
        link(
          builds[a[2]].url,
          builds[a[2]].result + " · " + builds[a[2]].date.slice(0, 10),
        ),
      ]),
  )}<p>${t("Snapshots of successful runs. Each project links to the underlying data and measurement method.", "Başarılı çalıştırmaların kayıtları. Her projede ölçüm yöntemine ve ham verilere ulaşabilirsin.")}</p></section>
<section id="experience"><small>2019 — ${t("Present", "Bugün")}</small><h2>${t("Experience", "Deneyim")}</h2><h3>LC Waikiki</h3><b>Application Development Engineer · 02/2021 — ${t("Present", "Bugün")}</b><p id="career">${experience}</p><h3>Sporzy</h3><b>Mobile Developer · 09/2019 — 11/2020</b><p>${t("Built and shipped an Ionic 5 and Firebase app connecting athletes with coaches.", "Sporcuları antrenörlerle buluşturan uygulamayı Ionic 5 ve Firebase ile geliştirip yayımladım.")}</p><h3>${t("Galatasaray University", "Galatasaray Üniversitesi")}</h3><p>${t("BSc Computer Engineering", "Bilgisayar Mühendisliği Lisans")} · 2016 — 2021</p><details><summary>${t("Résumé preview", "Özgeçmiş önizlemesi")}</summary><iframe loading="lazy" src="${cv}" title="CV"></iframe></details></section>`;
  page(root, "Software Engineer · Applied AI & Data Systems", summary, home);
  const mlrows = ml.folds.flatMap((row) =>
    ["Seasonal", "LightGBM", "XGBoost"].map((model) => [
      row.origin + 1 + "–" + (row.origin + 12),
      model,
      ...["mae", "rmse", "wape", "batch_ms"].map((k) => row[model][k] ?? "—"),
    ]),
  );
  const panels = [
    table(
      [t("Method", "Yöntem"), "Recall@3", "MRR", "p95 ms", "API USD"],
      Object.entries(atlas.report).map(([k, r]) => [
        k,
        r.hits + "%",
        r.mrr,
        r.p95,
        r.api_usd,
      ]),
    ),
    table(
      [t("Queries", "Sorgu"), t("Exact matches", "Tam eşleşme"), "p95 ms"],
      [[sql.total, sql.passed, sql.p95]],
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
        log.at(-1).elapsed_ms,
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
  const posts = [
    [
      t(
        "Why two shipping questions failed",
        "İki kargo sorusu neden başarısız oldu?",
      ),
      t(
        "In the initial 12-question Atlas check, both “Paket varış tarihi?” and “Sevkiyatlar kaç günde ulaşır?” returned no sources. The passage said “Standart kargo teslimat süresi 3 iş günüdür.” The questions express the same need without the key shipping terms.",
        "Atlas’ın ilk 12 soruluk testinde “Paket varış tarihi?” ve “Sevkiyatlar kaç günde ulaşır?” için kaynak dönmedi. Belgede “Standart kargo teslimat süresi 3 iş günüdür.” yazıyordu. Sorular aynı ihtiyacı farklı kelimelerle anlatıyordu.",
      ),
      t(
        "I ran a separate 100-query comparison. BM25 found neither passage. MiniLM ranked the relevant document fifth and second respectively. Hybrid reranking preserved those two ranks. At a cutoff of three, one of the failures remains.",
        "Ayrı 100 soruluk karşılaştırmada BM25 iki soruda da belgeyi bulamadı. MiniLM doğru kaynağı sırasıyla beşinci ve ikinci sıraya aldı. Hibrit yeniden sıralama bu iki sırayı değiştirmedi. İlk üç ölçütünde bir hata hâlâ sürüyor.",
      ),
      t(
        "Inspect a single rank before celebrating aggregate recall. My next test would add ambiguous and unanswerable queries, then measure when the system should abstain.",
        "Toplam başarı oranıyla birlikte tek tek sıraları da inceliyorum. Sonraki deneyde belirsiz ve yanıtsız sorular ekleyip hangi durumlarda yanıt vermemek gerektiğini ölçeceğim.",
      ),
    ],
    [
      t(
        "Testing Turkish text-to-SQL by its results",
        "Türkçe SQL üretimini sonuçlarıyla sınamak",
      ),
      t(
        "A query can run and still sum the wrong stores. I used three measures, six windows, two grouping rules and two store scopes to generate 72 questions.",
        "Çalışan bir sorgu yanlış mağazaların toplamını verebilir. Üç ölçü, altı dönem, iki kırılım ve iki mağaza kapsamından 72 soru ürettim.",
      ),
      t(
        "I grouped the same raw records in Python, outside the generated SQL. The check compares group names, first and last weeks, differences and sales totals. All 72 matched.",
        "Aynı ham kayıtları üretilen SQL’den bağımsız biçimde Python’da grupladım. Grup adları, ilk ve son hafta, farklar ve satış toplamları 72 örnekte de eşleşti.",
      ),
      t(
        "This catches aggregation regressions. Testing paraphrases and ambiguous requests needs an independent question set.",
        "Bu deney toplama hatalarını yakalıyor. Farklı ifadeler ve belirsiz sorular için bağımsız bir soru seti gerekiyor.",
      ),
    ],
    [
      t("Approval without rerunning SQL", "SQL’i tekrarlamadan onay almak"),
      t(
        "A graph interrupt can restart the interrupted node. I moved the decision into its own node after the join so a second SQL read is unnecessary.",
        "Grafik kesintisi duraklatılan düğümü baştan çalıştırabilir. İkinci SQL okumasını önlemek için kararı birleşim sonrasında ayrı bir düğüme aldım.",
      ),
      t(
        "A reviewer callback returns a Boolean and the graph resumes. I tested both responses and counted SQL events. Rejection produces no report.",
        "Onay işlevi mantıksal bir değer döndürüyor ve grafik devam ediyor. İki yanıtı da deneyip SQL olaylarını saydım. Ret halinde rapor üretilmedi.",
      ),
      t(
        "The memory store makes tests reproducible. A real review queue would require durable state and an audit record of reviewer identity.",
        "Bellek tabanlı kayıt deneyleri tekrarlanabilir kılıyor. Gerçek bir onay kuyruğu için kalıcı durum ve onaycı kimliğini içeren denetim kaydı gerekiyor.",
      ),
    ],
    [
      t("A 12-week retail backtest", "12 haftalık talep tahminini sınamak"),
      t(
        "I froze training at three dates and compared each forecast to demand observed over the next 12 weeks. The reference simply repeated last year’s week.",
        "Üç tarihte eğitimi durdurup tahmini izleyen 12 haftanın talebiyle karşılaştırdım. Referans, geçen yılın aynı haftasını tekrarladı.",
      ),
      t(
        "On the last window, seasonal MAE was 8.323 units. XGBoost reached 4.559 and LightGBM 4.572. I expose the latter’s additive contributions so a visitor can inspect a single prediction.",
        "Son dönemde mevsimsel MAE 8,323 adet oldu. XGBoost 4,559 ve LightGBM 4,572 elde etti. Tek tahmini incelemek için LightGBM’in toplamsal katkılarını gösterdim.",
      ),
      t(
        "The first two folds supplied a residual radius of 9.26 units. The final coverage of 88.92% fell short of 90%. A synthetic calendar makes this a modeling exercise, not a replenishment policy.",
        "İlk iki dönemden 9,26 adetlik hata yarıçapı elde ettim. Son kapsama %88,92 ile %90 hedefinin altında kaldı. Takvim sentetik olduğu için gerçek sipariş kararları öncesi yeniden doğrulama gerekiyor.",
      ),
    ],
  ];
  page(
    root + "blog/",
    t("Engineering notes", "Mühendislik notları"),
    summary,
    "<h1>" +
      t("Engineering notes", "Mühendislik notları") +
      "</h1>" +
      posts
        .map(
          ([title, ...paras], i) =>
            '<section id="' +
            list[i][0] +
            '"><small>' +
            list[i][1] +
            "</small><h2>" +
            title +
            "</h2>" +
            paras.map((x) => "<p>" + x + "</p>").join("") +
            link(
              path(list[i][0]),
              t("See the evidence", "Ölçümleri incele") + " →",
            ) +
            "</section>",
        )
        .join(""),
  );
  for (const [i, a] of list.entries()) {
    const [id, name, repo, tech, file, diagram] = a,
      build = builds[repo],
      code = gh + repo + "/blob/" + (build?.sha || "main") + "/";
    const arch = diagram
      .split("|")
      .map((component, j) => {
        const filePath =
          component === "ASP.NET Core"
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
          component +
          "</summary><p>" +
          (architecture[component] || text(a, 10)) +
          "</p>" +
          link(code + filePath, t("Source", "Kaynak") + " ↗") +
          "</details>"
        );
      })
      .join("");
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
        ? `<section id="lab" data-lab="${id}"><small>${t("Recorded experiments", "Kayıtlı deneyler")}</small><h2>${[t("Retrieval comparison", "Belge arama karşılaştırması"), t("SQL result checks", "SQL sonuç kontrolleri"), t("Execution timeline", "Çalışma akışı"), t("Demand forecast", "Talep tahmini")][i]}</h2>${panels[i]}<p>${scope[i]}</p><div id="controls"></div><div id="output" aria-live="polite"></div>${link("/evidence/" + (i === 3 ? "forecast" : id) + ".json", t("Raw results", "Ham sonuçlar") + " ↗")}</section>
<section><h2>${t("Engineering evidence", "Mühendislik kanıtları")}</h2><p>${[3, 6, 4, 2][i]} ${t("local tests passed", "yerel test geçti")} · ${link(build.url, "GitHub Actions · " + build.result + " · " + build.date.slice(0, 10), "ci")} · ${link(gh + repo + "/commit/" + build.sha, build.sha.slice(0, 7))}</p><p>${t("Local CPU run with no paid model calls. Hardware, hosting and maintenance costs are excluded.", "Yerel CPU deneyinde ücretli model çağrısı yok. Donanım, barındırma ve bakım giderleri hariç.")}</p><h3>${t("Lessons & next steps", "Çıkarımlar ve sonraki adımlar")}</h3><p>${text(a, 12)}</p>${link(root + "blog/#" + id, posts[i][0] + " →")}</section>`
        : "";
    page(
      path(id),
      name,
      text(a, 6),
      `<div class="case"><small>${tech.split(",").join(" · ")}</small><h1>${name}</h1><p>${text(a, 6)}</p><div class="actions">${link(demo(a), t("Try demo", "Demoyu dene"), "primary")}${link("#architecture", t("Architecture", "Mimari"))}${link(gh + repo, "GitHub ↗")}${i < 2 ? link("https://raw.githubusercontent.com/navycoder70/" + repo + "/main/docs/demo.mp4", "Video ↗") : ""}</div></div>
<section><h2>${t("Problem & approach", "Problem ve yaklaşım")}</h2>${i < 4 ? "<p>" + text(a, 8) + "</p>" : ""}<p>${text(a, 10)}</p></section>
<section id="architecture"><h2>${t("Architecture explorer", "Mimari gezgini")}</h2><p class="flow">${diagram.replaceAll("|", " → ")}</p>${arch}</section>${dialog}${extra}`,
    );
  }
}
fs.writeFileSync(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
    "</urlset>",
);
