module.exports = function ({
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
}) {
  const live = "https://denge-mehmet-ozlu.candyladybird1024.chatgpt.site",
    repo = gh + "denge-allocation",
    casePath = root + "blog/denge/";
  const label = (i) =>
    [
      t("Live service", "Canlı servis"),
      t("Interactive demo", "Etkileşimli demo"),
      t("Benchmark", "Ölçüm"),
      t("Prototype", "Prototip"),
      t("Research", "Araştırma"),
    ][i];
  const runs = ev("denge"),
    sum = (k) => runs.reduce((s, r) => s + r[k], 0),
    gain = pct(Math.round((1 - sum(2) / sum(1)) * 10000) / 100);
  const recover = ev("recovery");
  const rate = (n, expected) => {
    const scope = recover.filter((r) => r.timeouts === n);
    return (
      scope.filter((r) => r.report_matches === expected).length +
      "/" +
      scope.length
    );
  };
  const recovery = table(
    [t("Fault injection", "Yapay hata"), t("Outcome", "Sonuç")],
    [
      [
        t("One SQL timeout", "Tek SQL zaman aşımı"),
        rate(1, true) + t(" recovered", " kurtarıldı"),
      ],
      [
        t("Two successive timeouts", "Ardışık iki zaman aşımı"),
        rate(2, false) + t(" stopped", " işlem durdu"),
      ],
      [
        t("Process restart", "Süreç yeniden başlatma"),
        t("Not tested", "Sınanmadı"),
      ],
    ],
  );
  const graph =
    '<svg viewBox="0 0 520 142" width="100%" role="img" aria-label="' +
    t("Unmet demand over 52 weeks", "52 hafta boyunca karşılanamayan talep") +
    '">' +
    runs
      .map(([w, a, b], i) =>
        [a, b]
          .map(
            (v, j) =>
              '<rect x="' +
              (10 * i + 4 * j) +
              '" y="' +
              (140 - v / 300) +
              '" width="4" height="' +
              v / 300 +
              '" fill="' +
              (j ? "#65e5ad" : "#899eb9") +
              '"><title>' +
              w +
              " · " +
              fmt(v) +
              "</title></rect>",
          )
          .join(""),
      )
      .join("") +
    "</svg>";
  const highlight =
    '<section class="launch" id="denge"><div><small>' +
    label(0) +
    " · LightGBM / D1</small><h2>Denge</h2><p>" +
    t(
      "Plan shipments to 500 stores. Change the week, the available units or the minimum display quantity and inspect the result from the live API.",
      "500 mağazanın sevkiyatını planla. Haftayı, depo stokunu veya asgari teşhir miktarını değiştirip sunucunun hesapladığı planı incele.",
    ) +
    '</p><div class="actions">' +
    link(live, t("Open Denge", "Denge’yi aç"), "primary") +
    link(casePath, t("Case study", "Vaka analizi")) +
    link(repo, "GitHub") +
    link(
      "https://raw.githubusercontent.com/navycoder70/denge-allocation/main/docs/demo.mp4",
      t("64 s demo", "64 sn tanıtım"),
    ) +
    "</div></div><div><strong>" +
    gain +
    "</strong><p>" +
    t(
      "less unmet demand · 52 synthetic weeks",
      "daha az karşılanamayan talep · 52 sentetik hafta",
    ) +
    "</p>" +
    graph +
    "<p>" +
    t(
      "Grey · equal allocation / Green · Denge",
      "Gri · eşit dağıtım / Yeşil · Denge",
    ) +
    "</p></div></section>";
  const tags =
    "Python,LightGBM,Machine Learning,Cloudflare,D1,Optimization,Retail,Forecasting,Allocation,Optimizasyon,Perakende,Tahmin,Dağıtım";
  const feature = highlight
    .replace(
      'class="launch"',
      'class="launch" data-project="Denge" data-tags="' + tags + '"',
    )
    .replace("<h2>Denge</h2>", "<h2>" + link(casePath, "Denge v2") + "</h2>");
  const matcher =
    '<section id="matcher"><small>' +
    t("For hiring teams", "İşe alım ekipleri için") +
    "</small><h2>" +
    t("Match a job description", "İlanı projelerle eşleştir") +
    "</h2><p>" +
    t(
      "Local matching uses rules and a limited MiniLM vocabulary. Confirm suggestions manually. Counts exclude suggestions and negated skills.",
      "İlanı yapıştır. Tarayıcı kurallar ve sınırlı bir MiniLM sözlüğü kullanır. Öneriler ve gerekli olmayan beceriler sayıma girmez.",
    ) +
    '</p><textarea id="job" maxlength="16000" aria-label="' +
    t("Job description", "İş ilanı") +
    '" placeholder="Python, RAG, SQL, MLflow, Kubernetes…" rows="4"></textarea><div class="actions"><button id="match" class="primary">' +
    t("Find evidence", "Kanıtları göster") +
    '</button><button id="example">' +
    t("Try example", "Örnek ilan") +
    '</button><button id="erase">' +
    t("Clear", "Temizle") +
    '</button></div><div id="evidence" aria-live="polite"></div></section>';
  const architecture =
    "<section><h2>" +
    t("Live system architecture", "Canlı sistem mimarisi") +
    '</h2><p class="flow">CSV · HTTP POST /api/plan · Worker · LightGBM · D1</p>' +
    [
      [
        "POST /api/plan",
        t(
          "The UI sends numeric overrides. The Worker validates store IDs, capacity and stock before allocation.",
          "Arayüz sayısal stok değişikliklerini gönderir. Worker, dağıtımdan önce mağaza numarasını, kapasiteyi ve stoku doğrular.",
        ),
        "src/worker.js",
      ],
      [
        "LightGBM",
        t(
          "The server walks 28 exported trees per SKU. The release check compares Python and JavaScript on 32 predictions.",
          "Sunucu SKU başına 28 ağacı değerlendirir. Sürüm kontrolünde Python ve JavaScript çıktıları 32 tahminde karşılaştırılır.",
        ),
        "assemble.mjs",
      ],
      [
        "D1",
        t(
          "The database stores aggregate timings and totals. Raw store rows are not retained.",
          "Veritabanında süreler ve toplamlar tutulur. Mağaza satırları saklanmaz.",
        ),
        "schema.ts",
      ],
    ]
      .map(
        ([n, d, f]) =>
          "<details><summary>" +
          n +
          "</summary><p>" +
          d +
          "</p>" +
          link(repo + "/blob/main/" + f, f) +
          "</details>",
      )
      .join("") +
    "</section>";
  const journey =
    "<section><h2>" +
    t("Engineering journey", "Mühendislik yolculuğu") +
    "</h2><p>2019–2020 · Ionic / Firebase</p><p>2021– · .NET / SQL Server / Angular</p><p>25.12.2026 · " +
    link(
      gh + "enterprise-rag-assistant/commit/725158a",
      t("First recorded Atlas commit", "Atlas deposunun ilk kaydı"),
    ) +
    "</p><p>26.12.2026 · " +
    link(
      gh + "retail-ai-engineering/commit/c9f1015",
      t("Retail experiments", "Perakende deneyleri"),
    ) +
    "</p><p>" +
    t(
      "These dates record public repository activity. Retail systems experience informed the later retrieval, evaluation and deployment work.",
      "Bu tarihler depolardaki ilk kayıtları gösterir. Perakende sistemlerindeki deneyimi önce belge arama ve sonuç denetimine, ardından canlı serviste stok planlamaya taşıdım.",
    ) +
    "</p></section>";
  const answers =
    "<section><h2>" +
    t("Atlas · answer checks", "Atlas · yanıt kontrolü") +
    "</h2><p>" +
    t(
      "The first returned text must include the required fact. Each fact is unique to a single passage. This is a strict extractive proxy, not an LLM evaluation.",
      "İlk metin, hedef bilgiyi birebir içermeli. Her bilgi yalnızca tek bir kaynakta var. Bu kontrol alıntı doğruluğunu ölçer. Serbest LLM yanıtları sınanmadı.",
    ) +
    "</p>" +
    table(
      [
        t("Method", "Yöntem"),
        t("Correct", "Doğru"),
        t("Wrong", "Yanlış"),
        t("Abstentions", "Boş"),
      ],
      Object.entries(ev("answers")).map(([k, v]) => [
        k,
        v.correct,
        v.wrong,
        v.abstain,
      ]),
    ) +
    link("/evidence/answers.json", t("Inspect errors", "Hataları incele")) +
    "</section>";
  const experiments =
    "<section><h2>Damga · SmolLM2-135M / LoRA</h2><p>" +
    t(
      "Three-label Turkish classification. Compare within each row only. Prompt, loss and test templates changed. Neither trial evaluates SQL generation.",
      "Üç etiketli Türkçe sınıflandırma. İstem, kayıp ve test kalıpları değişti. Yalnızca aynı satırdaki sonuçları karşılaştır. SQL üretimi ölçülmedi.",
    ) +
    "</p>" +
    table(
      [t("Run", "Deney"), t("Base", "Temel"), "LoRA", t("Epoch", "Tur")],
      ["lora", "lora_v2"].map((id, i) => {
        const r = ev(id);
        return [
          link(
            gh + "retail-ai-engineering/blob/main/" + id + ".json",
            "#" + (i + 1),
          ),
          r.base.correct + "/" + r.base.total,
          r.adapted.correct + "/" + r.adapted.total,
          r.selected_epoch || r.epochs.length,
        ];
      }),
    ) +
    link(
      "/retail-ai-engineering/#damga",
      t("Inspect training loss", "Eğitim kaybını incele"),
    ) +
    "</section>";
  const history =
    "<details><summary>" +
    t("Build history · saved snapshot", "Derleme geçmişi · kayıtlı sonuçlar") +
    "</summary><p>" +
    t(
      "Most recent runs in this snapshot. Deployment and test jobs are shown separately.",
      "Kayıt anındaki son çalıştırmalar. Yayın ve test işleri ayrı gösterilir.",
    ) +
    "</p>" +
    table(
      [
        t("Project", "Proje"),
        t("Job", "Görev"),
        t("Date", "Tarih"),
        t("Result", "Sonuç"),
      ],
      ev("history").map((r) => [
        r.repo,
        link(r.url, r.name),
        r.date,
        t(
          r.result,
          { success: "Başarılı", failure: "Başarısız", cancelled: "İptal" }[
            r.result
          ] || r.result,
        ),
      ]),
    ) +
    "</details>";
  const arena =
    '<section id="arena"><h2>' +
    t("Benchmark arena", "Deney karşılaştırmaları") +
    "</h2><p>" +
    t(
      "Recorded CPU results. Different tasks have different metrics. No measured memory or cloud costs.",
      "Kayıtlı CPU sonuçları. Göreve göre farklı ölçüler kullanılır. Bellek ve bulut maliyeti ölçülmedi.",
    ) +
    "</p><details open><summary>Atlas · Recall@3</summary>" +
    table(
      [t("Method", "Yöntem"), "Recall@3", "p95 ms"],
      Object.entries(atlas.report).map(([n, r]) => [
        n,
        pct(r.hits),
        fmt(r.p95),
      ]),
    ) +
    "</details><details open><summary>LightGBM / XGBoost · MAE</summary>" +
    ml.folds
      .map(
        (r) =>
          "<p>" +
          t("Week ", "Hafta ") +
          r.origin +
          "</p>" +
          ["Seasonal", "LightGBM", "XGBoost"]
            .map(
              (m) =>
                '<div class="mbar"><span>' +
                m +
                '</span><meter min="0" max="10" value="' +
                r[m].mae +
                '"></meter>' +
                fmt(r[m].mae) +
                "</div>",
            )
            .join(""),
      )
      .join("") +
    "</details><h3>Pusula</h3>" +
    recovery +
    "</section>";
  const monitor =
    '<section id="gozcu"><small>OpenTelemetry · SQLite · Prometheus</small><h2>Gözcü</h2><p>' +
    t("Inspect live Denge latency and compare four Atlas retrieval methods on 100 synthetic queries. Explore token costs with sample prices or import your own request log.","Denge’nin canlı işlem sürelerini incele. Atlas’ın dört arama yöntemini 100 sentetik soruda karşılaştır. Örnek fiyatlarla token maliyetini hesapla veya kendi kayıtlarını yükle.") +
    '</p><div class="actions">' +
    link("/retail-ai-engineering/gozcu/?lang="+root.slice(1,3),t("Open monitoring dashboard","İzleme panelini aç")+" ↗","primary") +
    link(gh+"retail-ai-engineering#gozcu","GitHub ↗") +
    '</div></section><section id="monitor"><h2>Denge · ' +
    label(0) +
    "</h2><p>denge-lgb-1.0 · " +
    link(live + "/api/health", t("Health", "Servis durumu")) +
    " · " +
    link(live + "/api/metrics", t("Traces", "İşlem kayıtları")) +
    " · " +
    link(repo + "/actions", t("CI history", "Test geçmişi")) +
    '</p><button id="measure" data-source="' +
    live +
    '/api/metrics">' +
    t("Fetch live percentiles", "Canlı süreleri getir") +
    '</button><p role="status" id="measurement"></p></section>';
  const unmeasured =
    "<details><summary>" +
    t(
      "Projects without comparable measurements",
      "Karşılaştırılabilir ölçümü olmayan projeler",
    ) +
    "</summary>" +
    table(
      [t("Project", "Proje"), t("Technologies", "Teknolojiler")],
      list
        .slice(4)
        .map((a) => [link(path(a[0]), a[1]), a[3].split(",").join(" · ")]),
    ) +
    "</details>";
  const title = t(
    "Allocating eight variants across 500 stores",
    "500 mağazada 8 ürün çeşidini nasıl dağıttım?",
  );
  page(
    casePath,
    title,
    title,
    highlight +
      '<div id="study">' +
      require("./study.cjs")(t, table, fmt, ev, link, live, gh) +
      "</div>" +
      "<h1>" +
      title +
      "</h1><p>" +
      t(
        "The original one-week, single-item CP-SAT experiment was vulnerable to a lucky test window. I built a separate frozen-model test of 52 weeks, eight size and colour variants and 500 stores. Each week is independent.",
        "Tek haftalık, tek ürünlü CP-SAT deneyi dönem seçimine duyarlıydı. İkinci deneyde 500 mağazaya sekiz beden ve renk çeşidi dağıttım. Sabit modeli 52 bağımsız haftada sınadım.",
      ) +
      "</p><h2>" +
      t("Fair comparison", "Eşit koşullar") +
      "</h2><p>" +
      t(
        "Train on 104 synthetic weeks. Reserve minimum display stock, then move surplus within cities and allocate the remaining pool by forecast gap. Compare against round-robin with the same number shipped from the warehouse every week.",
        "104 sentetik hafta üzerinde eğitim yaptım. Teşhir alt sınırını ayırdım. Şehir içi stok fazlasını taşıyıp kalan havuzu tahmini açığa göre dağıttım. Karşılaştırmada her hafta eşit dağıtım ve Denge depodan aynı miktarı sevk etti.",
      ) +
      "</p><pre>1 − " +
      fmt(sum(2)) +
      " / " +
      fmt(sum(1)) +
      " ≈ " +
      gain +
      "</pre><p>" +
      t(
        "The improvement combines transfer and forecasting. It cannot establish real savings or the standalone effect of the model. Freight, warehouse availability per variant and carryover are excluded.",
        "Sonuç, transfer ve tahminin ortak etkisidir. Modelin tek başına katkısını veya gerçek tasarrufu göstermez. Nakliye, depodaki ürün bazlı arz sınırı ve stok devri kapsam dışıdır.",
      ) +
      "</p>" +
      link(live + "/api/benchmark", t("Weekly results", "Haftalık sonuçlar")) +
      architecture,
  );
  return {
    highlight,
    feature,
    tags,
    gain,
    matcher,
    architecture,
    journey,
    arena: arena + answers + experiments + history,
    answers,
    monitor,
    unmeasured,
    label,
    recovery,
    casePath,
    live,
  };
};
