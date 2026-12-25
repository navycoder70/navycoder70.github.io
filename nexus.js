(async () => {
  const $ = (s) => document.querySelector(s),
    tr = document.documentElement.lang === "tr",
    t = (en, tu) => (tr ? tu : en);
  const state = $("#nxstate");
  try {
    const [SQL, panel] = await Promise.all([
      initSqlJs(),
      fetch("/evidence/nexus.json").then((r) => r.json()),
    ]);
    const db = new SQL.Database();
    db.run(
      "CREATE TABLE plans(store,city,week,used,cap,demand,sales,received)",
    );
    const stmt = db.prepare("INSERT INTO plans VALUES(?,?,?,?,?,?,?,?)");
    for (const row of panel.rows) stmt.run(row);
    stmt.free();
    db.run("PRAGMA query_only=ON");
    let pick = null,
      selection = [];
    function open(store) {
      pick = store;
      selection = panel.transfers.filter((row) => row[2] === store);
      const sum = selection.reduce((n, x) => n + x[4], 0);
      $("#nxdecision").textContent = "";
      $("#nxaccept").disabled = !selection.length;
      $("#nxdetails").textContent =
        t("Store ", "Mağaza ") +
        store +
        " · " +
        sum +
        t(" inbound units", " adet giriş") +
        " · " +
        (sum * Number($("#nxrate").value)).toFixed(2) +
        " ₺";
      $("#nxlines").innerHTML = selection.length
        ? selection
            .map(
              ([w, f, to, k, n]) =>
                "<p>" +
                t("Week ", "Hafta ") +
                w +
                " · " +
                f +
                " → " +
                to +
                " · SKU " +
                k +
                " · " +
                n +
                t(" units", " adet") +
                "</p>",
            )
            .join("")
        : t("No available transfer", "Uygun transfer yok");
    }
    function run() {
      const start = performance.now();
      const q = $("#nxq").value.toLowerCase();
      $("#nxdecision").textContent = "";
      $("#nxaccept").disabled = true;
      $("#nxlines").replaceChildren();
      $("#nxdetails").replaceChildren();
      $("#nxdata").replaceChildren();
      if (
        !/risk|kay[bı]|loss/.test(q) ||
        !/12\s*(?:haft|week)/.test(q) ||
        !$("#nxrate").checkValidity()
      ) {
        state.textContent = t(
          "Use the 12-week risk scenario and a nonnegative cost.",
          "12 haftalık risk senaryosunu ve geçerli bir maliyeti girin.",
        );
        return;
      }
      const result = db.exec(
        "SELECT store,city,SUM(demand),SUM(sales),SUM(demand-sales) AS gap,ROUND(100.0*SUM(used)/SUM(cap),1),SUM(received) FROM plans GROUP BY store,city HAVING gap>0 ORDER BY gap DESC,store LIMIT 20",
      )[0].values;
      const headers = t(
        "Store|City|Demand|Expected sales|Shortfall|Usage %|Inbound",
        "Mağaza|Şehir|Talep|Beklenen satış|Açık|Kullanım %|Transfer",
      );
      $("#nxdata").innerHTML =
        "<table><thead><tr>" +
        headers
          .split("|")
          .map((h) => "<th>" + h + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        result
          .map(
            ([id, ...row]) =>
              '<tr><td><button data-store="' +
              id +
              '">' +
              id +
              "</button></td>" +
              row.map((x) => "<td>" + x + "</td>").join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>";
      state.textContent =
        t("Largest 20 residual gaps", "En yüksek 20 kalan açık") +
        " · SQLite " +
        (performance.now() - start).toFixed(2) +
        " ms";
      for (const b of document.querySelectorAll("[data-store]"))
        b.onclick = () => open(Number(b.dataset.store));
      open((result.find((x) => x[6] > 0) || result[0])[0]);
    }
    $("#nxaccept").onclick = () => {
      if (!selection.length) return;
      const a = document.createElement("a");
      a.download = "nexus-" + pick + ".csv";
      a.href = URL.createObjectURL(
        new Blob([
          "week,from,to,sku,units,estimated_cost\n" +
            selection
              .map(
                (row) =>
                  row.join(",") +
                  "," +
                  (row[4] * Number($("#nxrate").value)).toFixed(2),
              )
              .join("\n"),
        ]),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      $("#nxdecision").textContent = t(
        "Local review completed. No shipment sent.",
        "Yerel inceleme tamamlandı. Sevkiyat yapılmadı.",
      );
    };
    $("#nxrun").onclick = run;
    $("#nxq").oninput = $("#nxrate").oninput = () => {
      $("#nxaccept").disabled = true;
      state.textContent = t(
        "Run the updated scenario",
        "Güncel senaryoyu çalıştırın",
      );
    };
    run();
  } catch (e) {
    state.textContent = t("Data unavailable", "Veri okunamadı");
    console.error(e);
  }
})();
