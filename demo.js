const $ = (id) => document.querySelector(id),
  params = new URLSearchParams(location.search),
  tr = (params.get("lang") || navigator.language).startsWith("tr"),
  t = (a, b) => (tr ? b : a),
  lang = t("en", "tr");
const apps = {
  mercek: [
    "Mercek",
    "intelligent-sql-assistant",
    t("Explore weekly retail sales", "Haftalık satışları incele"),
    t(
      "Change the filters and inspect the matching SQL.",
      "Filtreleri değiştir, grafiğin arkasındaki SQL sorgusunu incele.",
    ),
  ],
  atlas: [
    "Atlas",
    "enterprise-rag-assistant",
    t("Find the source", "Yanıtın kaynağını bul"),
    t(
      "Try a policy question, then check the supporting passage.",
      "Bir prosedür sorusu sor, ardından kaynak metni kontrol et.",
    ),
  ],
  pusula: [
    "Pusula",
    "multi-agent-business-intelligence",
    t("Review quarterly performance", "Çeyrek sonuçlarını değerlendir"),
    t(
      "Spot a decline, check the forecast and approve a report.",
      "Düşüşü bul, tahmini kontrol et ve raporu onayla.",
    ),
  ],
};
const key = Object.keys(apps).includes(params.get("project"))
  ? params.get("project")
  : "mercek";
const [name, repo, title, lead] = apps[key];
const url = (k, l = lang) => "demo.html?project=" + k + "&lang=" + l;
document.documentElement.lang = lang;
document.title = name + " · Mehmet Özlü";
$("#home").href = "./?lang=" + lang;
$("#home").setAttribute("aria-label", t("Portfolio", "Portföy"));
$("#lang").href = url(key, t("tr", "en"));
$("#lang").textContent = t("TR", "EN");
$("nav").innerHTML =
  Object.keys(apps)
    .map(
      (k) =>
        '<a class="' +
        (k === key ? "active" : "") +
        '" href="' +
        url(k) +
        '">' +
        apps[k][0] +
        "</a>",
    )
    .join("") + '<a href="/learning-ai/">Learning AI ↗</a>';
$("#heading").innerHTML =
  "<div><small>" +
  name +
  " / " +
  t("Interactive demo", "Etkileşimli demo") +
  "</small><h1>" +
  title +
  "</h1><p>" +
  lead +
  '</p></div><span class="tag">' +
  t("Sample data", "Örnek veri") +
  "</span>";
function frame(content, side, note) {
  $("#stage").innerHTML =
    "<article>" + content + "</article><aside>" + side + "</aside>";
  $("footer").innerHTML =
    "<p>" +
    note +
    '</p><a href="https://github.com/navycoder70/' +
    repo +
    '">' +
    t("Source code", "Kaynak kod") +
    ' ↗</a><a href="./?lang=' +
    lang +
    '#work">← ' +
    t("Portfolio", "Portföy") +
    "</a>";
}
function save(file, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", data], { type: "text/plain;charset=utf-8" }),
  );
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function chart(values, labels) {
  return (
    '<div class="chart">' +
    values
      .map(
        (n, i) =>
          '<div class="bar ' +
          (i < values.length / 2 ? "alt" : "") +
          '" style="height:' +
          (n / Math.max(...values)) * 83 +
          '%"><b>' +
          n +
          "</b></div>",
      )
      .join("") +
    '</div><div class="axis">' +
    labels.map((x) => "<div>" + x + "</div>").join("") +
    "</div>"
  );
}
function select(id, label, list) {
  return (
    "<label>" +
    label +
    '<select id="' +
    id +
    '">' +
    list.map((x) => "<option>" + x + "</option>").join("") +
    "</select></label>"
  );
}
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
if (key === "mercek") {
  const cities = ["Ankara", "İzmir", "Bursa", "Sofya", "Varna"],
    cats = ["Denim", "Outdoor", "Basic"];
  frame(
    '<div class="controls">' +
      select("city", t("Store", "Mağaza"), cities) +
      select("cat", t("Category", "Kategori"), cats) +
      select("weeks", t("Weeks", "Hafta"), [8, 4, 12]) +
      '</div><hr><div id="out" aria-live="polite"></div>',
    "<small>SQL · SELECT</small><h2>" +
      t("Behind the chart", "Grafiğin arkasında") +
      '</h2><pre></pre><p id="vars"></p><button>' +
      t("Download CSV", "CSV indir") +
      " ↓</button>",
    t(
      "This browser preview calculates sales using the original 780-row sample formula. The repository includes the natural language interface and SQL engine.",
      "Tarayıcı önizlemesi, 780 satırlık örnek veri setinin formülüyle satışları hesaplar. Doğal dil arayüzü ve SQL motoru GitHub projesinde.",
    ),
  );
  function render() {
    const s = $("#city"),
      c = $("#cat"),
      w = Number($("#weeks").value),
      weeks = Array.from({ length: w }, (_, i) => 53 - w + i);
    const values = weeks.map(
      (i) =>
        80 +
        (((s.selectedIndex + 1) * 7 + i * 3 + c.selectedIndex * 11) % 47) +
        Math.floor(i / 3),
    );
    const diff = sum(values.slice(w / 2)) - sum(values.slice(0, w / 2));
    $("#out").innerHTML =
      "<p>" +
      t("Units sold", "Satılan adet") +
      " · " +
      s.value +
      " / " +
      c.value +
      '</p><div class="number">' +
      sum(values) +
      "</div><p>" +
      t("Second half vs first half", "İkinci yarının ilk yarıya göre farkı") +
      " <b>" +
      (diff > 0 ? "+" : "") +
      diff +
      "</b></p>" +
      chart(
        values,
        weeks.map((i) => t("W", "H") + i),
      );
    $("pre").textContent =
      "SELECT f.week_no, SUM(f.sales)\nFROM weekly f\nJOIN stores s ON s.id = f.store_id\nWHERE s.store = ?\n  AND f.category = ?\n  AND f.week_no BETWEEN ? AND 52\nGROUP BY f.week_no\nORDER BY f.week_no;";
    $("#vars").textContent = [s.value, c.value, weeks[0]].join("  ·  ");
    $("aside button").onclick = () =>
      save(
        "Mercek.csv",
        "store,category,week,sales\n" +
          weeks
            .map((i, j) => [s.value, c.value, i, values[j]].join(","))
            .join("\n"),
      );
  }
  $("#stage").onchange = render;
  render();
}
if (key === "atlas") {
  const docs = tr
    ? [
        "Kargo|Standart kargo teslimat süresi 3 iş günüdür.",
        "İade|İade kodu 48 saat geçerlidir.",
        "Envanter|Mağaza stok sayımı her pazartesi yapılır.",
        "Erişim|Şifre yenileme bağlantısı 15 dakika geçerlidir.",
        "Depo|Depo giriş kapısı 08.00 itibarıyla açılır.",
        "Ödeme|Fatura ödeme vadesi 30 gündür.",
        "Eğitim|Eğitim kaydı cuma günü kapanır.",
        "Transfer|Ürün transferi için bölge yöneticisi onayı gerekir.",
      ]
    : [
        "Delivery|Standard shipping takes 3 business days.",
        "Returns|Return codes are valid for 48 hours.",
        "Inventory|Store stock is counted every Monday.",
        "Access|Password reset links expire after 15 minutes.",
        "Warehouse|The warehouse opens at 08.00.",
        "Payments|Invoices are due in 30 days.",
        "Training|Training registration closes on Friday.",
        "Transfers|Product transfers require regional manager approval.",
      ];
  const prompts = tr
    ? [
        "İade kodu kaç saat geçerli?",
        "Stok sayımı ne zaman?",
        "Yemek ücreti ne kadar?",
      ]
    : [
        "When does a return code expire?",
        "When is stock counted?",
        "What is the lunch allowance?",
      ];
  frame(
    "<h2>" +
      t("Ask the handbook", "El kitabına sor") +
      '</h2><form><input aria-label="' +
      t("Question", "Soru") +
      '" maxlength="140" required><button>' +
      t("Search", "Ara") +
      ' →</button></form><div class="controls">' +
      prompts.map((q) => '<button class="chip">' + q + "</button>").join("") +
      '</div><hr><div aria-live="polite" id="out"></div>',
    "<small>" +
      t("Handbook · 8 passages", "El kitabı · 8 bölüm") +
      "</small><hr>" +
      docs
        .map(
          (d, i) =>
            "<details><summary>0" +
            (i + 1) +
            " · " +
            d.split("|")[0] +
            "</summary><p>" +
            d.split("|")[1] +
            "</p></details>",
        )
        .join(""),
    t(
      "Local keyword matching returns a passage verbatim. Try the lunch question to see a missing source. The full retrieval pipeline is on GitHub.",
      "Yerel anahtar sözcük araması kaynak metni aynen gösterir. Kaynaksız bir soru için yemek ücretini dene. Tam belge arama uygulaması GitHub’da.",
    ),
  );
  const words = (s) =>
    s
      .toLocaleLowerCase(lang)
      .match(/\p{L}{4,}/gu)
      ?.map((x) => x.slice(0, 4)) || [];
  function search(q) {
    $("input").value = q;
    const tokens = [
      ...new Set(
        words(q).filter(
          (x) =>
            ![
              "when",
              "does",
              "what",
              "how",
              "long",
              "zama",
              "kada",
              "geçe",
              "günü",
              "saat",
              "ever",
              "from",
              "with",
              "days",
              "vali",
            ].includes(x),
        ),
      ),
    ];
    const scores = docs.map(
      (d) => tokens.filter((x) => words(d).includes(x)).length,
    );
    const i = scores.indexOf(Math.max(...scores)),
      [topic, text] = docs[i].split("|");
    const ok =
      scores[i] > 0 && scores.filter((x) => x === scores[i]).length === 1;
    document
      .querySelectorAll("details")
      .forEach((el, j) => (el.open = ok && i === j));
    $("#out").innerHTML = ok
      ? "<small>" +
        t("Source", "Kaynak") +
        " 0" +
        (i + 1) +
        " · " +
        topic +
        "</small><blockquote>“" +
        text +
        "”</blockquote>"
      : "<h2>" +
        t("No clear source", "Net bir kaynak bulunamadı") +
        "</h2><p>" +
        t(
          "Try a more specific topic from the handbook.",
          "El kitabındaki başlıklardan biriyle tekrar dene.",
        ) +
        "</p>";
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    search($("input").value);
  };
  document
    .querySelectorAll(".chip")
    .forEach((b) => (b.onclick = () => search(b.textContent)));
  search(prompts[0]);
}
if (key === "pusula") {
  frame(
    '<div class="row"><h2>' +
      t("Monthly units", "Aylık satış adedi") +
      "</h2>" +
      select("city", t("Store", "Mağaza"), Object.keys(scenarios)) +
      '</div><div id="out"></div>',
    "",
    t(
      "Precomputed LangGraph runs on fictional data. July uses the last three months’ average per category, rounded to whole units. Approval and export happen in this tab.",
      "Örnek verilerle önceden çalıştırılan LangGraph sonuçları. Temmuz tahmini her kategori için son üç ayın yuvarlanmış ortalamasıdır. Onay ve indirme bu sekmede gerçekleşir.",
    ),
  );
  function review() {
    const city = $("#city").value,
      s = scenarios[city],
      keys = Object.keys(s.series);
    const headers = tr
      ? ["Kategori", "1. Ç", "2. Ç", "Fark", "Temmuz*"]
      : ["Category", "Q1", "Q2", "Change", "July*"];
    const rows = keys.map((k) => [
      k,
      sum(s.series[k].slice(0, 3)),
      sum(s.series[k].slice(3)),
      s.changes[k],
      s.forecasts[k],
    ]);
    const decline = keys
      .filter((k) => s.changes[k] < 0)
      .map((k) => k + " (" + s.changes[k] + ")")
      .join(", ");
    const forecast = sum(Object.values(s.forecasts));
    $("#out").innerHTML =
      chart(
        s.bars,
        tr
          ? ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
          : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      ) +
      "<hr><table><thead><tr>" +
      headers.map((h) => "<th>" + h + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (r) =>
            "<tr>" +
            r
              .map(
                (x) =>
                  '<td class="' + (x < 0 ? "down" : "") + '">' + x + "</td>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table><p>* " +
      t("Forecast", "Tahmin") +
      "</p>";
    const label = t("July forecast", "Temmuz tahmini"),
      drop = t("Declining category", "Düşüşteki kategori");
    $("aside").innerHTML =
      "<small>" +
      city +
      " / " +
      t("Management review", "Yönetici özeti") +
      "</small><h2>" +
      drop +
      '</h2><div class="number">' +
      decline +
      "</div><hr><p>" +
      label +
      '</p><div class="number">' +
      forecast +
      "</div><hr><p>" +
      t(
        "SQL → Analysis & forecast → Validation",
        "SQL → Analiz ve tahmin → Doğrulama",
      ) +
      "</p><br>" +
      (s.valid
        ? '<span class="tag">✓ ' +
          t("Totals verified", "Toplamlar doğrulandı") +
          "</span><button>" +
          t("Approve report", "Raporu onayla") +
          "</button>"
        : t("Review failed", "Kontrol başarısız"));
    if (s.valid)
      $("aside button").onclick = (e) => {
        const btn = e.currentTarget;
        btn.textContent =
          t("Download approved report", "Onaylı raporu indir") + " ↓";
        btn.onclick = () =>
          save(
            "Pusula-" + city + ".txt",
            [
              "Pusula / " + city,
              drop + " · " + decline,
              label + " · " + forecast,
              "",
              headers.join("\t"),
              ...rows.map((r) => r.join("\t")),
              "",
              $("footer p").textContent,
            ].join("\n"),
          );
      };
  }
  $("#city").onchange = review;
  review();
}
