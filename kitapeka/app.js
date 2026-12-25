import { $, t, esc, download } from "./common.js";
const [books, results] = await Promise.all(
  ["books", "results"].map((k) => fetch(k + ".json").then((r) => r.json())),
);
const mean = (rows, k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
const unique = (rows, k) => [...new Set(rows.map((r) => r[k]))].sort();
for (const k of ["Year", "Genre"]) {
  const el = $("#" + k.toLowerCase());
  el.add(new Option(t("All", "Tümü") + " · " + k, ""));
  unique(books, k).forEach((x) => el.add(new Option(x, x)));
  el.onchange = render;
}
$("#search").placeholder = t("Author or title", "Yazar veya başlık");
$("#search").oninput = render;
function table(head, rows) {
  return (
    "<table>" +
    [head, ...rows]
      .map(
        (r, i) =>
          "<tr>" +
          r
            .map(
              (v) => "<td>" + (i ? esc(v) : "<b>" + esc(v) + "</b>") + "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>"
  );
}
function render() {
  const rows = books.filter(
    (b) =>
      (!$("#year").value || b.Year === $("#year").value * 1) &&
      (!$("#genre").value || b.Genre === $("#genre").value) &&
      (b.Name + " " + b.Author)
        .toLowerCase()
        .includes($("#search").value.toLowerCase()),
  );
  $("#csv").disabled = !rows.length;
  $("#cards").innerHTML = rows.length
    ? [
        [t("Book-years", "Kitap-yıl"), rows.length],
        [t("Distinct books", "Farklı kitap"), unique(rows, "book").length],
        [t("Rating", "Puan"), mean(rows, "User Rating").toFixed(2)],
        ["USD", mean(rows, "Price").toFixed(2)],
      ]
        .map(
          ([k, v]) =>
            "<section><small>" + k + "</small><b>" + v + "</b></section>",
        )
        .join("")
    : t("No results", "Sonuç bulunamadı");
  $("#bars").innerHTML = unique(rows, "Year")
    .map((y) => {
      const price = mean(
        rows.filter((r) => r.Year === y),
        "Price",
      );
      return (
        "<div>" +
        price.toFixed(1) +
        '<i style="height:' +
        Math.min(140, price * 8) +
        'px"></i>' +
        y +
        "</div>"
      );
    })
    .join("");
  $("#authors").replaceChildren();
  unique(rows, "Author")
    .map((a) => [a, rows.filter((x) => x.Author === a).length])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .forEach(([a, n]) => {
      const b = document.createElement("button");
      b.innerHTML = esc(a) + "<b>" + n + "</b>";
      b.onclick = () => {
        $("#search").value = a;
        render();
      };
      $("#authors").append(b);
    });
  const top = rows
    .slice()
    .sort((a, b) => b.Reviews - a.Reviews)
    .filter((r, i, list) => list.findIndex((x) => x.book === r.book) === i)
    .slice(0, 8);
  const fields = [
    "Name",
    "Author",
    "Year",
    "Reviews",
    "Price",
    "User Rating",
    "Genre",
  ];
  $("#top").innerHTML = table(
    fields,
    top.map((b) => fields.map((k) => b[k])),
  );
  $("#csv").onclick = () =>
    download(
      "kitapeka.csv",
      [
        fields.join(","),
        ...rows.map((r) =>
          fields
            .map((k) => '"' + String(r[k]).replaceAll('"', '""') + '"')
            .join(","),
        ),
      ].join("\n"),
    );
}
for (const k of ["price", "rating", "temporal"])
  $("#model").add(
    new Option(
      {
        price: t("Price", "Fiyat"),
        rating: t("Rating", "Puan"),
        temporal: t("Temporal price", "Zamansal fiyat"),
      }[k],
      k,
    ),
  );
$("#model").onchange = () => {
  $("#scores").innerHTML = table(
    ["Model", "MAE", "RMSE", "R²"],
    Object.entries(results[$("#model").value].scores).map(([k, s]) => [
      k,
      s.mae,
      s.rmse,
      s.r2,
    ]),
  );
};
render();
$("#model").onchange();
