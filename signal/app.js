import { $, layout, t } from "./shared.js";
import { transform } from "./logic.js";
layout(
  t("Clean a sales batch", "Satış verisini temizle"),
  t(
    "Paste up to 500 rows. Processing stays in this browser.",
    "500 satıra kadar veri yapıştır. İşlemler bu tarayıcıda yapılır.",
  ),
  '<div class="row"><h2>01 / CSV</h2><button id="sample">' +
    t("Restore sample", "Örneği yükle") +
    '</button></div><textarea aria-label="CSV" rows="9" maxlength="20000"></textarea><small>' +
    t(
      "ID · 1–12 uppercase letters or digits / Units · 0–999999",
      "Kod · 1–12 büyük Latin harfi veya rakam / Adet · 0–999999",
    ) +
    '</small><label for="k">' +
    t("Outlier threshold", "Aykırı değer eşiği") +
    ' × <output></output></label><input id="k" type="range" min="1" max="6" value="3"><p>' +
    t(
      "Flag deviations greater than k times the median absolute deviation, with a minimum scale of one unit.",
      "Medyan mutlak sapmanın en az 1 birim kabul edildiği ölçekte, medyandan k katın üzerinde uzaklaşan değerler işaretlenir.",
    ) +
    "</p>",
  "<h2>02 / " +
    t("Quality report", "Kalite raporu") +
    '</h2><div id="report" aria-live="polite"></div><button>' +
    t("Export accepted CSV", "Geçerli CSV indir") +
    " ↓</button>",
);
const sample = await (await fetch("sample.csv")).text();
function render() {
  const raw = $("textarea").value,
    k = +$("#k").value;
  $("output").value = k;
  const report = $("#report"),
    btn = $("aside button");
  btn.disabled = true;
  if (raw.trim().split("\n").length > 501) {
    report.textContent = t("Limit 500 rows", "Sınır 500 satır");
    return;
  }
  let r;
  try {
    r = transform(raw, k);
  } catch {
    report.textContent = t(
      "First row must be id,units",
      "İlk satır id,units olmalı",
    );
    return;
  }
  const max = Math.max(1, ...r.rows.map((x) => x[1]));
  report.innerHTML =
    '<div class="row"><div><div class="num">' +
    r.rows.length +
    "</div>" +
    t("Accepted", "Geçerli") +
    '</div><div><div class="num">' +
    r.rejected.length +
    "</div>" +
    t("Rejected", "Hatalı") +
    '</div><div><div class="num">' +
    r.units +
    "</div>" +
    t("Units", "Adet") +
    '</div></div><div class="chart">' +
    r.rows
      .slice(0, 40)
      .map(
        ([id, n]) =>
          '<i title="' +
          id +
          " · " +
          n +
          '" class="' +
          (r.flagged.includes(id) ? "hot" : "") +
          '" style="height:' +
          Math.max(2, (n / max) * 100) +
          '%"></i>',
      )
      .join("") +
    "</div><p>" +
    t("First 40 · Median", "İlk 40 · Medyan") +
    " " +
    r.median +
    " · MAD " +
    r.mad +
    "</p><p>" +
    t("Review (included)", "İncele (dahil)") +
    " · " +
    (r.flagged.join(", ") || "—") +
    "</p><pre>" +
    (r.rejected
      .map(
        ([n, reason]) =>
          "#" +
          n +
          " · " +
          (reason === "format"
            ? t("format", "biçim")
            : t("duplicate", "tekrar")),
      )
      .join("\n") || t("Clean batch", "Temiz veri")) +
    "</pre>";
  btn.disabled = !r.rows.length;
  btn.onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["id,units\n" + r.rows.join("\n")], { type: "text/csv" }),
    );
    a.download = "signal.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
$("article").oninput = render;
$("#sample").onclick = () => {
  $("textarea").value = sample;
  $("#k").value = 3;
  render();
};
$("#sample").click();
