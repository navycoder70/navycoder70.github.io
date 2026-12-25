const selected = [
  [
    "intelligent-sql-assistant",
    "Mercek",
    "Angular · .NET · SQL · ECharts",
    "Ask a retail question in Turkish, inspect the SQL behind the chart and export the results to Excel. I used 780 synthetic observations to test the reporting workflow.",
    "Türkçe perakende sorularını SQL sorgularına, grafiklere ve Excel raporlarına dönüştürdüm. Raporlama akışını 780 sentetik gözlemle sınadım.",
    "mercek.png",
    "https://raw.githubusercontent.com/navycoder70/intelligent-sql-assistant/main/docs/demo.mp4",
    "Video",
  ],
  [
    "enterprise-rag-assistant",
    "Atlas",
    "Angular · .NET · FastAPI · Qdrant",
    "I built a document assistant that shows the passage behind each answer. On 12 synthetic questions, the expected source appeared in the first three results 10 times.",
    "Atlas her yanıtın dayandığı bölümü gösteriyor. 12 sentetik sorunun 10’unda beklenen kaynak ilk üç sonuç arasına girdi.",
    "atlas.png",
    "https://raw.githubusercontent.com/navycoder70/enterprise-rag-assistant/main/docs/demo.mp4",
    "Video",
  ],
  [
    "multi-agent-business-intelligence",
    "Pusula",
    "Python · LangGraph · FastAPI · SQLite",
    "Compare two quarters of sales, identify the category losing volume and approve a forecast report. I used LangGraph to validate the totals before release.",
    "İki çeyreğin satışlarını karşılaştır, düşüşteki kategoriyi bul ve tahmin raporunu onayla. Toplamları rapor öncesinde LangGraph ile doğruladım.",
    "pusula.png",
    null,
    null,
  ],
  [
    "learning-ai",
    "Learning AI",
    "JavaScript · Python · MCP",
    "A free Turkish learning platform with 40 lessons. Change a dataset, compare regression models, or run Python in the browser.",
    "40 derslik ücretsiz Türkçe eğitim platformu. Veri setini değiştir, regresyon modellerini karşılaştır veya tarayıcıda Python çalıştır.",
    "learning.png",
    "https://navycoder70.github.io/learning-ai/",
    "Live ↗",
    "Site ↗",
  ],
];
const base = "https://github.com/navycoder70/";
const lang = document.getElementById("language");
const labels = Array.from(document.querySelectorAll("[data-tr]"), (el) => [
  el,
  el.textContent,
]);
const local = new URLSearchParams(location.search).get("lang");
let tr = local === "tr" || (!local && navigator.language.startsWith("tr"));
function render() {
  document.documentElement.lang = tr ? "tr" : "en";
  for (const [element, en] of labels)
    element.textContent = tr ? element.dataset.tr : en;
  document.getElementById("try").href = "#work";
  const trio = [
    [
      "orderflow",
      "Orderflow",
      "C# · ASP.NET Core · REST",
      "Retry a retail order without deducting inventory twice. Inspect conflicts and see how I tested concurrent reservations.",
      "Bir siparişi stoktan iki kez düşmeden tekrar gönder. Çakışmaları ve eşzamanlı rezervasyon testlerini incele.",
    ],
    [
      "signal",
      "Signal",
      "Python · SQLite · ETL",
      "Clean a CSV batch, quarantine bad records and flag unusual sales with a robust statistical rule.",
      "CSV dosyasındaki hatalı kayıtları ayır. Olağan dışı satışları medyan tabanlı bir kuralla incele.",
    ],
    [
      "arcade",
      "Dev Arcade",
      "JavaScript · SQL · ML",
      "Play nine puzzles about load balancing, SQL filters and the cost of AI decisions.",
      "Yük dengeleme, SQL filtreleri ve yapay zekâ kararları üzerine dokuz bulmacayı çöz.",
    ],
  ];
  document.getElementById("trio").innerHTML = trio
    .map(
      ([slug, title, stack, en, tu], i) =>
        '<div><img src="' +
        slug +
        '.png" alt=""><div class="body"><small>' +
        stack +
        "</small><h3>" +
        title +
        "</h3><p>" +
        (tr ? tu : en) +
        '</p><div class="links"><a class="cta" href="' +
        slug +
        "/?lang=" +
        (tr ? "tr" : "en") +
        '">' +
        (i === 2 ? (tr ? "Oyna" : "Play") : tr ? "Demoyu dene" : "Try demo") +
        ' →</a><a href="' +
        base +
        ["orderflow-dotnet", "signal-data-pipeline", "developer-arcade"][i] +
        '">GitHub ↗</a></div></div></div>',
    )
    .join("");
  const labs = [
    [
      "Rota",
      "Fleet replay",
      "Araç takibi",
      "Replay deliveries on a route diagram and query vehicle status with MCP.",
      "Seferi oynat, rotayı incele ve MCP ile araç durumunu sorgula.",
    ],
    [
      "Raf",
      "Inventory count",
      "Malzeme sayımı",
      "Reconcile physical counts with stock, inspect differences and export CSV.",
      "Fiziksel sayımı stokla karşılaştır, eksikleri bul ve CSV indir.",
    ],
    [
      "Token",
      "API costs",
      "API maliyetleri",
      "Compare three models as request volume and cache usage change.",
      "İstek sayısı ve önbellek oranına göre üç modelin maliyetini hesapla.",
    ],
    [
      "Orbit",
      "Machine learning game",
      "Makine öğrenmesi oyunu",
      "Train a star classifier and inspect how its nearest neighbors vote.",
      "Yıldızları sınıflandıran bir modeli eğit, en yakın komşuların oylarını gör.",
    ],
  ];
  document.getElementById("labs").innerHTML = labs
    .map(
      ([name, en, tu, desc, td]) =>
        '<a href="lab/?app=' +
        name.toLowerCase() +
        "&lang=" +
        (tr ? "tr" : "en") +
        '"><img loading="lazy" src="' +
        name.toLowerCase() +
        '.png" alt=""><div><small>' +
        name +
        "</small><h3>" +
        (tr ? tu : en) +
        " ↗</h3><p>" +
        (tr ? td : desc) +
        "</p></div></a>",
    )
    .join("");
  lang.textContent = tr ? "EN" : "TR";
  lang.setAttribute("aria-label", tr ? "English" : "Türkçe");
  document.getElementById("resume").href = tr
    ? "Mehmet-Ozlu-TR.pdf"
    : "Mehmet-Ozlu-EN.pdf";
  document.getElementById("selected").innerHTML = selected
    .map(
      ([repo, name, stack, en, turkish, img, link, label, other]) =>
        "<article><div><small>" +
        stack +
        "</small><h3>" +
        name +
        "</h3><p>" +
        (tr ? turkish : en) +
        '</p><div class="links">' +
        (repo === "learning-ai"
          ? ""
          : '<a class="cta" href="demo.html?project=' +
            name.toLowerCase() +
            "&lang=" +
            (tr ? "tr" : "en") +
            '">' +
            (tr ? "Demoyu dene" : "Try demo") +
            " →</a>") +
        '<a href="' +
        base +
        repo +
        '">GitHub ↗</a>' +
        (link
          ? '<a href="' + link + '">' + (tr && other ? other : label) + "</a>"
          : "") +
        '</div></div><img loading="lazy" alt="' +
        name +
        '" src="' +
        img +
        '"></article>',
    )
    .join("");
}
lang.onclick = () => {
  tr = !tr;
  history.replaceState(null, "", "?lang=" + (tr ? "tr" : "en") + location.hash);
  render();
};
render();
async function publicProjects() {
  const response = await fetch(
    "https://api.github.com/users/navycoder70/repos?type=owner&sort=created&per_page=100",
  );
  if (!response.ok) return;
  for (const repo of await response.json()) {
    if (
      repo.fork ||
      repo.archived ||
      repo.private ||
      repo.name === "navycoder70.github.io" ||
      repo.name === "navycoder70" ||
      repo.name === "field-ai-lab" ||
      ["orderflow-dotnet", "signal-data-pipeline", "developer-arcade"].includes(
        repo.name,
      ) ||
      selected.some((row) => row[0] === repo.name)
    )
      continue;
    if (
      repo.created_at.slice(0, 10) < "2026-12-25" &&
      !repo.topics?.includes("portfolio-project")
    )
      continue;
    if (!repo.size) {
      const commits = await fetch(
        "https://api.github.com/repos/navycoder70/" +
          encodeURIComponent(repo.name) +
          "/commits?per_page=1",
      );
      if (!commits.ok) continue;
    }
    const link = document.createElement("a");
    link.href = base + encodeURIComponent(repo.name);
    link.textContent =
      repo.name + " ↗" + (repo.description ? " · " + repo.description : "");
    document.getElementById("more").append(link);
  }
}
publicProjects().catch(() => {});
