import { position, cost, classify, reconcile } from "./logic.js";
const $ = (q) => document.querySelector(q),
  params = new URLSearchParams(location.search),
  tr = params.get("lang") !== "en",
  t = (en, turkish) => (tr ? turkish : en),
  lang = t("en", "tr");
const apps = [
  [
    "raf",
    "Raf",
    t("Inventory count", "Malzeme sayımı"),
    t(
      "Count six items in warehouse A. Blank rows remain open.",
      "A deposundaki altı kalemi say. Boş bıraktığın satırlar açık kalır.",
    ),
  ],
  [
    "rota",
    "Rota",
    t("Fleet replay", "Araç takibi"),
    t(
      "Follow three sample trips. Move the clock to inspect a delivery.",
      "Üç örnek seferi izle. Teslimatı incelemek için zamanı değiştir.",
    ),
  ],
  [
    "token",
    "Token",
    t("Model cost comparison", "Model maliyeti karşılaştırma"),
    t(
      "Compare monthly API costs for the same workload in USD.",
      "Aynı iş yükü için aylık API maliyetlerini dolar cinsinden karşılaştır.",
    ),
  ],
  [
    "orbit",
    "Orbit",
    t("Star classifier", "Yıldız avcısı"),
    t(
      "Train a nearest-neighbor classifier. Get at least 7 of 8 stars right.",
      "En yakın komşu modelini eğit. Sekiz yıldızın en az yedisini doğru sınıflandır.",
    ),
  ],
];
const [id, name, title, subtitle] =
  apps.find((a) => a[0] === params.get("app")) || apps[0];
document.documentElement.lang = lang;
document.title = name + " · " + title;
$("nav").innerHTML = apps
  .map(
    ([key, label]) =>
      '<a class="' +
      (key === id ? "on" : "") +
      '" href="?app=' +
      key +
      "&lang=" +
      lang +
      '">' +
      label +
      "</a>",
  )
  .join("");
$("#brand").href = $("#back").href =
  "https://navycoder70.github.io/?lang=" + lang + "#work";
$("#back").textContent = "← " + t("All projects", "Tüm projeler");
$("#lang").href = "?app=" + id + "&lang=" + t("tr", "en");
$("#lang").textContent = t("TR", "EN");
$("#eyebrow").textContent = "Field AI Lab   /   " + name;
$("h1").textContent = title;
$("#intro").textContent = subtitle;
const frame = (a, b) =>
  ($("section").innerHTML =
    "<article>" + a + "</article><aside>" + b + "</aside>");
const stat = (key, label) =>
  "<div><small>" +
  label +
  '</small><div class="big" id="' +
  key +
  '"></div></div>';
const mcp =
  "<details><summary>MCP · " +
  t("Example call", "Örnek çağrı") +
  '</summary><pre></pre><a href="https://github.com/navycoder70/field-ai-lab#local-mcp">' +
  t("Run locally", "Yerelde çalıştır") +
  " ↗</a></details>";
const call = (name, args) =>
  ($("pre").textContent = JSON.stringify({ name, arguments: args }, null, 2));
function csv(rows) {
  const a = document.createElement("a");
  a.download = name + ".csv";
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + rows.map((r) => r.join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const { stock, fleet } = await fetch("./sample.json").then((res) => res.json());
if (id === "raf") {
  let counts = {};
  try {
    const saved = JSON.parse(localStorage.fieldCounts);
    for (const [k] of stock)
      if (Number.isInteger(saved[k]) && saved[k] >= 0 && saved[k] <= 99999)
        counts[k] = saved[k];
  } catch {}
  frame(
    '<div class="row"><h2>' +
      t("Warehouse A", "Depo A") +
      '</h2><button id="sample" class="secondary">' +
      t("Sample count", "Örnek sayım") +
      "</button></div><table><thead><tr>" +
      (tr
        ? ["Kalem", "Kayıt", "Sayım", "Fark"]
        : ["Item", "Book", "Count", "Delta"]
      )
        .map((x) => "<th>" + x + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      stock
        .map(
          ([k, en, tur, qty]) =>
            "<tr><td>" +
            t(en, tur) +
            "<small>" +
            k +
            "</small></td><td>" +
            qty +
            '</td><td><input type="number" min="0" max="99999" placeholder="—" aria-label="' +
            k +
            '" id="' +
            k +
            '"></td><td id="d' +
            k +
            '"></td></tr>',
        )
        .join("") +
      '</tbody></table><div class="tools"><button id="export">CSV ↓</button><button id="reset" class="secondary">' +
      t("Clear", "Temizle") +
      "</button></div>",
    "<h2>" +
      t("Reconciliation", "Sayım özeti") +
      '</h2><div class="stats">' +
      stat("done", t("Counted", "Sayılan")) +
      stat("minus", t("Missing", "Eksik")) +
      stat("plus", t("Extra", "Fazla")) +
      '</div><progress max="6"></progress><p id="tips" aria-live="polite"></p><hr><small>' +
      t(
        "Sample stock · saved in this browser",
        "Örnek stok · bu tarayıcıda saklanır",
      ) +
      "</small>" +
      mcp,
  );
  function draw(sync = true) {
    let valid = true;
    for (const [k, , , qty] of stock) {
      const input = $("#" + k);
      if (sync) input.value = counts[k] ?? "";
      if (!input.validity.valid) valid = false;
      const cell = $("#d" + k),
        diff = counts[k] - qty;
      cell.textContent = Number.isNaN(diff)
        ? "—"
        : (diff > 0 ? "+" : "") + diff;
      cell.className = diff ? "warn" : "good";
    }
    const [done, minus, plus] = reconcile(stock, counts);
    $("#done").textContent = done + "/6";
    $("#minus").textContent = minus;
    $("#plus").textContent = plus;
    $("progress").value = done;
    $("#tips").textContent = !valid
      ? t(
          "Enter whole numbers from 0 to 99999.",
          "0 ile 99999 arası tam sayı gir.",
        )
      : done === 6
        ? minus + plus
          ? t(
              "Recount the highlighted rows.",
              "İşaretli satırları yeniden say.",
            )
          : t("All counts match.", "Tüm sayımlar eşleşti.")
        : t("Next item", "Sıradaki kalem") +
          " · " +
          stock.find(([k]) => !(k in counts))[0];
    $("#export").disabled = !valid || !done;
    call("reconcile_stock", { counts: done ? counts : { A01: 45, C02: 14 } });
    try {
      localStorage.fieldCounts = JSON.stringify(counts);
    } catch {
      $("aside small:last-of-type").textContent = t(
        "Session only",
        "Yalnızca bu oturum",
      );
    }
  }
  $("article").oninput = ({ target: x }) => {
    if (x.validity.valid && x.value !== "") counts[x.id] = x.valueAsNumber;
    else delete counts[x.id];
    draw(false);
  };
  $("#sample").onclick = () => {
    counts = { A01: 45, A02: 26, B01: 15, B02: 34, C01: 9, C02: 14 };
    draw();
  };
  $("#reset").onclick = () => {
    if (confirm(t("Clear all counts?", "Tüm sayımlar temizlensin mi?"))) {
      counts = {};
      draw();
    }
  };
  $("#export").onclick = () =>
    csv([
      ["sku", "recorded", "count", "difference"],
      ...stock.map(([k, , , q]) => [
        k,
        q,
        counts[k] ?? "",
        k in counts ? counts[k] - q : "",
      ]),
    ]);
  draw();
}
if (id === "rota") {
  frame(
    '<div class="row"><h2>' +
      t("Route diagram", "Rota şeması") +
      '</h2><b id="time"></b></div><svg viewBox="0 0 600 360" role="img" aria-label="' +
      title +
      '"></svg><input aria-label="' +
      t("Minute", "Dakika") +
      '" type="range" min="0" max="300" value="90"><div class="row"><button id="play"></button><small>' +
      t("08:00 to 13:00 · simulated", "08:00 – 13:00 · simülasyon") +
      "</small></div>",
    "<h2>" +
      t("Select a vehicle", "Araç seç") +
      '</h2><div class="tools">' +
      fleet.map(([k]) => '<button id="' + k + '">' + k + "</button>").join("") +
      '</div><hr><h2 id="trip"></h2><div class="stats">' +
      stat("km", t("Km left", "Kalan km")) +
      stat("eta", t("Arrival", "Varış")) +
      '</div><p id="status"></p>' +
      mcp,
  );
  let selected = 0,
    timer;
  const clock = (m) =>
    String(8 + Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0");
  function render() {
    const m = Number($("input").value),
      [k, start, end, km, duration] = fleet[selected];
    $("#time").textContent = clock(m);
    $("#trip").textContent = start + " → " + end;
    $("#km").textContent = (km * Math.max(0, 1 - m / duration)).toFixed(1);
    $("#eta").textContent = clock(duration);
    $("#status").textContent =
      m >= duration
        ? t("Delivered", "Teslim edildi")
        : t("In transit · ", "Yolda · ") +
          (duration - m) +
          t(" min left", " dk kaldı");
    $("#play").textContent = timer
      ? t("Pause", "Duraklat")
      : t("▶ Play", "▶ Oynat");
    let routes = "",
      markers = "";
    fleet.forEach(([code, , , distance, total, points], i) => {
      const on = i === selected,
        color = on ? "#096352" : "#96afa6",
        [x, y] = position(points, Math.min(1, m / total));
      $("#" + code).className = on ? "active" : "secondary";
      routes +=
        '<polyline points="' +
        points.join(" ") +
        '" stroke="' +
        color +
        '" fill="none" stroke-linejoin="round" stroke-width="' +
        (on ? 9 : 5) +
        '"/><circle cx="' +
        points.at(-1)[0] +
        '" cy="' +
        points.at(-1)[1] +
        '" r="9" fill="' +
        color +
        '"/>';
      markers +=
        '<g transform="translate(' +
        x +
        " " +
        y +
        ')"><circle r="14" fill="' +
        (on ? "#f47d34" : "#486c6a") +
        '" stroke="white" stroke-width="4"/><rect x="-26" y="-48" width="52" height="29" rx="9" fill="#14393a"/><text y="-27" fill="white" text-anchor="middle" font-weight="700">' +
        code +
        "</text></g>";
    });
    $("svg").innerHTML =
      '<defs><pattern id="grid" width="72" height="52" patternUnits="userSpaceOnUse"><rect width="66" height="46" rx="8" fill="#dce8db"/></pattern></defs><rect width="600" height="360" fill="#f4f6ed"/><rect width="600" height="360" fill="url(#grid)"/><path d="M -20 186 Q 260 340 620 140" fill="none" stroke="#a9d8ec" stroke-width="28"/>' +
      routes +
      markers;
    call("vehicle_status", { vehicle: k, minutes: m });
  }
  fleet.forEach(
    ([k], i) =>
      ($("#" + k).onclick = () => {
        selected = i;
        render();
      }),
  );
  $("input").oninput = render;
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  $("#play").onclick = () => {
    if (timer) stop();
    else {
      if ($("input").value === "300") $("input").value = 0;
      timer = setInterval(() => {
        $("input").stepUp();
        if ($("input").value === "300") stop();
        render();
      }, 180);
    }
    render();
  };
  render();
}
if (id === "token") {
  const rates = [
    ["GPT-4.1 nano", 0.1, 0.025, 0.4],
    ["GPT-4.1 mini", 0.4, 0.1, 1.6],
    ["GPT-4.1", 2, 0.5, 8],
  ];
  const fields = tr
    ? ["Aylık istek", "Girdi / istek", "Çıktı / istek", "Önbellekteki girdi %"]
    : ["Monthly calls", "Input / call", "Output / call", "Cached input %"];
  const presets = [
    [10000, 1500, 500, 20],
    [50000, 800, 200, 50],
    [3000, 12000, 900, 0],
  ];
  const labels = tr
    ? ["Sohbet", "Destek", "Belge analizi"]
    : ["Chat", "Support", "Documents"];
  frame(
    "<h2>" +
      t("Usage scenario", "Kullanım senaryosu") +
      '</h2><div class="tools">' +
      labels
        .map(
          (x, i) =>
            '<button class="secondary" id="preset' + i + '">' + x + "</button>",
        )
        .join("") +
      '</div><div class="fields">' +
      fields
        .map(
          (label, i) =>
            "<label>" +
            label +
            '<input required type="number" min="0" max="' +
            [1000000000, 1000000, 32768, 100][i] +
            '"></label>',
        )
        .join("") +
      "</div><hr><small>" +
      t(
        "Standard text rates · USD / 1M tokens",
        "Standart metin tarifesi · USD / 1 milyon token",
      ) +
      "</small><table><thead><tr>" +
      (tr
        ? ["Model", "Girdi", "Önbellek", "Çıktı"]
        : ["Model", "Input", "Cached", "Output"]
      )
        .map((h) => "<th>" + h + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      rates
        .map(
          ([model, ...r]) =>
            '<tr><td><a href="https://developers.openai.com/api/docs/models/' +
            model.toLowerCase().replace(" ", "-") +
            '/">' +
            model +
            " ↗</a></td>" +
            r.map((v) => "<td>" + v + "</td>").join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>",
    "<h2>" +
      t("Estimated monthly bill", "Tahmini aylık maliyet") +
      '</h2><div aria-live="polite" id="results"></div><div class="tools"><button>CSV ↓</button></div><hr><small>OpenAI · 25.12.2026</small><p>' +
      t(
        "Calls × (uncached input + cached input + output costs). Excludes tools and tax. Check linked rates before budgeting.",
        "İstek sayısı × (normal girdi + önbellekli girdi + çıktı maliyeti). Araç ücretleri ve vergi hariç. Bütçe öncesi bağlantılardaki fiyatları kontrol et.",
      ) +
      "</p>",
  );
  const inputs = [...document.querySelectorAll("input")];
  function calc() {
    const values = inputs.map((x) => x.valueAsNumber);
    const valid = inputs.every((x) => x.validity.valid);
    $("aside button").disabled = !valid;
    if (!valid) {
      $("#results").textContent = t(
        "Check input limits.",
        "Girdi sınırlarını kontrol et.",
      );
      return;
    }
    const amounts = rates.map(([, ...r]) => cost(r, ...values));
    $("#results").innerHTML = amounts
      .map(
        (v, i) =>
          '<div class="rank"><div class="row"><b>' +
          rates[i][0] +
          "</b><b>" +
          v.toLocaleString(t("en-US", "tr-TR"), {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: v > 0 && v < 0.01 ? 8 : 2,
          }) +
          '</b></div><i style="width:' +
          (100 * v) / (amounts.at(-1) || 1) +
          '%"></i></div>',
      )
      .join("");
    $("aside button").onclick = () =>
      csv([
        ["model", ...fields, "USD"],
        ...rates.map(([model], i) => [model, ...values, amounts[i].toFixed(8)]),
      ]);
  }
  presets.forEach(
    (preset, i) =>
      ($("#preset" + i).onclick = () => {
        inputs.forEach((el, j) => (el.value = preset[j]));
        calc();
      }),
  );
  $("article").oninput = calc;
  $("#preset0").click();
}
if (id === "orbit") {
  const colors = ["#76defc", "#ffc26a"];
  const samples = [
    [68, 75, 0],
    [170, 95, 0],
    [120, 245, 0],
    [225, 282, 0],
    [243, 158, 0],
    [383, 80, 1],
    [510, 102, 1],
    [498, 254, 1],
    [340, 265, 1],
    [300, 56, 1],
  ];
  const tests = [
    [95, 115, 0],
    [180, 198, 0],
    [250, 230, 0],
    [270, 90, 0],
    [322, 209, 1],
    [420, 170, 1],
    [548, 212, 1],
    [337, 120, 1],
  ];
  let train = [],
    result = null,
    k = 1;
  frame(
    '<div class="row"><h2>' +
      t("Training sky", "Eğitim alanı") +
      '</h2><b id="used"></b></div><svg viewBox="0 0 600 350" style="background:#0a203a"></svg><div class="row"><small>' +
      t("● Blue   ◆ Gold   ? Test star", "● Mavi   ◆ Altın   ? Test yıldızı") +
      '</small><select aria-label="k"><option value="1">k = 1</option><option value="3">k = 3</option></select></div><div class="tools"><button id="run">' +
      t("Test model", "Modeli sına") +
      '</button><button id="reset" class="secondary">' +
      t("Restart", "Yeniden başla") +
      "</button></div>",
    "<h2>" +
      t("Mission control", "Görev merkezi") +
      '</h2><div class="stats">' +
      stat("score", t("Correct", "Doğru")) +
      stat("best", t("Best", "Rekor")) +
      '</div><p id="tips" aria-live="polite"></p><hr><small>' +
      t("How does it learn?", "Nasıl öğreniyor?") +
      "</small><p>" +
      t(
        "Pick up to four labeled stars. Each ? inherits the majority class of its k closest selected stars. Try covering both sides of the sky.",
        "En fazla dört etiketli yıldız seç. Her ? işareti seçtiğin en yakın k yıldızın çoğunluk sınıfını alır. Gökyüzünün iki tarafını da kapsamayı dene.",
      ) +
      "</p><p>" +
      t(
        "After testing, select a result to see its neighbors. Red rings mark mistakes.",
        "Testten sonra bir sonuca dokunarak komşularını gör. Kırmızı halkalar hataları gösterir.",
      ) +
      "</p>",
  );
  let best = 0,
    focus = 0;
  try {
    best = Number(localStorage.orbitBest) || 0;
  } catch {}
  function draw() {
    const score = result?.filter((r, i) => r.type === tests[i][2]).length;
    $("#used").textContent = train.length + " / 4";
    $("#score").textContent = (score ?? "–") + "/8";
    $("#best").textContent = best + "/8";
    $("#run").disabled = train.length < k;
    $("#tips").textContent = result
      ? (score >= 7
          ? t("Mission complete!", "Görev tamamlandı!")
          : t(
              "Swap a training star and retry.",
              "Bir eğitim yıldızını değiştirip tekrar dene.",
            )) +
        " " +
        t("Prediction / actual", "Tahmin / gerçek") +
        " · " +
        [result[focus].type, tests[focus][2]]
          .map((n) => (n ? t("Gold", "Altın") : t("Blue", "Mavi")))
          .join(" / ")
      : train.length < k
        ? t("Pick at least " + k + " star(s).", "En az " + k + " yıldız seç.")
        : t(
            "Ready to test. Tap a selected star to remove it.",
            "Teste hazırsın. Seçili yıldıza dokunarak kaldırabilirsin.",
          );
    const dots = Array.from(
      { length: 90 },
      (_, i) =>
        '<circle cx="' +
        ((i * 83) % 600) +
        '" cy="' +
        ((i * i * 13) % 350) +
        '" r="1.2" fill="#aac7ec" opacity=".45"/>',
    ).join("");
    const lines = result
      ? result[focus].nearest
          .map(
            ([x, y]) =>
              '<line x1="' +
              x +
              '" y1="' +
              y +
              '" x2="' +
              tests[focus][0] +
              '" y2="' +
              tests[focus][1] +
              '" stroke="white" stroke-dasharray="6 6"/>',
          )
          .join("")
      : "";
    const group = ([x, y, c], i, test = false) => {
      const selected = test
        ? result && i === focus
        : train.includes(samples[i]);
      const fill = test
        ? result
          ? colors[result[i].type]
          : "#345175"
        : colors[c];
      const label = test
        ? t("Test", "Test")
        : c
          ? t("Gold", "Altın")
          : t("Blue", "Mavi");
      return (
        '<g role="button" tabindex="0" aria-label="' +
        label +
        " " +
        (i + 1) +
        '" aria-pressed="' +
        Boolean(selected) +
        '" class="target ' +
        (test ? "query" : "star") +
        '" transform="translate(' +
        x +
        " " +
        y +
        ')"><circle r="20" stroke-width="3" fill="' +
        fill +
        '" stroke="' +
        (test && result && result[i].type !== c
          ? "#ff635e"
          : selected
            ? "white"
            : "transparent") +
        '"/><text text-anchor="middle" y="7" font-size="21" font-weight="800" fill="' +
        (test && !result ? "white" : "#0a203a") +
        '">' +
        (test
          ? result
            ? result[i].type === c
              ? "✓"
              : "×"
            : "?"
          : selected
            ? "✓"
            : c
              ? "◆"
              : "●") +
        "</text></g>"
      );
    };
    $("svg").innerHTML =
      dots +
      lines +
      samples.map((p, i) => group(p, i)).join("") +
      tests.map((p, i) => group(p, i, true)).join("");
    document.querySelectorAll(".target").forEach((el, index) => {
      el.onclick = () => {
        if (index >= samples.length) {
          if (!result) return;
          focus = index - samples.length;
        } else {
          const p = samples[index];
          if (train.includes(p)) train = train.filter((x) => x !== p);
          else if (train.length < 4) train.push(p);
          else {
            $("#tips").textContent = t(
              "Remove a star first.",
              "Önce bir yıldızı kaldır.",
            );
            return;
          }
          result = null;
        }
        draw();
        document
          .querySelectorAll(".target")
          [index].focus({ preventScroll: true });
      };
      el.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          el.onclick();
        }
      };
    });
  }
  $("#run").onclick = () => {
    result = tests.map((p) => classify(train, p, k));
    focus = Math.max(
      0,
      result.findIndex((r, i) => r.type !== tests[i][2]),
    );
    best = Math.max(
      best,
      result.filter((r, i) => r.type === tests[i][2]).length,
    );
    try {
      localStorage.orbitBest = best;
    } catch {}
    draw();
  };
  $("#reset").onclick = () => {
    train = [];
    result = null;
    draw();
  };
  $("select").onchange = (e) => {
    k = +e.target.value;
    result = null;
    draw();
  };
  draw();
}
