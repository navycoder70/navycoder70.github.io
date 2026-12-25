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
if ($("#demos")) {
  const expand = () => {
    if (location.hash === "#demos") $("#demos").open = true;
  };
  expand();
  window.addEventListener("hashchange", expand);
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
        (filter !== "All" && !el.dataset.tags.split(",").includes(filter)) ||
        !(el.innerText + " " + el.dataset.tags + " " + el.dataset.project)
          .toLocaleLowerCase(tr ? "tr" : "en")
          .includes(q);
    for (const group of all(".group"))
      group.hidden = !group.querySelector("article:not([hidden])");
    $("#matches").innerHTML = cards
      .filter((c) => !c.hidden)
      .map((c) => c.querySelector("h3").innerHTML)
      .join(" · ");
    $("#count").textContent =
      cards.filter((c) => !c.hidden).length + t(" results", " sonuç");
  }
  for (const b of all("[data-filter]"))
    b.onclick = () => {
      filter = b.dataset.filter;
      if (filter === "All") $("#finder").value = "";
      filterCards();
    };
  $("#finder").oninput = filterCards;
  const corpus = cards.map((c) => ({
    name: c.dataset.project,
    href: c.querySelector("h3 a").href,
    tags: c.dataset.tags.split(","),
    body: c.querySelector("p").textContent,
  }));
  corpus.push({
    name: "LC Waikiki",
    tags: ["SQL Server", "Angular", "C#", "Azure DevOps", "DevExtreme", ".NET"],
    body: $("#career").textContent,
    href: "#experience",
  });
  const normalize = (x) =>
    x
      .toLowerCase()
      .replace(/\u0307/g, "")
      .replaceAll("ı", "i");
  function ask(q) {
    const input = normalize(q);
    const matches = corpus
      .map((doc) => {
        const tags = doc.tags.filter((x) =>
          (" " + input.replace(/[?.,!']/g, " ") + " ").includes(
            " " + normalize(x) + " ",
          ),
        );
        let score = tags.reduce((sum, x) => sum + x.length, 0);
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
    $("#answers").replaceChildren();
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
    "/evidence/" + (id === "ongoru" ? "forecast" : id) + ".json",
  );
  if (!r.ok) throw Error("data");
  const data = await r.json(),
    out = $("#output"),
    controls = $("#controls");
  if (id === "atlas") {
    const qs = data.traces.slice(0, 100).map((x) => x.query);
    controls.innerHTML = select(
      "query",
      t("Inspect a question", "Bir soruyu incele"),
      qs,
    );
    function draw() {
      const traces = data.traces.filter(
        (x) => x.query === qs[+$("#query").value],
      );
      out.innerHTML =
        "<p>" +
        t("Expected source", "Beklenen kaynak") +
        " · " +
        traces[0].expected +
        "</p>" +
        traces
          .map(
            (row) =>
              "<p><b>" +
              row.mode +
              " · " +
              (row.rank || "—") +
              "</b> " +
              (row.first || t("No match", "Eşleşme yok")) +
              "</p>",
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
            e.elapsed_ms +
            " ms</summary><pre></pre></details>",
        )
        .join("");
      all("#output pre").forEach(
        (el, i) => (el.textContent = JSON.stringify(events[i].result, null, 2)),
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
