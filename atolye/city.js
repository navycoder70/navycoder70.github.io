export function city({
  id,
  q,
  el,
  esc,
  norm,
  fmt,
  price,
  stats,
  note,
  warn,
  tiles,
  btn,
  link,
  mount,
}) {
  const demo =
    "Temsili şehir verisi. Süre, ücret ve güzergâhlar örnektir. Gerçek yolculuk için kullanma.";
  const clock = (m) =>
    [Math.floor(m / 60), m % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
  const timeline = (rows) =>
    rows
      .map(
        ([a, b, c, d]) =>
          '<div class="stop"><b>' +
          esc(a) +
          "</b><div>" +
          esc(b) +
          "<small>" +
          esc(c) +
          "</small></div><strong>" +
          esc(d) +
          "</strong></div>",
      )
      .join("");
  const cities = ["Bursa", "Eskişehir", "İstanbul", "Gaziantep", "Bolu"];
  const places = [
    ["Koza Han", "Ulu Cami", "İskender", "Kültürpark", "Kent Müzesi"],
    ["Odunpazarı", "Kurşunlu", "Çibörek", "Porsuk", "Cam Müzesi"],
    ["Galata", "Sultanahmet", "Balık ekmek", "Gülhane", "Pera Müzesi"],
    ["Bakırcılar", "Kale", "Kebap", "Dülük", "Zeugma"],
    ["Çarşı", "Taşhan", "Kahvaltı", "Abant", "Bolu Müzesi"],
  ];
  const town = ["town", "Şehir", cities],
    budget = ["budget", "Toplam bütçe (₺)", 3000, 0],
    people = ["people", "Kişi", 2, 1, 20];
  const sky = ["sky", "Koşullar", ["Açık", "Yağmur", "Ulaşım aksıyor"]];
  function map(names) {
    let coords = names.map((_, i) => [
      52 + i * (508 / Math.max(1, names.length - 1)),
      i % 2 ? 116 : 45,
    ]);
    return (
      '<svg viewBox="0 0 620 170" role="img" aria-label="Şematik rota"><defs><pattern id="street" width="72" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-23)"><rect width="66" height="42" rx="6" fill="#dce8db"/></pattern></defs><rect width="620" height="170" fill="url(#street)"/><path d="M220 -10 Q230 95 370 90 T550 190" stroke="#afdadf" stroke-width="18" fill="none"/><polyline stroke="#16665b" stroke-width="5" fill="none" points="' +
      coords.join(" ") +
      '"/>' +
      coords
        .map(
          ([x, y], i) =>
            '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="13" fill="#174b44"/><text x="' +
            x +
            '" y="' +
            (y + 5) +
            '" fill="white" text-anchor="middle">' +
            (i + 1) +
            '</text><text x="' +
            x +
            '" y="' +
            (y + (i % 2 ? 30 : -20)) +
            '" font-size="12" text-anchor="middle">' +
            esc(names[i].slice(0, 15)) +
            "</text>",
        )
        .join("") +
      "</svg>"
    );
  }
  if (id === 0 || id === 20) {
    let alt = 0;
    const inputs = [
      town,
      budget,
      people,
      ["start", "Başlangıç saati", 9, 0, 22],
      ["end", "Dönüş saati", 21, 1, 23],
      sky,
      ["interest", "Öncelik", ["Tarih", "Lezzet", "Doğa"]],
      ["mode", "Ulaşım", ["Toplu taşıma", "Yürüyüş", "Taksi"]],
      ["base", "Buluşma", "Otogar"],
    ];
    if (id === 0)
      inputs.unshift([
        "query",
        "İsteğini yaz ve ‘Metni uygula’ düğmesine bas",
        "Eşimle Bursa’da 09.00–21.00 arası 3.000 TL bütçeyle İskender yemek ve tarihi yerleri gezmek istiyoruz.",
        "area",
      ]);
    const ui = mount(
      demo +
        " Saat ve bütçeye sığan duraklar öncelik sırasına göre seçilir. Şema ölçekli değildir.",
      inputs,
      (v) => {
        if (v.start >= v.end)
          return warn("Dönüş saati başlangıçtan sonra olmalı.");
        const [a, b, food, park, museum] = places[cities.indexOf(v.town)];
        let mins = v.start * 60,
          left = v.budget;
        const ride =
          { Yürüyüş: 60, Taksi: 18, "Toplu taşıma": 35 }[v.mode] +
          (v.sky === "Ulaşım aksıyor" ? 25 : v.sky === "Yağmur" ? 10 : 0);
        const fee =
          v.mode === "Taksi"
            ? 240 * Math.ceil(v.people / 4)
            : v.mode === "Yürüyüş"
              ? 0
              : 35 * v.people;
        if (2 * fee > left || mins + 2 * ride + 40 > v.end * 60)
          return warn(
            "Gidiş ve dönüş için süre veya bütçe yetmiyor. Ulaşımı değiştir.",
          );
        const stops = [],
          route = [v.base];
        function add(title, time, cost, detail) {
          stops.push([
            clock(mins),
            title,
            detail + " · " + time + " dk",
            price(cost),
          ]);
          left -= cost;
          mins += time;
        }
        add("Merkeze geçiş", ride, fee, v.mode);
        const options = [
          [alt % 2 ? b : a, 65, 0, "Tarih"],
          [
            food + (alt % 2 ? " · Esnaf lokantası" : " · Çarşı"),
            60,
            alt % 2 ? 240 : 340,
            "Lezzet",
          ],
          [park, 70, 0, "Doğa"],
          [museum, 75, 110, "Tarih"],
          ["Kahve molası", 40, 85, "Lezzet"],
          ["Yerel pazar", 45, 0, "Gezi"],
        ];
        options.sort(
          (x, y) => Number(y[3] === v.interest) - Number(x[3] === v.interest),
        );
        for (const [name, duration, cost, theme] of options) {
          if (
            (v.sky === "Yağmur" && theme === "Doğa") ||
            left < fee + cost * v.people ||
            mins + duration + ride + 10 > v.end * 60
          )
            continue;
          route.push(name);
          add(
            name,
            duration + 10,
            cost * v.people,
            theme + " · 10 dk geçiş dahil",
          );
        }
        if (route.length === 1)
          return warn("Gidiş dönüşten sonra etkinlik için zaman kalmıyor.");
        route.push(v.base);
        add(v.base + " dönüşü", ride, fee, v.mode);
        return (
          stats(
            ["Planlanan", price(v.budget - left)],
            ["Kalan", price(left)],
            ["Varış", clock(mins)],
            ["Durak", route.length - 2],
          ) +
          map(route) +
          timeline(stops) +
          note(
            "Rota şeması · " +
              esc(v.town) +
              " · " +
              link(13) +
              " / " +
              link(19),
          )
        );
      },
      (id === 0 ? btn("apply", "Metni uygula", "primary") : "") +
        btn("alt", "Alternatif durak") +
        btn("rain", "Yağmur başladı"),
    );
    q("alt").onclick = () => {
      alt++;
      ui.update();
    };
    q("rain").onclick = () => {
      q("sky").value = "Yağmur";
      ui.update();
    };
    if (!id)
      q("apply").onclick = () => {
        let s = norm(q("query").value);
        const city = cities.find((c) => s.includes(norm(c)));
        if (city) q("town").value = city;
        const times = [...s.matchAll(/\b([01]?\d|2[0-3])[.:]00\b/g)];
        if (times.length > 1) {
          q("start").value = +times[0][1];
          q("end").value = +times[1][1];
        }
        const money = s.match(/([\d.]+)\s*(tl|₺|lira)/);
        if (money) q("budget").value = money[1].replaceAll(".", "");
        const n = s.match(/(\d+)\s*kişi/);
        q("people").value = n ? n[1] : /eşim|iki kişi/.test(s) ? 2 : 1;
        q("interest").value = s.includes("tarih")
          ? "Tarih"
          : /park|doğa/.test(s)
            ? "Doğa"
            : "Lezzet";
        q("mode").value = s.includes("taksi")
          ? "Taksi"
          : s.includes("yürü")
            ? "Yürüyüş"
            : "Toplu taşıma";
        q("sky").value = s.includes("yağmur") ? "Yağmur" : "Açık";
        el(
          "msg",
          "Anahtar sözcükler uygulandı. Şehri, tam saatleri ve bütçeyi kontrol et.",
        );
        ui.update();
      };
  }
  if (id === 13 || id === 17) {
    const names = ["Gar", "Meydan", "Park", "Müze", "Odunpazarı"];
    const ui = mount(
      demo +
        " Bağlantılar üzerinde en düşük toplam ağırlığı Dijkstra algoritmasıyla bulur.",
      [
        ["from", "Başlangıç", names],
        ["to", "Hedef", [...names].reverse()],
        ["opt", "Öncelik", ["Süre", "Ücret", "Yürüme"]],
        ["lift", "Meydan asansörü", ["Açık", "Arızalı"]],
        ["access", "Basamaksız", id === 17 ? ["Evet"] : ["Hayır", "Evet"]],
      ],
      (v) => {
        let graph = [
          [0, 1, 8, 20, 30, "Tramvay", v.lift === "Açık"],
          [1, 4, 9, 15, 80, "Metro", v.lift === "Açık"],
          [0, 2, 13, 10, 20, "Otobüs", true],
          [2, 3, 6, 0, 350, "Rampa", true],
          [3, 4, 7, 0, 410, "Yaya", true],
          [0, 4, 14, 180, 10, "Taksi", false],
          [1, 3, 5, 0, 210, "Merdiven", false],
        ];
        let start = names.indexOf(v.from),
          target = names.indexOf(v.to),
          cost = names.map(() => Infinity),
          seen = new Set(),
          routes = names.map(() => []);
        cost[start] = 0;
        for (let k = 0; k < 5; k++) {
          const u = names
            .map((_, i) => i)
            .filter((i) => !seen.has(i))
            .sort((a, b) => cost[a] - cost[b])[0];
          seen.add(u);
          for (const [a, b, m, f, w, mode, ok] of graph) {
            if ((!ok && v.access === "Evet") || (u !== a && u !== b)) continue;
            const dest = a === u ? b : a,
              x = cost[u] + { Süre: m, Ücret: f, Yürüme: w }[v.opt];
            if (x < cost[dest]) {
              cost[dest] = x;
              routes[dest] = routes[u].concat([[dest, m, f, w, mode]]);
            }
          }
        }
        const route = routes[target],
          sum = (i) => route.reduce((a, r) => a + r[i], 0);
        return (
          stats(
            ["Süre", sum(1) + " dk"],
            ["Ücret", price(sum(2))],
            ["Yürüme", sum(3) + " m"],
          ) +
          map([v.from, ...route.map((r) => names[r[0]])]) +
          timeline(
            route.map(([d, m, f, w, type], i) => [
              i + 1,
              names[d],
              type + " · " + w + " m · " + price(f),
              m + " dk",
            ]),
          ) +
          note("Örnek ağ · Eskişehir · Durak erişimi sahada doğrulanmadı.")
        );
      },
    );
  }
  if (id === 14)
    mount(
      demo + " Sabah ve akşam zirveleri için iki çan eğrisi kullanılır.",
      [
        ["hour", "Hareket saati", 8, 0, 23],
        sky,
        ["day", "Gün", ["Hafta içi", "Tatil"]],
      ],
      (v) => {
        const load = (h) =>
          Math.min(
            100,
            Math.round(
              18 +
                (v.day === "Tatil" ? 20 : 62) *
                  (Math.exp(-((h - 8) ** 2) / 5) +
                    Math.exp(-((h - 18) ** 2) / 6)) +
                (v.sky === "Açık" ? 0 : 18),
            ),
          );
        return (
          stats(
            ["Yoğunluk", load(v.hour) + "%"],
            ["Merkez", Math.round(16 + load(v.hour) * 0.6) + " dk"],
            ["Çevre yolu", Math.round(32 + load(v.hour) * 0.25) + " dk"],
          ) +
          tiles(
            Array.from({ length: 12 }, (_, i) => {
              let h = (v.hour + i) % 24;
              return [
                clock(h * 60),
                load(h) + "%",
                load(h) > 65 ? "hot" : "on",
              ];
            }),
          )
        );
      },
    );
  if (id === 15)
    mount(
      demo + " Kira ve yol süresi kesin sınırdır.",
      [
        ["rent", "Kira üst sınırı", 29000],
        ["minutes", "En fazla dakika", 40, 0, 180],
        ["pref", "Öncelik", ["Sessizlik", "Park", "Metro"]],
      ],
      (v) => {
        const r = [
          ["Çınar", 22000, 36, 9, 6, 4],
          ["Ada", 28000, 24, 6, 8, 9],
          ["Koru", 24000, 38, 8, 10, 6],
          ["Yalı", 31000, 18, 4, 6, 10],
        ];
        const i = ["Sessizlik", "Park", "Metro"].indexOf(v.pref) + 3;
        const match = r
          .filter((x) => x[1] <= v.rent && x[2] <= v.minutes)
          .sort((a, b) => b[i] - a[i]);
        return match.length
          ? tiles(
              match.map((x) => [
                x[0] + " · " + x[i] + "/10",
                price(x[1]) + " · " + x[2] + " dk",
              ]),
            )
          : warn("Sınırları karşılayan mahalle yok.");
      },
    );
  if (id === 16)
    mount(
      demo +
        " Eşit aralıklı, uyumlu örnek istasyonlar. Tahmini tüketim sabittir.",
      [
        ["km", "Yol (km)", 500, 1, 2000],
        ["battery", "Batarya (kWh)", 60, 10, 150],
        ["usage", "kWh / 100 km", 19, 5, 60],
        ["cost", "₺ / kWh", 9, 0, 100, 0.1],
        ["plug", "Soket", ["CCS", "AC"]],
      ],
      (v) => {
        let range = Math.floor((v.battery * 0.8 * 100) / v.usage),
          gap = v.plug === "AC" ? 70 : 100,
          leg = Math.floor(range / gap) * gap;
        if (!leg && v.km > range)
          return warn("İlk uyumlu istasyona erişilemiyor.");
        let n = v.km <= range ? 0 : Math.ceil((v.km - range) / leg);
        return (
          stats(
            ["%80 kapasiteyle", range + " km"],
            ["Mola", n],
            ["Enerji eşdeğeri", price((v.km * v.usage * v.cost) / 100)],
          ) +
          tiles(
            Array.from({ length: n }, (_, i) => [
              (i + 1) * leg + " km",
              v.plug + " · Örnek istasyon",
            ]),
          )
        );
      },
    );
  if (id === 18) {
    const items = [
      "Su",
      "Gıda",
      "Belge kopyaları",
      "Giysi",
      "Hijyen",
      "Fener",
      "Kişisel ihtiyaçlar",
    ];
    mount(
      "Hazırlık alıştırması · Kaynak bağlantıları 27.12.2026 tarihinde kontrol edildi. Canlı afet bilgisi veya rota sağlamaz.",
      [],
      () =>
        '<div class="checks">' +
        items
          .map((x, i) => '<label><input type="checkbox"> ' + x + "</label>")
          .join("") +
        '</div><progress max="7" value="0"></progress><p id="done"></p><p><a href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-baskanligi">e-Devlet · AFAD toplanma alanı sorgulama</a></p><a href="https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali">AFAD · Çanta rehberi</a>',
    );
    const checks = [...document.querySelectorAll(".checks input")];
    function count() {
      let n = checks.filter((x) => x.checked).length;
      document.querySelector("progress").value = n;
      el("done", n + " / 7 başlık işaretli");
    }
    checks.forEach((x) => (x.onchange = count));
    count();
  }
  if (id === 19)
    mount(
      "Kurgusal mekân verisi · 27.12.2026 tarihli örnek küme. Google yorumu kullanılmaz.",
      [
        town,
        budget,
        people,
        ["weight", "Öncelik", ["Lezzet", "Servis", "Fiyat"]],
      ],
      (v) => {
        const i = ["Lezzet", "Servis", "Fiyat"].indexOf(v.weight);
        const r = [
          ["Çınar Sofrası", 420, 9, 7],
          ["Sokak Fırını", 210, 7, 8],
          ["Han Mutfağı", 350, 8, 9],
        ]
          .filter((a) => a[1] * v.people <= v.budget)
          .map(([name, c, l, s]) => {
            const scores = [l, s, Math.round((500 - c) / 40)],
              score = (scores.reduce((x, y) => x + y, 0) + 2 * scores[i]) / 5;
            return [name, c, score, l, s];
          })
          .sort((a, b) => b[2] - a[2]);
        return r.length
          ? timeline(
              r.map(([n, c, k, l, s]) => [
                fmt(k) + "/10",
                n + " · " + places[cities.indexOf(v.town)][2],
                "10 örnek değerlendirme · Lezzet " +
                  l +
                  "/10 · Servis " +
                  s +
                  "/10",
                price(c * v.people),
              ]),
            ) +
              note(
                "Seçilen ölçüt üç kat ağırlıklı. " +
                  link(23) +
                  " ile kendi yorumlarını incele.",
              )
          : warn("Kişi başı bütçeye uygun örnek yok.");
      },
    );
}
