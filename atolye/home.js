import { classify } from "./vision.js";
const rooms = ["Salon", "Mutfak", "Yatak odası", "Çalışma odası"];
let state = rooms.map((n, i) => ({
    light: [80, 70, 0, 40][i],
    heat: 20 + i,
    plug: i !== 2,
    curtain: true,
    motion: i === 0,
  })),
  history = [];
const power = (r) => Math.round(r.light * 0.12 + (r.plug ? 65 : 0));
const save = () => (history = [...history.slice(-47), structuredClone(state)]);
save();
export function devices(ctx) {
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
  const sim =
    "Sanal sensörler · Cihaz kontrolü yalnızca bu sekmede gerçekleşir.";
  const plan = (s, active) =>
    '<div class="tiles">' +
    s
      .map(
        (r, i) =>
          '<div class="tile ' +
          (r.heat > 26 ? "hot" : r.light ? "on" : "") +
          '"><b>' +
          rooms[i] +
          "</b><h2>" +
          r.heat +
          ' °C</h2><progress max="100" value="' +
          r.light +
          '"></progress><p>Işık %' +
          r.light +
          " · " +
          power(r) +
          " W</p><small>Priz " +
          (r.plug ? "açık" : "kapalı") +
          " · Perde " +
          (r.curtain ? "açık" : "kapalı") +
          " · " +
          (r.motion ? "Hareket" : "Boş") +
          "</small></div>",
      )
      .join("") +
    "</div>";
  if (id === 8) {
    let report = "Komutu çalıştır veya bir oda seç.";
    const ui = mount(
      sim + " Türkçe komutları anahtar sözcüklerle eşler.",
      [
        ["command", "Komut", "Salondaki ışıkları yüzde 30'a indir", "area"],
        ["room", "Oda", rooms],
        ["dim", "Işık (%)", 50, 0, 100],
        ["heat", "Sıcaklık (°C)", 22, 10, 32],
      ],
      (v) =>
        note(esc(report)) +
        plan(state) +
        stats(
          ["Anlık güç", state.reduce((a, r) => a + power(r), 0) + " W"],
          [
            "Boş odalarda açık",
            state.filter((r) => !r.motion && power(r)).length,
          ],
        ) +
        link(12) +
        " · " +
        link(9),
      btn("exec", "Komutu çalıştır", "primary") +
        btn("mic", "Konuş") +
        btn("set", "Odaya uygula") +
        btn("plug", "Prizi değiştir") +
        btn("curtain", "Perdeyi değiştir") +
        btn("motion", "Hareket sensörü") +
        btn("exit", "Evden çıkıyorum"),
    );
    function act(type) {
      const v = ui.values(),
        s = norm(v.command),
        i = rooms.findIndex((r) => s.includes(norm(r).split(" ")[0])),
        r = state[type === "exec" && i >= 0 ? i : rooms.indexOf(v.room)];
      report = "Sanal cihaz güncellendi.";
      if (type === "exit" || (type === "exec" && /evden|çıkış/.test(s))) {
        state.forEach((x) =>
          Object.assign(x, {
            light: 0,
            plug: false,
            curtain: false,
            motion: false,
            heat: 18,
          }),
        );
        report = "Çıkış senaryosu tamamlandı.";
      } else if (type === "set") {
        r.light = v.dim;
        r.heat = v.heat;
      } else if (type !== "exec") r[type] = !r[type];
      else if (/gereksiz|tüket|harca/.test(s)) {
        report =
          rooms
            .filter((n, k) => !state[k].motion && power(state[k]))
            .join(", ") || "Boş odalarda tüketim yok.";
      } else if (/perde|priz/.test(s))
        r[s.includes("perde") ? "curtain" : "plug"] = !s.includes("kapat");
      else if (/ışık|lamba/.test(s))
        r.light = s.includes("kapat")
          ? 0
          : Math.min(100, Number(s.match(/\d+/)?.[0] ?? 100));
      else
        return el(
          "msg",
          "Örnek komutlar: ışıkları kapat, priz aç, gereksiz cihazları göster.",
        );
      el("msg", "");
      save();
      ui.update();
    }
    for (const k of ["exec", "set", "plug", "curtain", "exit", "motion"])
      q(k).onclick = () => act(k);
    q("mic").onclick = () => listen("command");
  }
  if (id === 12) {
    const ui = mount(
      sim + " YuvaAI ile aynı oda geçmişini kullanır.",
      [["frame", "Kayıt numarası", history.length, 1, history.length]],
      (v) =>
        plan(history[v.frame - 1]) +
        note("Geçmişte " + history.length + " durum var. " + link(8)),
      btn("record", "Bir saat simüle et") + btn("play", "Geçmişi oynat"),
    );
    q("record").onclick = () => {
      state.forEach((r, i) => {
        r.heat = Math.round(22 + 6 * Math.sin(i + history.length));
        r.motion = !r.motion;
        r.light = r.motion ? 70 : 0;
      });
      save();
      q("frame").max = history.length;
      q("frame").value = history.length;
      ui.update();
    };
    let timer;
    q("play").onclick = () => {
      clearInterval(timer);
      let i = 0;
      timer = setInterval(() => {
        q("frame").value = ++i;
        ui.update();
        if (i === history.length) clearInterval(timer);
      }, 400);
    };
    cleanup(() => clearInterval(timer));
  }
  if (id === 9)
    mount(
      "Doğrusal 30 günlük tahmin. Kullanıcı birim fiyatıyla hesaplanır.",
      [
        ["w", "Cihaz gücü (W)", 1500],
        ["time", "Saat / gün", 3, 0, 24, 0.5],
        ["cost", "₺ / kWh", 3, 0, 500, 0.01],
        ["last", "Önceki ay (kWh)", 100],
      ],
      (v) => {
        const day = (v.w * v.time) / 1000;
        return (
          stats(
            ["Günlük", fmt(day) + " kWh"],
            ["Ay", fmt(day * 30) + " kWh"],
            ["Tahmin", price(day * 30 * v.cost)],
            [
              "Günde 1 saat azaltınca",
              price((v.w * Math.min(1, v.time) * 30 * v.cost) / 1000) +
                " tasarruf",
            ],
          ) +
          (day * 30 > v.last * 1.2
            ? warn("Tahmin geçen aydan %20’den fazla yüksek.")
            : "")
        );
      },
    );
  if (id === 10) {
    const dose = (v) =>
      v.sky === "Yağmurlu"
        ? 0
        : Math.min(
            v.tank,
            Math.max(
              0,
              ({ Kaktüs: 20, Fesleğen: 65, Orkide: 40 }[v.kind] - v.moist) * 5,
            ),
          );
    const ui = mount(
      sim + " Deney katsayıları gerçek sulama önerisi değildir.",
      [
        ["kind", "Bitki", ["Fesleğen", "Kaktüs", "Orkide"]],
        ["moist", "Toprak nemi (%)", 32, 0, 100, 0.2],
        ["tank", "Depo (ml)", 800],
        ["sky", "Hava", ["Açık", "Yağmurlu"]],
      ],
      (v) =>
        stats(
          ["Planlanan", dose(v) + " ml"],
          ["Kalan", v.tank - dose(v) + " ml"],
        ),
      btn("pump", "Sanal pompayı çalıştır", "primary"),
    );
    q("pump").onclick = () => {
      const v = ui.values(),
        d = Math.round(dose(v));
      q("tank").value = v.tank - d;
      q("moist").value = (v.moist + d / 5).toFixed(1);
      ui.update();
    };
  }
  if (id === 11)
    mount(
      "Tek ürün görselini seçebilir veya ürünleri ve son tarihe kalan günleri virgülle ayır. Tarihleri ambalajdan doğrula.",
      [
        [
          "items",
          "Ürün, gün",
          "Domates, 1\nYumurta, 4\nSüt, -1\nBiber, 2",
          "area",
        ],
        ["need", "Alışveriş hedefi", "Süt, Biber, Yoğurt"],
      ],
      (v) => {
        const rows = v.items
          .split("\n")
          .map((x) => x.split(","))
          .filter(
            (x) =>
              x.length === 2 && x[0] && x[1].trim() && Number.isFinite(+x[1]),
          )
          .sort((a, b) => a[1] - b[1]);
        const names = rows.filter((r) => r[1] > 0).map((r) => norm(r[0]));
        const missing = v.need
          .split(",")
          .filter((x) => !names.includes(norm(x)));
        return (
          tiles(
            rows.map(([x, d]) => [
              x,
              d <= 0 ? "Tarihi kontrol et" : d + " gün",
              d <= 2 ? "hot" : "on",
            ]),
          ) +
          note("Alışveriş · " + esc(missing.join(", ") || "Eksik yok")) +
          note(
            "Tarif · " +
              (["domates", "yumurta"].every((n) => names.includes(n))
                ? "Menemen"
                : "Malzemeleri seç") +
              " · " +
              link(22),
          )
        );
      },
    );

  if (id === 11) classify(ctx, "items");
}
