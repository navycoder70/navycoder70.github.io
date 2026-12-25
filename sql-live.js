const live = document.querySelector("#sqlLive");
if (live) {
  const question = live.querySelector("input"),
    report = live.querySelector("output");
  let weeks = 0,
    outlet = false,
    prior = false,
    db;
  const engine = initSqlJs().then((SQL) => {
    db = new SQL.Database();
    db.run(
      "CREATE TABLE series(store TEXT,format TEXT,year INTEGER,week INTEGER,capacity INTEGER,sales INTEGER)",
    );
    const insert = db.prepare("INSERT INTO series VALUES (?,?,?,?,?,?)");
    for (const [name, kind, delta] of [
      ["Ankara", "Outlet", -2],
      ["İzmir", "Outlet", 2],
      ["Bursa", "Cadde", -3],
    ])
      for (const year of [2025, 2026])
        for (let w = 1; w <= 52; w++)
          insert.run([
            name,
            kind,
            year,
            w,
            150 + w + 5 * (year - 2025),
            200 + delta * w + 10 * (year - 2025),
          ]);
    insert.free();
    db.run("PRAGMA query_only=ON");
  });
  async function run() {
    const q = question.value.toLocaleLowerCase("tr");
    const period = q.match(/\b(\d+)\s*(?:hafta|week)/);
    const follow =
      /outlet|geçen yıl|last year|prior year|tüm mağaza|all store/.test(q);
    if (
      (period && (+period[1] > 52 || +period[1] < 2)) ||
      (!period && (!weeks || !follow)) ||
      (period && (!/kapasite|capacity/.test(q) || !/satış|sales/.test(q))) ||
      /aylık|monthly|son \d+ ay|yükselen satış|artan satış|düşen kapasite|falling capacity|rising sales/.test(
        q,
      )
    ) {
      report.textContent = t(
        "Which period? Ask about growing capacity and falling sales over 2–52 weeks.",
        "Kaç haftayı karşılaştıralım? 2–52 hafta için kapasitesi artıp satışları düşen mağazaları sorabilirsin.",
      );
      return;
    }
    if (period) {
      weeks = Number(period[1]);
      outlet = prior = false;
    }
    if (/outlet/.test(q)) outlet = true;
    if (/tüm mağaza|all store/.test(q)) outlet = false;
    if (/geçen yıl|last year|prior year/.test(q)) prior = true;
    try {
      await engine;
      const sql = `WITH totals AS (
SELECT store, year,
SUM(CASE week WHEN 52 THEN capacity WHEN $start THEN -capacity END) AS growth,
SUM(CASE week WHEN 52 THEN sales WHEN $start THEN -sales END) AS change,
SUM(sales) AS total
FROM series WHERE week >= $start AND ($outlet = 0 OR format = 'Outlet')
GROUP BY store, year)
SELECT a.store, a.growth, a.change, a.total,
CASE WHEN $prior THEN b.total END AS previous
FROM totals a JOIN totals b ON a.store=b.store AND b.year=2025
WHERE a.year=2026 AND a.growth>0 AND a.change<0 ORDER BY a.store`;
      const args = { $start: 53 - weeks, $outlet: +outlet, $prior: +prior };
      const start = performance.now(),
        result = db.exec(sql, args)[0]?.values || [],
        ms = performance.now() - start;
      const plan = db
        .exec("EXPLAIN QUERY PLAN " + sql, args)[0]
        .values.map((r) => r.at(-1))
        .join("\n");
      report.innerHTML =
        "<p>" +
        t("Weeks ", "Haftalar ") +
        args.$start +
        "–52 · " +
        (outlet ? "Outlet" : t("All stores", "Tümü")) +
        " · " +
        result.length +
        t(" stores", " mağaza") +
        " · " +
        ms.toLocaleString(tr ? "tr" : "en") +
        " ms</p>";
      for (const [name, growth, change, total, old] of result) {
        const max = Math.max(...result.flatMap((r) => r.slice(3)));
        report.innerHTML +=
          "<h3>" +
          name +
          " · " +
          t("Capacity", "Kapasite") +
          " +" +
          growth +
          " · " +
          t("Sales", "Satış") +
          " " +
          change +
          "</h3>" +
          [total, old]
            .map((value, i) =>
              value === null
                ? ""
                : "<p>" +
                  (2026 - i) +
                  ' <meter max="' +
                  max +
                  '" value="' +
                  value +
                  '"></meter> ' +
                  value +
                  "</p>",
            )
            .join("");
      }
      report.innerHTML +=
        "<details><summary>SQL · " +
        t("Execution plan", "Çalışma planı") +
        "</summary><pre></pre></details>";
      report.querySelector("pre").textContent =
        JSON.stringify(args) + "\n" + sql + "\n" + plan;
    } catch {
      report.textContent = t("SQLite unavailable", "SQLite yüklenemedi.");
    }
  }
  live.onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  live.querySelector("button[type=button]").onclick = () => {
    if (!weeks) {
      question.value = question.defaultValue;
      run();
    }
    question.value = t(
      "Only outlet stores and compare with last year",
      "Sadece outlet mağazalarını göster ve geçen yıl ile karşılaştır",
    );
    run();
  };
}
