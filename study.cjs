module.exports = (t, table, fmt, ev, link, live, gh) => {
  const ab = ev("ablation"),
    ext = { live };
  const block = (title, body) =>
      "<section><h2>" + title + "</h2>" + body + "</section>",
    p = (x) => "<p>" + x + "</p>";
  const study = block(
    t("Where did the reduction come from?", "Açığı hangi bileşen azalttı?"),
    p(
      t(
        "The 40,000 units are a weekly limit. Each method ships the original plan's volume in that week, ranging from 32,031 to 35,348.",
        "40.000 adet haftalık üst sınırdır. Her yöntem aynı haftanın ilk plandaki miktarını gönderir. Bu miktar 32.031 ile 35.348 adet arasında değişir.",
      ),
    ) +
      table(
        [t("Method", "Yöntem"), t("Unmet units", "Açık (adet)")],
        Object.values(ab.totals).map((x, i) => [
          [
            t("Equal", "Eşit"),
            t("104-week mean", "104 haftalık ortalama"),
            t("Same week last year", "Geçen yıl aynı hafta"),
            "LightGBM",
            "LightGBM + transfer",
            t("Perfect demand, no transfers", "Gerçek talep, transfer yok"),
            t(
              "Relaxed floor, not feasible",
              "Kısıtsız alt sınır, uygulanabilir değil",
            ),
          ][i],
          fmt(x),
        ]),
      ) +
      p(
        t(
          "Holding allocation fixed, LightGBM saved 97,473 units of shortfall versus seasonal naive. Transfers then saved another 305,475. The sequence matters. Perfect foresight alone cannot move excess stock between stores.",
          "Dağıtım kuralı sabitken LightGBM, geçen yılın aynı haftasına göre açığı 97.473 adet azalttı. Transfer eklemek 305.475 adet daha kazandırdı. Sıra önemli. Talebi tam bilmek, transfer kapalıysa fazla stoku başka mağazaya taşıyamıyor.",
        ),
      ) +
      link(
        ext.live + "/#studio",
        t("Compare two plans", "İki planı karşılaştır"),
      ) +
      " · " +
      link(
        gh + "denge-allocation/blob/main/ablation.mjs",
        t("Experiment code", "Deney kodu"),
      ),
  );
  return study;
};
