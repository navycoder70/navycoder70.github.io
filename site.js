const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  tr = document.documentElement.lang === "tr",
  t = (a, b) => (tr ? b : a);
if (location.pathname === "/" || location.pathname === "/index.html") {
  const lang = new URLSearchParams(location.search).get("lang");
  location.replace(
    "/" +
      (["tr", "en"].includes(lang)
        ? lang
        : navigator.language.startsWith("tr")
          ? "tr"
          : "en") +
      "/" +
      location.hash,
  );
}
try {
  document.documentElement.dataset.theme = localStorage.theme || "light";
} catch {}
$("#theme").onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
};
if ($("body > main > .profile") && ["#demos","#finder","#matcher","#ask","#metrics","#stack","#featured","#ml","#labs","#education","#creative","#experiments","#retail"].includes(location.hash)) {
  location.replace((tr ? "/tr/projeler/" : "/en/projects/") + (location.hash==="#demos" ? "" : location.hash));
}
if ($("#finder")) {
  const audiences = {
    business: "denge atlas mercek pusula ongoru raf rota token orderflow signal nexus izlek-agent kovan-agents".split(" "),
    tech: "denge atlas mercek pusula ongoru token orderflow signal yanki kitapeka pulse nexus kovan-agents minik-transformer izlek-agent git-master super-lig-predictor".split(" "),
    learn: "learning arcade orbit mola motionlab ikibilet pati-adasi git-master minik-transformer super-lig-predictor".split(" ")
  };
  const cards = all("[data-project]");
  let filter = "All";
  function filterCards() {
    const q = $("#finder")
      .value.trim()
      .toLocaleLowerCase(tr ? "tr" : "en");
    for (const b of all("[data-filter]"))
      b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
    for (const el of cards)
      el.hidden =
        (audiences[$("#audience").value] && !audiences[$("#audience").value].includes(el.dataset.id || "denge")) ||
        (filter !== "All" &&
          !(filter === "Machine Learning"
            ? /LightGBM|scikit-learn|XGBoost|k-NN/.test(el.dataset.tags)
            : el.dataset.tags.split(",").includes(filter))) ||
        !(el.innerText + " " + el.dataset.tags + " " + el.dataset.project)
          .toLocaleLowerCase(tr ? "tr" : "en")
          .includes(q);
    for (const group of all(".group"))
      group.hidden = !group.querySelector("article:not([hidden])");
    $("#matches").innerHTML = cards
      .filter((c) => !c.hidden)
      .map((c) => c.querySelector("h3,h2").innerHTML)
      .join(" · ");
    $("#count").textContent =
      cards.filter((c) => !c.hidden).length + t(" results", " sonuç");
  }
  for (const b of all("[data-filter]"))
    b.onclick = () => {
      filter = b.dataset.filter;
      if (filter === "All") {
        $("#finder").value = "";
        $("#audience").value = "";
      }
      filterCards();
    };
  $("#finder").oninput = $("#audience").onchange = filterCards;
  filterCards();
  const corpus = cards.map((c) => ({
    name: c.dataset.project,
    href: c.querySelector("h3 a,h2 a").href,
    tags: c.dataset.tags.split(","),
    body: c.querySelector("p").textContent,
  }));
  corpus.push({
    name: "LC Waikiki",
    tags: ["SQL Server", "Angular", "C#", "Azure DevOps", "DevExtreme", ".NET"],
    body: $("#career").textContent,
    href: tr ? "/tr/#experience" : "/en/#experience",
  });
  const normalize = (x) =>
    x
      .toLowerCase()
      .replace(/\u0307/g, "")
      .replaceAll("ı", "i");
  function ask(q) {
    const input = normalize(q);
    const comparison =
      /makine öğren|machine learning|model.*karş|tahmin|forecast/.test(input);
    const matches = corpus
      .map((doc) => {
        const tags = doc.tags.filter((x) =>
          (" " + input.replace(/[?.,!']/g, " ") + " ").includes(
            " " + normalize(x) + " ",
          ),
        );
        let score = tags.reduce((sum, x) => sum + x.length, 0);
        if (comparison && doc.name === "Öngörü") score += 35;
        if (/python/.test(input) && doc.name === "Atlas") score += 5;
        if (/sql server/.test(input) && doc.name === "LC Waikiki") score += 20;
        if (input.includes(normalize(doc.name))) score += 20;
        if (
          /ai engineer|yapay zeka|yapay zekâ|karmaşik|complex project/.test(
            input,
          ) &&
          ["Atlas", "Mercek", "Öngörü", "Pusula"].includes(doc.name)
        )
          score += 10;
        if (/tahmin|forecast/.test(input) && doc.name === "Öngörü") score += 10;
        if (/belge|retrieval/.test(input) && doc.name === "Atlas") score += 10;
        if (input.includes("sql server") && !doc.tags.includes("SQL Server"))
          score = 0;
        return { doc, score };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score);
    const answers = $("#answers");
    if (answers.textContent) {
      const prev = document.createElement("details"),
        tag = document.createElement("summary");
      tag.textContent = answers.dataset.q;
      prev.append(tag, ...answers.childNodes);
      answers.after(prev);
    }
    answers.dataset.q = q;
    answers.replaceChildren();
    const reply = comparison
      ? t(
          "On the last synthetic window, XGBoost MAE was 4.559 and LightGBM 4.572 against a seasonal 8.323. Compare more folds before choosing a model.",
          "Son sentetik dönemde MAE, XGBoost için 4,559 ve LightGBM için 4,572 oldu. Mevsimsel referans 8,323. Seçim için diğer dönemlere de bak.",
        )
      : /rag|atlas/.test(input)
        ? t(
            "In a synthetic test, Atlas recovered 92 of 100 expected passages in the top three with hybrid trigram reranking versus 58 for BM25. This evaluates retrieval only.",
            "Atlas, 100 sentetik soruda beklenen kaynağı BM25 ile 58, hibrit üçlü karakter sıralamasıyla 92 kez ilk üçte buldu. Bu deney yalnızca aramayı ölçer.",
          )
        : /ai engineer|yapay zeka|yapay zekâ/.test(input)
          ? t(
              "The evidence combines retail software experience with evaluated retrieval, SQL checks, approval workflows and time-based forecast validation.",
              "Perakende yazılım deneyimini belge arama deneyleri, SQL sonuç denetimi, onay akışları ve zamana göre sınanmış tahminlerle birleştiriyor.",
            )
          : "";
    if (matches.length && reply) {
      const summary = document.createElement("p");
      answers.append(summary);
      let i = 0;
      const words = reply.split(" "),
        id = setInterval(() => {
          if (i >= words.length || !answers.contains(summary)) {
            clearInterval(id);
            return;
          }
          summary.textContent += words[i++] + " ";
        }, 22);
    }
    if (!matches.length)
      $("#answers").textContent = t(
        "No source found. Try a technology or project name.",
        "Kaynak bulunamadı. Bir teknoloji veya proje adı dene.",
      );
    for (const { doc } of matches) {
      const p = document.createElement("p"),
        a = document.createElement("a");
      a.href = doc.href;
      a.textContent = doc.name + " ↗";
      p.append(a, " · " + doc.body + " (" + doc.tags.join(", ") + ")");
      $("#answers").append(p);
    }
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    ask($("#ask input").value);
  };
  for (const b of all("[data-q]"))
    b.onclick = () => {
      $("#ask input").value = b.textContent;
      ask(b.textContent);
    };
}
const select = (id, label, values) =>
  "<label>" +
  label +
  '<select id="' +
  id +
  '">' +
  values
    .map((v, i) => '<option value="' + i + '">' + v + "</option>")
    .join("") +
  "</select></label>";
const pre = (obj) => {
  const el = document.createElement("pre");
  el.textContent = typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
  $("#output").append(el);
};
async function labs(id) {
  const r = await fetch(
    "/evidence/" +
      (id === "ongoru" ? "forecast" : id === "atlas" ? "playground" : id) +
      ".json",
  );
  if (!r.ok) throw Error("data");
  const data = await r.json(),
    out = $("#output"),
    controls = $("#controls");
  if (id === "atlas") {
    const qs = data.traces.map((x) => x.q);
    controls.innerHTML = select(
      "query",
      t("Inspect a question", "Bir soruyu incele"),
      qs,
    );
    const runs = data;
    function draw() {
      const row = runs.traces[Number($("#query").value)];
      out.innerHTML =
        "<p>" +
        t(
          "Recorded CPU run · extractive answer, no LLM",
          "Kayıtlı CPU deneyi · ilk kaynak doğrudan yanıt olarak gösterilir, LLM yok",
        ) +
        "</p><p>" +
        t("Expected", "Beklenen") +
        " · " +
        runs.docs[row.label] +
        "</p>" +
        Object.entries(row.results)
          .map(
            ([name, result]) =>
              "<details open><summary>" +
              name +
              " · " +
              result.ms.toLocaleString(tr ? "tr" : "en") +
              " ms · Recall@5 " +
              result.top.some(([id]) => id === row.label) * 1 +
              "</summary><p>" +
              (runs.docs[result.top[0]?.[0]] || t("No match", "Eşleşme yok")) +
              "</p>" +
              result.top
                .map(
                  ([id, v]) =>
                    "<p>#" +
                    (id + 1) +
                    " · " +
                    v.toLocaleString(tr ? "tr" : "en") +
                    " · " +
                    runs.docs[id] +
                    "</p>",
                )
                .join("") +
              "</details>",
          )
          .join("");
    }
    controls.onchange = draw;
    draw();
  }
  if (id === "mercek") {
    controls.innerHTML = select(
      "query",
      t("Inspect SQL", "SQL sorgusunu incele"),
      data.traces.map((x) => x.question),
    );
    function draw() {
      out.replaceChildren();
      const q = data.traces[+$("#query").value];
      pre(q.sql);
      pre({ parameters: q.params, rows: q.rows, ms: q.ms });
    }
    controls.onchange = draw;
    draw();
  }
  if (id === "pusula") {
    controls.innerHTML = select(
      "city",
      t("Replay", "Kaydı izle"),
      Object.keys(data),
    );
    function draw() {
      const events = data[Object.keys(data)[+$("#city").value]];
      out.innerHTML = events
        .map(
          (e, i) =>
            "<details><summary>" +
            (i + 1) +
            " · " +
            e.step +
            " · " +
            Number(e.elapsed_ms).toLocaleString(tr ? "tr" : "en") +
            " ms</summary><pre></pre></details>",
        )
        .join("");
      all("#output pre").forEach(
        (el, i) => (el.textContent = JSON.stringify(events[i], null, 2)),
      );
      const pause = out.querySelectorAll("details")[5];
      pause.open = true;
    }
    controls.onchange = draw;
    draw();
  }
  if (id === "ongoru") {
    const [{ predict }, model, buffer] = await Promise.all([
      import("/predict.js"),
      fetch("/evidence/trees.json").then((x) => x.json()),
      fetch("/evidence/lags.bin").then((x) => x.arrayBuffer()),
    ]);
    if (data.version !== model.version) throw Error("model version");
    const lags = new Uint8Array(buffer);
    const skus = Array.from({ length: 500 }, (_, i) => i + 1);
    controls.innerHTML =
      '<div class="actions">' +
      select(
        "store",
        t("Store", "Mağaza"),
        Array.from({ length: 100 }, (_, i) => i + 1),
      ) +
      select("sku", t("Product", "Ürün"), skus) +
      select("offer", t("Campaign", "Kampanya"), [
        t("Scheduled", "Planlı"),
        t("None", "Yok"),
        "10%",
        "15%",
        "20%",
        "25%",
      ]) +
      "<label>" +
      t("Stock", "Stok") +
      '<input id="stock" type="number" min="0" max="100000" required></label></div>';
    function item() {
      const index = +$("#store").value * 500 + Number($("#sku").value);
      const offer = [null, 0, 10, 15, 20, 25][+$("#offer").value];
      const saved =
        data.examples[+$("#store").value + 1 + "-" + skus[+$("#sku").value]];
      const start = performance.now(),
        forecast = predict(model, lags, index, offer),
        ms = performance.now() - start;
      return {
        forecast: forecast.map((v) => Number(v.toFixed(1))),
        stock: 210 + (index % 210),
        shap: offer === null ? saved?.shap : null,
        ms,
      };
    }
    function draw() {
      const row = item(),
        input = $("#stock");
      if (!input.checkValidity()) {
        out.textContent = t(
          "Use a whole number from 0 to 100000.",
          "0 ile 100000 arasında tam sayı gir.",
        );
        return;
      }
      let left = +input.value,
        week = 0;
      const bars = row.forecast
        .map((v, i) => {
          left -= v;
          if (left < 0 && !week) week = i + 1;
          return (
            "<div><b>" +
            v +
            '</b><i style="height:' +
            (v / Math.max(...row.forecast)) * 70 +
            "%;background:" +
            (left < 0 ? "var(--orange)" : "var(--blue)") +
            '"></i>' +
            (i + 1) +
            "</div>"
          );
        })
        .join("");
      out.innerHTML =
        "<h3>" +
        t("First shortage", "İlk stok açığı") +
        " · " +
        (week
          ? t("Week ", "Hafta ") + week
          : t("None in 12 weeks", "12 haftada yok")) +
        "</h3><p>LightGBM · " +
        t(
          "Weekly units, no replenishment. Orange indicates insufficient stock.",
          "Haftalık adet, ikmal yok. Turuncu stok açığını gösterir.",
        ) +
        '</p><div class="chart">' +
        bars +
        "</div><p>" +
        t("Weekly empirical band", "Haftalık deneysel aralık") +
        " ±" +
        data.interval.radius +
        " · " +
        t("Scheduled plan only", "Yalnızca planlı senaryo") +
        "</p><p>" +
        model.trees.length +
        t(" trees · Browser inference ", " ağaç · Tarayıcı tahmini ") +
        row.ms.toFixed(2) +
        " ms</p><p>" +
        (row.shap
          ? t("Week 1 feature contributions", "1. hafta değişken katkıları") +
            " · TreeSHAP"
          : t(
              "TreeSHAP available under Scheduled for SKUs 1, 12, 43, 164 and 500. Scenario changes are sensitivity checks.",
              "TreeSHAP planlı senaryoda 1, 12, 43, 164 ve 500 numaralı ürünlerde mevcut. Kampanya değişimi bir duyarlılık deneyi.",
            )) +
        "</p>";
      if (!row.shap) return;
      pre(
        Object.entries(row.shap)
          .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
          .map(([k, v]) => k.padEnd(14) + (v > 0 ? "+" : "") + v)
          .join("\n"),
      );
    }
    function reset() {
      $("#stock").value = item().stock;
      draw();
    }
    $("#offer").onchange = draw;
    $("#sku").onchange = reset;
    $("#store").onchange = reset;
    $("#stock").oninput = draw;
    reset();
  }
}
if ($("[data-lab]"))
  labs($("[data-lab]").dataset.lab).catch(
    () =>
      ($("#output").textContent = t(
        "Unable to load interactive data. See raw results below.",
        "Veri yüklenemedi. Aşağıdaki ham sonuçları inceleyebilirsin.",
      )),
  );

if ($("#probe"))
  $("#probe").onclick = async () => {
    const start = performance.now();
    try {
      const r = await fetch("/catalog.json", { cache: "no-store" });
      if (!r.ok) throw Error();
      await r.json();
      $("#timing").textContent =
        "GET /catalog.json · " +
        r.status +
        " · " +
        Math.round(performance.now() - start) +
        " ms";
    } catch {
      $("#timing").textContent = t("Unavailable", "Ulaşılamadı");
    }
  };

if ($("#matcher")) {
  const code = "https://github.com/navycoder70/",
    local = tr ? "/tr/projeler/" : "/en/projects/";
  const skills = [
    ["Python", /\bpython\b/i, "atlas", "mercek", "ongoru", "denge"],
    ["SQL", /\bsql\b/i, "mercek"],
    ["SQL Server", /sql server|mssql/i, "mercek"],
    ["RAG", /\brag\b|retrieval.augmented/i, "atlas"],
    [".NET", /\.net|c#/i, "atlas", "mercek"],
    ["Angular", /angular/i, "atlas", "mercek"],
    [
      "Machine Learning",
      /machine learning|makine öğren|\bml\b|lightgbm/i,
      "ongoru",
      "denge",
    ],
    ["Docker", /docker/i, "atlas", "mercek", "ongoru"],
    ["FastAPI", /fastapi/i, "mercek", "atlas"],
    ["LangGraph", /langgraph|ai agent/i, "pusula"],
    ["MLflow", /mlflow/i, "tracking"],
    ["Observability", /observability|opentelemetry|gözlemlenebilir/i, "gozcu"],
    ["Cloudflare", /cloudflare|\bd1\b/i, "denge"],
    ["PyTorch", /pytorch/i, "damga"],
    ...[
      "Kubernetes",
      "Terraform",
      "AWS",
      "Kafka",
      "Spark",
      "Grafana",
      "Airflow",
      "Azure AI",
      "TensorFlow",
      "Go",
      "Rust",
    ].map((k) => [k, new RegExp("\\b" + k + "\\b", "i")]),
  ];
  skills.find((x) => x[0] === "Kubernetes")[1] = /\b(kubernetes|k8s)\b/i;
  skills.find((x) => x[0] === "Go")[1] = /\b(golang|go)\b/i;
  skills.find((x) => x[0] === "Azure AI")[1] = /azure (?:openai|ai)/i;
  const map = {
    atlas: ["Atlas", local + "atlas/"],
    mercek: ["Mercek", local + "mercek/"],
    ongoru: ["Öngörü", local + "ongoru/"],
    pusula: ["Pusula", local + "pusula/"],
    denge: ["Denge", code + "denge-allocation/blob/main/src/worker.js"],
    gozcu: ["Gözcü", code + "retail-ai-engineering/blob/main/service.py"],
    tracking: [
      "Öngörü",
      code + "retail-demand-forecasting/blob/main/tracking.py",
    ],
    damga: ["Damga", code + "retail-ai-engineering/blob/main/damga.py"],
  };
  function matchJob() {
    const rows = new Map(),
      text = $("#job").value;
    const clauses = text.split(/[\n;.!?]+(?!\w)/).filter(Boolean);
    for (const sentence of clauses) {
      const parts = sentence.split(/,|\b(?:but|however|ama|fakat)\b/i);
      const inherited = /^\s*(?:preferred|nice to have|tercih)/i.test(sentence);
      for (const part of parts) {
        const optional =
          inherited ||
          /preferred|nice.to.have|optional|plus\b|tercih|avantaj/i.test(part);
        const negative =
          /not (?:required|necessary|needed)|no (?:need|experience|knowledge)|gerek(?:li değil|miyor)|zorunlu değil|aranmıyor|şart değil|istenmiyor/i.test(
            part,
          );
        const years = part.match(/(\d{1,2})\s*\+?\s*(?:years?|yrs?|yıl)/i)?.[1];
        const add = (label, hits, semantic = false) => {
          const state = negative
            ? "skip"
            : optional
              ? "plus"
              : /must|required|essential|zorunlu|gerekli|şart/i.test(part)
                ? "must"
                : "plain";
          if (rows.get(label)?.semantic === false && semantic) return;
          rows.set(label, { hits, state, years, semantic });
        };
        for (const [label, pattern, ...hits] of skills) {
          if (
            label === "Go" &&
            /\bgo\s+(to|live|into|from|ahead|back|through)\b/i.test(part) &&
            !/golang/i.test(part)
          )
            continue;
          if (pattern.test(part)) add(label, hits);
        }
        if (typeof concepts !== "undefined") {
          const tokens = [
            ...new Set(part.toLowerCase().match(/\p{L}+/gu) || []),
          ].filter((w) => Object.hasOwn(concepts.terms, w));
          if (tokens.length < 2) continue;
          const vector = concepts.terms[tokens[0]].map((_, i) =>
            tokens.reduce((s, w) => s + concepts.terms[w][i], 0),
          );
          const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
          const scores = Object.entries(concepts.anchors)
            .map(([key, vectors]) => [
              key,
              Math.max(
                ...vectors.map(
                  (v) =>
                    dot(v, vector) / Math.sqrt(dot(v, v) * dot(vector, vector)),
                ),
              ),
            ])
            .sort((a, b) => b[1] - a[1]);
          if (scores[0][1] > 0.56 && scores[0][1] - scores[1][1] > 0.06) {
            const label = scores[0][0];
            add(label, skills.find((x) => x[0] === label).slice(2), true);
          }
        }
      }
    }
    let considered = 0,
      covered = 0;
    const output = [...rows]
      .map(([label, { hits, state, years, semantic }]) => {
        const skipped = state === "skip";
        if (!skipped && !semantic) {
          considered++;
          covered += Number(hits.length > 0);
        }
        const priority = {
          skip: t("Not required", "Gerekli değil"),
          plus: t("Preferred", "Tercih"),
          must: t("Required", "Zorunlu"),
          plain: t("Mentioned", "İlanda geçiyor"),
        }[state];
        return (
          "<p><b>" +
          label +
          "</b> · " +
          priority +
          (semantic
            ? t(" · MiniLM suggestion, review", " · MiniLM önerisi, kontrol et")
            : "") +
          (years && !skipped
            ? " · " +
              years +
              t(
                " years requested, duration unverified",
                " yıl isteniyor, süre doğrulanmadı",
              )
            : "") +
          (skipped
            ? ""
            : " · " +
              (hits.length
                ? hits
                    .map(
                      (k) =>
                        '<a href="' + map[k][1] + '">' + map[k][0] + "</a>",
                    )
                    .join(" / ")
                : t("No verified project", "Doğrulanmış proje yok"))) +
          "</p>"
        );
      })
      .join("");
    $("#evidence").innerHTML = output
      ? "<p>" +
        t(
          "Project evidence for explicit skills",
          "Açıkça belirtilen beceriler için proje kanıtı",
        ) +
        " · " +
        covered +
        "/" +
        considered +
        "</p>" +
        output
      : t("No supported skills found.", "Desteklenen beceri bulunamadı.");
  }
  $("#match").onclick = matchJob;

  $("#example").onclick = () => {
    $("#job").value =
      "Python, SQL, RAG, Machine Learning, Observability, Kubernetes";
    $("#match").click();
  };
  $("#erase").onclick = () => {
    $("#job").value = "";
    $("#evidence").replaceChildren();
  };
  $("#job").oninput = () => $("#evidence").replaceChildren();
}
if ($("#measure"))
  $("#measure").onclick = async () => {
    const label = $("#measurement");
    label.textContent = t("Loading…", "Yükleniyor…");
    try {
      const r = await fetch($("#measure").dataset.source, {
        cache: "no-store",
        credentials: "omit",
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      label.textContent = data.samples
        ? data.samples +
          t(" recent requests", " son istek") +
          " · " +
          data.percentiles
            .map((ms, i) => ["P50", "P95", "P99"][i] + " " + ms + " ms")
            .join(" · ")
        : t("No samples", "Örnek yok");
    } catch {
      label.textContent = t(
        "Use the traces link to inspect the service.",
        "İşlem kayıtları bağlantısından servisi kontrol edebilirsin.",
      );
    }
  };

if ($(".samples")) {
 const selectFocus=(value)=>{
 const buttons=all("[data-focus]")
 const choice=buttons.find(a=>a.dataset.focus===value)||buttons[0]
 for(const a of buttons){
 if(a===choice)a.setAttribute("aria-current","true")
 else a.removeAttribute("aria-current")
 }
 for(const panel of all("[data-proof]"))panel.hidden=panel.dataset.proof!==choice.dataset.focus
 const locale=$("header a.light")
 if(locale)locale.href=(tr?"/en/":"/tr/")+"?focus="+choice.dataset.focus
 }
 const syncFocus=()=>selectFocus(new URLSearchParams(location.search).get("focus"))
 syncFocus()
 window.addEventListener("popstate",syncFocus)
 for(const a of all("[data-focus]"))a.addEventListener("click",e=>{
 if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 e.preventDefault()
 const url=new URL(location.href)
 url.searchParams.set("focus",a.dataset.focus)
 url.hash=""
 if(url.href!==location.href)history.pushState(null,"",url)
 selectFocus(a.dataset.focus)
 })
}

if ($("header") && /^\/(en|tr)\//.test(location.pathname)) {
  const stats = document.createElement("details");
  stats.className = "traffic";
  stats.innerHTML =
    "<summary><b>—</b> " +
    t("active now", "şu an aktif") +
    " <i></i>" +
    t("<b>—</b> clicks this month", "Bu ay <b>—</b> tıklama") +
    " <small>ⓘ</small></summary><div>" +
    t(
      "Estimated active browsers in the last 2 minutes. Project, demo and document clicks since the start of the month, Istanbul time. A temporary random code groups tabs. A dash means data is unavailable.",
      "Son 2 dakikada etkin olan tahmini tarayıcı sayısı ve İstanbul saatine göre bu ay proje, demo ve belge bağlantılarına yapılan tıklamalar. Sekmeler geçici bir rastgele kodla eşleştirilir. Çizgi varsa veri alınamadı.",
    ) +
    "</div>";
  $("header").before(stats);
  const [active, clicks] = stats.querySelectorAll("b");
  const format = new Intl.NumberFormat(tr ? "tr-TR" : "en-US");
  const key = "mo:presence";
  let sequence = 0;
  function session() {
    try {
      const now = Date.now();
      const [id, time] = (localStorage.getItem(key) || "").split(".");
      const token =
        /^[0-9a-f]{32}$/.test(id) && now - Number(time) < 120000
          ? id
          : crypto.randomUUID().replaceAll("-", "");
      localStorage.setItem(key, token + "." + now);
      return token;
    } catch {
      return null;
    }
  }
  async function refresh(kind = "pulse") {
    if (
      location.origin !== "https://navycoder70.github.io" ||
      (kind === "pulse" && document.hidden)
    )
      return;
    const current = ++sequence;
    const id =
      navigator.webdriver ||
      navigator.globalPrivacyControl ||
      navigator.doNotTrack === "1"
        ? null
        : session();
    try {
      const response = await fetch(
        "https://ozlu-portfolio-stats.candyladybird1024.chatgpt.site/api/stats",
        {
          method: id ? "POST" : "GET",
          body: id ? JSON.stringify({ id, kind }) : undefined,
          keepalive: kind === "click",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          cache: "no-store",
          signal: AbortSignal.timeout(9000),
        },
      );
      if (!response.ok) throw Error();
      const data = await response.json();
      if (current !== sequence) return;
      if (
        !Number.isSafeInteger(data.active) ||
        !Number.isSafeInteger(data.clicks)
      )
        throw Error();
      active.textContent = format.format(data.active);
      clicks.textContent = format.format(data.clicks);
      stats.dataset.ready = "true";
    } catch {
      if (current !== sequence) return;
      active.textContent = clicks.textContent = "—";
      delete stats.dataset.ready;
    }
  }
  function track(event) {
    if (!event.isTrusted || event.button > 1 || event.defaultPrevented) return;
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href);
    if (
      url.origin ===
        "https://denge-mehmet-ozlu.candyladybird1024.chatgpt.site" ||
      (url.origin === location.origin &&
        url.pathname !== location.pathname &&
        (/^\/(en\/projects|tr\/projeler|en\/playground|tr\/playground)\//.test(
          url.pathname,
        ) ||
          /\.pdf$/i.test(url.pathname) ||
          /^\/(?!en\/|tr\/|evidence\/)[\w-]+(\/|\.html$)/.test(url.pathname)))
    )
      refresh("click");
  }
  document.addEventListener("click", track);
  document.addEventListener("auxclick", track);
  document.addEventListener("visibilitychange", () => refresh());
  window.addEventListener("online", () => refresh());
  setInterval(() => refresh(), 45000);
  refresh();
}
