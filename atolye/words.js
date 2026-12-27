import { recognize, upload } from "./vision.js";
export function words(ctx) {
  const {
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
    listen,
    cleanup,
  } = ctx;
  const lines = (s) =>
    s
      .split(/[\n!?]+|\.\s+/)
      .map((x) => x.trim())
      .filter(Boolean);
  const field = (label, text) => ["text", label, text, "area"];
  const money = (s) =>
    Number(s.replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", "."));
  if (id === 21 || id === 33) {
    const menu = id === 21;
    const ui = mount(
      "Örnek metni değiştir veya bir görselden yerel OCR ile oku. Hatalı satırları elle düzelt.",
      menu
        ? [
            field(
              "Yemek, fiyat ve etiket",
              "Mercimek çorbası 95 TL vejetaryen\nMantı 250 TL süt gluten\nSalata 125 TL vejetaryen\nKöfte 320 TL",
            ),
            ["cash", "Bütçe (₺)", 300],
            ["filter", "Filtre", ["Tümü", "Vejetaryen"]],
          ]
        : [
            field(
              "Belge metni",
              "Firma: Örnek AŞ\nFatura No: TR-123\nTarih: 15.04.2026\nAra toplam: 1000,00\nKDV: 200,00\nGenel toplam: 1200,00",
            ),
          ],
      (v) => {
        if (menu) {
          const options = v.text
            .split("\n")
            .map((x) => x.match(/^(.+?)\s+(\d+[.,]?\d*)\s*(?:TL|₺)?(.*)$/i))
            .filter(
              (x) =>
                x &&
                money(x[2]) <= v.cash &&
                (v.filter === "Tümü" || /vejetaryen/i.test(x[3])),
            )
            .sort((a, b) => money(a[2]) - money(b[2]));
          let left = v.cash;
          const choice = [];
          for (const [, dish, c] of options)
            if (money(c) <= left) {
              left -= money(c);
              choice.push(dish);
            }
          return (
            tiles(
              options.map(([, name, c, t]) => [
                name,
                price(money(c)) + " · " + t,
              ]),
            ) +
            note(
              "En çok çeşit · " +
                esc(choice.join(" + ") || "Uygun satır yok") +
                " · " +
                price(v.cash - left),
            ) +
            warn(
              "Etiketler yalnızca yazılı metinden gelir. Alerjenleri işletmeden doğrula.",
            )
          );
        }
        const pairs = v.text
          .split("\n")
          .map((x) => x.match(/^(.+?)\s*[:=]\s*(.+)$/))
          .filter(Boolean)
          .map((x) => [x[1], x[2]]);
        const values = ["ara toplam", "kdv", "genel toplam"].map((k) =>
          money(pairs.find(([n]) => norm(n) === k)?.[1] || "NaN"),
        );
        return (
          tiles(pairs) +
          (!values.every(Number.isFinite)
            ? warn("Tutar alanlarını ‘Alan: değer’ biçiminde gir.")
            : Math.abs(values[0] + values[1] - values[2]) < 0.005
              ? note("Tutar kontrolü geçti.")
              : warn("Ara toplam ve KDV, genel toplamla uyuşmuyor."))
        );
      },
    );
    upload(ctx, (img) => {
      const c = document.createElement("canvas");
      c.width = Math.min(1800, img.videoWidth || img.naturalWidth);
      c.height = Math.min(
        2400,
        (c.width * (img.videoHeight || img.naturalHeight)) /
          (img.videoWidth || img.naturalWidth),
      );
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      el("msg", "OCR çalışıyor…");
      recognize(c)
        .then((r) => {
          if (ui.active()) {
            q("text").value = r.text;
            el("msg", "Güven puanı · " + r.confidence + "/100");
            ui.update();
          }
        })
        .catch(() => {
          if (ui.active()) el("msg", "Metni elle gir.");
        });
    });
  }
  if (id === 22) {
    const recipes = [
      [
        "Menemen",
        ["yumurta", "domates", "biber"],
        "Sebzeleri doğra, tavada yumuşat, yumurtaları ekle.",
        55,
      ],
      [
        "Salata",
        ["domates", "salatalık", "limon"],
        "Sebzeleri doğra ve limonla karıştır.",
        42,
      ],
      [
        "Yoğurtlu makarna",
        ["makarna", "yoğurt", "sarımsak"],
        "Makarnayı haşla ve sarımsaklı yoğurtla birleştir.",
        48,
      ],
    ];
    let timer;
    mount(
      "Üç örnek tarifi mevcut malzeme oranına göre eşleştirir. Fiyatlar temsili.",
      [
        ["have", "Malzemeler", "domates, yumurta"],
        ["portion", "Kişi", 2, 1, 20],
        ["mins", "Sayaç (dakika)", 5, 1, 90],
      ],
      (v) => {
        const have = v.have.split(",").map(norm);
        return tiles(
          recipes
            .map(([name, need, steps, cost]) => {
              const miss = need.filter((x) => !have.includes(x));
              return [name, miss, steps, cost];
            })
            .sort((a, b) => a[1].length - b[1].length)
            .map(([name, miss, steps, cost]) => [
              name + " · " + price(cost * v.portion),
              steps + " Eksik · " + (miss.join(", ") || "Yok"),
            ]),
        );
      },
      btn("timer", "Sayacı başlat") + "<strong id='time'></strong>",
    );
    q("timer").onclick = () => {
      clearInterval(timer);
      let end = Date.now() + 60000 * Number(q("mins").value);
      timer = setInterval(() => {
        const n = Math.ceil((end - Date.now()) / 1000);
        el("time", n > 0 ? n + " sn" : "Süre doldu");
        if (n <= 0) clearInterval(timer);
      }, 300);
    };
    cleanup(() => clearInterval(timer));
  }
  if (id === 23)
    mount(
      "Her satır bir yorum. Konu ve olumsuz kelime eşleşmeleriyle yaklaşık analiz.",
      [
        field(
          "İzinli veya örnek yorumlar",
          "Servis çok yavaş\nKebap lezzetli\nFiyat pahalı\nYemek soğuk geldi\nPersonel ilgili",
        ),
      ],
      (v) => {
        const reviews = lines(v.text).map(norm),
          bad = (s) => /yavaş|soğuk|kötü|pahalı|geç|ilgisiz|bayat/.test(s);
        const groups = [
          ["Servis", /servis|personel|garson/],
          ["Fiyat", /fiyat|pahalı|ucuz/],
          ["Yemek", /yemek|lezzet|kebap|tatlı/],
        ]
          .map(([k, r]) => {
            const rows = reviews.filter((s) => r.test(s));
            return [k, rows.length, rows.filter(bad).length];
          })
          .sort((a, b) => b[2] - a[2]);
        return (
          stats(
            ["Yorum", reviews.length],
            ["Olumsuz sinyal", reviews.filter(bad).length],
          ) +
          tiles(groups.map(([k, n, b]) => [k, b + " / " + n + " şikâyet"])) +
          note(
            groups[0][2]
              ? "Yanıt taslağı · " +
                  groups[0][0] +
                  " hakkındaki geri bildiriminiz için teşekkürler. Ziyaret zamanını özelden paylaşabilir misiniz?"
              : "Belirgin şikâyet yok.",
          )
        );
      },
    );
  if (id >= 24 && id <= 28) {
    const data = [
      "Zeynep cuma günü raporu hazırlayacak. Mehmet testleri bitirecek. Karar: pilot pazartesi başlıyor.",
      "Merhaba. Siparişim gelmedi, iade istiyorum. Kayıt oluşturdum. Teşekkürler.",
      "Could you help me",
      "Yarın saat 14.00 raporu gönder",
      "Bugün yapay zekâ konuşuyoruz. Ajanlar araç çağırabilir. Ajanlar için test hazırladık. Model maliyetleri token sayısına bağlı.",
    ];
    const extra =
      id === 26
        ? [["target", "Hedef ifade", "Could you help me please"]]
        : id === 28
          ? [["term", "Konu", "ajan"]]
          : [];
    let tasks = [];
    const ui = mount(
      "Metin tabanlı kurallar · Mikrofon isteğe bağlı. Yalnız izinli konuşma kullan. Ses tanıma tarayıcı desteğine bağlı.",
      [field("Metin veya konuşma", data[id - 24]), ...extra],
      (v) => {
        const s = norm(v.text),
          rows = lines(v.text);
        if (id === 24)
          return (
            note(
              "Özet · " +
                esc(
                  rows
                    .filter((x) => /karar|hedef|öncelik/i.test(x))
                    .concat(rows)[0] || "",
                ),
            ) +
            tiles(
              rows
                .filter((x) => /acak|ecek|yapmalı|görev/i.test(x))
                .map((x) => [x.split(" ")[0] + " · olası sorumlu", x]),
            )
          );
        if (id === 25)
          return (
            stats([
              "Talep",
              /iade/.test(s)
                ? "İade"
                : /şikayet|şikâyet/.test(s)
                  ? "Şikâyet"
                  : /sipariş/.test(s)
                    ? "Sipariş"
                    : "Belirsiz",
            ]) +
            tiles(
              [
                ["Karşılama", /merhaba|hoş geldiniz/],
                ["Çözüm adımı", /kayıt|çözüm|ilettim/],
                ["Kapanış", /teşekkür|iyi günler/],
              ].map(([k, r]) => [
                k,
                r.test(s) ? "Bulundu" : "Eksik",
                r.test(s) ? "on" : "hot",
              ]),
            )
          );
        if (id === 26) {
          const clean = (x) => x.toLowerCase().match(/[a-z']+/g) || [],
            a = clean(v.target),
            b = clean(v.text);
          const missed = a.filter((x, i) => x !== b[i]);
          return (
            stats([
              "Sıralı kelime uyumu",
              Math.round(
                ((a.length - missed.length) / Math.max(1, a.length, b.length)) *
                  100,
              ) + "%",
            ]) +
            note(
              "Tekrar çalış · " +
                esc(missed.join(", ") || "Ek kelimeleri kontrol et"),
            ) +
            note("Sesletim puanı değildir. Tanınan sözcükleri karşılaştırır.")
          );
        }
        if (id === 27)
          return (
            note(
              "Zaman ifadesi · " +
                esc(
                  s.match(
                    /(?:yarın|bugün)?\s*(?:saat\s*)?\d{1,2}[:.]\d{2}/,
                  )?.[0] || "Belirtilmedi",
                ),
            ) + tiles(tasks.map((x, i) => ["Görev " + (i + 1), x]))
          );
        return (
          note("Kısa özet · " + esc(rows.slice(0, 2).join(". "))) +
          tiles(
            rows
              .map((x, i) => [i + 1, x])
              .filter((x) => norm(x[1]).includes(norm(v.term)))
              .map(([i, x]) => ["Bölüm " + i, x]),
          )
        );
      },
      btn("speak", "Mikrofondan al", "primary") +
        (id === 27
          ? btn("add", "Göreve dönüştür")
          : id === 26
            ? btn("hear", "Hedefi dinle")
            : ""),
    );
    q("speak").onclick = () => listen("text", id === 26 ? "en-US" : "tr-TR");
    if (id === 27)
      q("add").onclick = () => {
        const x = q("text").value.trim();
        if (x && !tasks.includes(x)) tasks.push(x);
        ui.update();
      };
    if (id === 26)
      q("hear").onclick = () => {
        if (!window.speechSynthesis)
          return el("msg", "Seslendirme desteklenmiyor.");
        const x = new SpeechSynthesisUtterance(q("target").value);
        x.lang = "en-US";
        speechSynthesis.speak(x);
      };
  }
  if (id === 34)
    mount(
      "Örnek tutarlarla teklif taslağı. Tarayıcının yazdır menüsünden PDF kaydedebilirsin.",
      [
        field("Kalem, adet, birim fiyat", "Kurulum, 1, 5000\nEğitim, 3, 1200"),
        ["discount", "İndirim (%)", 5, 0, 100],
        ["tax", "Vergi varsayımı (%)", 20, 0, 100],
      ],
      (v) => {
        const rows = v.text
          .trim()
          .split("\n")
          .map((x) => x.split(","));
        if (
          rows.some(
            (x) =>
              x.length !== 3 ||
              !x[0].trim() ||
              !x
                .slice(1)
                .every((n) => n.trim() && Number.isFinite(+n) && +n >= 0),
          )
        )
          return warn("Her satıra ad, adet ve fiyat gir.");
        const sub =
          rows.reduce((s, [, n, c]) => s + n * c, 0) * (1 - v.discount / 100);
        return (
          tiles(rows.map(([k, n, c]) => [k, price(n * c)])) +
          stats(
            ["İndirimli", price(sub)],
            ["Vergi", price((sub * v.tax) / 100)],
            ["Toplam", price(sub * (1 + v.tax / 100))],
          )
        );
      },
      btn("print", "Yazdır / PDF"),
    );
  if (id === 34) q("print").onclick = () => window.print();
  if (id === 35)
    mount(
      "Tek vardiya / gün · En az görev alan uygun kişiyi seçer. Ardışık gün görevi vermez.",
      [
        field("İsim, izinli gün numaraları", "Deniz, 1 2\nAyşe, 4\nAli, 5 6"),
        ["days", "Gün", 7, 1, 31],
        ["limit", "Kişi başı üst sınır", 3, 1, 31],
      ],
      (v) => {
        const people = v.text
          .split("\n")
          .map((x) => x.split(","))
          .filter((x) => x[0].trim())
          .map(([name, d = ""]) => ({
            name: name.trim(),
            off: d.split(" ").map(Number),
            n: 0,
          }));
        let last = "";
        const plan = Array.from({ length: v.days }, (_, i) => {
          const who = people
            .filter(
              (x) => x.name !== last && x.n < v.limit && !x.off.includes(i + 1),
            )
            .sort((a, b) => a.n - b.n)[0];
          if (who) who.n++;
          last = who?.name;
          return [i + 1 + ". gün", last || "Açık vardiya", who ? "" : "hot"];
        });
        return tiles(plan) + tiles(people.map((x) => [x.name, x.n + " görev"]));
      },
    );
}
