import { upload } from "./vision.js";
export function robot(ctx) {
  const {
    q,
    id,
    el,
    esc,
    stats,
    tiles,
    note,
    fmt,
    warn,
    mount,
    btn,
    cleanup,
    price,
  } = ctx;
  if (id === 30) {
    let model,
      active = true,
      points = null,
      examples = [],
      ver = 0;
    mount(
      "MediaPipe ile 21 el noktası çıkarır. Kendi etiketlediğin sabit el pozlarını en yakın örnekle eşleştirir. Türk İşaret Dili çevirisi yapmaz.",
      [["word", "Bu poza verdiğin isim", "Örnek 1"]],
      () => tiles(examples.map((x) => [x.name, "Kaydedildi"])),
      btn("teach", "Bu pozu öğret", "primary") + btn("guess", "En yakını bul"),
      '<canvas id="hand" width="480" height="240"></canvas>',
    );
    const c = q("hand"),
      g = c.getContext("2d");
    g.font = "19px system-ui";
    g.fillText("Tek elini gösteren bir kare seç.", 60, 130);
    cleanup(() => {
      active = false;
      model?.close();
    });
    upload(ctx, (img) => {
      const n = ++ver;
      c.width = 480;
      c.height = Math.max(
        1,
        Math.min(
          720,
          Math.round(
            (480 * (img.videoHeight || img.naturalHeight)) /
              (img.videoWidth || img.naturalWidth),
          ),
        ),
      );
      g.drawImage(img, 0, 0, c.width, c.height);
      points = null;
      el("msg", "El noktaları aranıyor…");
      async function detect() {
        if (!model) {
          const { HandLandmarker, FilesetResolver } =
            await import("./vendor/vision_bundle.mjs");
          const files = await FilesetResolver.forVisionTasks(
            new URL("./vendor", import.meta.url).href,
          );
          if (!active || n !== ver) return;
          const task = await HandLandmarker.createFromOptions(files, {
            baseOptions: {
              modelAssetPath: new URL("./vendor/hand.task", import.meta.url)
                .href,
            },
            runningMode: "IMAGE",
            numHands: 1,
          });
          if (!active || n !== ver) {
            task.close();
            return;
          }
          model = task;
        }
        const marks = model.detect(c).landmarks[0];
        if (!marks)
          return el("msg", "El bulunamadı. Aydınlık, düz arka plan dene.");
        const xy = marks.map((p) => [p.x * c.width, p.y * c.height]);
        const vec = xy.flatMap(([x, y]) => [x - xy[0][0], y - xy[0][1]]);
        points = vec.map((v) => v / (Math.hypot(...vec) || 1));
        g.fillStyle = "#bcff4d";
        for (const [x, y] of xy) {
          g.beginPath();
          g.arc(x, y, 4, 0, 7);
          g.fill();
        }
        el("msg", "Poz hazır. Bir isim verip öğret.");
      }
      detect().catch((error) => {
        console.error("Vision initialization", error.message);
        if (active) el("msg", "Model yüklenemedi. Güncel bir tarayıcı dene.");
      });
    });
    q("teach").onclick = () => {
      if (!points || !q("word").value.trim())
        return el("msg", "Önce bir poz ve ad gerekli.");
      examples.push({ name: q("word").value.trim(), points });
      q("word").dispatchEvent(new Event("input"));
      points = null;
      el("msg", "Yeni bir kare al.");
    };
    q("guess").onclick = () => {
      if (!points || !examples.length)
        return el("msg", "En az bir örnek öğret ve yeni kare al.");
      const best = examples
        .map((e) => [
          Math.hypot(...points.map((v, i) => v - e.points[i])),
          e.name,
        ])
        .sort((a, b) => a[0] - b[0])[0];
      el(
        "msg",
        "En yakın örnek · " + esc(best[1]) + " · Uzaklık " + fmt(best[0]),
      );
    };
    return;
  }
  if (id === 32) {
    const furniture = [];
    const ui = mount(
      "Üstten görünüm · Ölçüler santimetre. Duvar dışına taşan, çakışan veya bütçeyi aşan yerleşimler engellenir.",
      [
        ["w", "Oda eni", 420, 100, 1200],
        ["h", "Oda boyu", 360, 100, 1200],
        ["budget", "Bütçe (₺)", 24000],
        ["item", "Mobilya", ["Koltuk", "Yatak", "Masa", "Dolap"]],
        ["x", "X", 10, 0, 1200],
        ["y", "Y", 10, 0, 1200],
        ["angle", "Yön", ["0°", "90°"]],
      ],
      (v) => {
        const [w, h, c] = {
          Koltuk: [210, 85, 8000],
          Yatak: [150, 200, 9500],
          Masa: [100, 60, 3000],
          Dolap: [130, 60, 4600],
        }[v.item];
        const preview = {
          x: v.x,
          y: v.y,
          w: v.angle === "0°" ? w : h,
          h: v.angle === "0°" ? h : w,
          c,
          name: v.item,
        };
        const out = (a) => a.x + a.w > v.w || a.y + a.h > v.h;
        const spent = furniture.reduce((s, a) => s + a.c, 0);
        const invalid =
          furniture.some(out) ||
          out(preview) ||
          spent + c > v.budget ||
          furniture.some(
            (a) =>
              a.x < v.x + preview.w &&
              a.x + a.w > v.x &&
              a.y < v.y + preview.h &&
              a.y + a.h > v.y,
          );
        q("place").disabled = invalid;
        q("place").onclick = () => {
          furniture.push(preview);
          ui.update();
        };
        return (
          stats(
            ["Kalan", price(v.budget - spent)],
            ["Seçim", price(c)],
            ["Alan", fmt((v.w * v.h) / 10000) + " m²"],
          ) +
          '<svg style="max-height:400px" viewBox="0 0 ' +
          v.w +
          " " +
          v.h +
          '">' +
          [...furniture, preview]
            .map(
              (a) =>
                '<rect x="' +
                a.x +
                '" y="' +
                a.y +
                '" width="' +
                a.w +
                '" height="' +
                a.h +
                '" fill="' +
                (a === preview
                  ? invalid
                    ? "#ed9a75"
                    : "#b9e693"
                  : "#9cccc5") +
                '" stroke="#244f48"/><text x="' +
                (a.x + 5) +
                '" y="' +
                (a.y + 23) +
                '">' +
                a.name +
                "</text>",
            )
            .join("") +
          "</svg>" +
          note(
            invalid
              ? "Uygun değil. Ölçü, bütçe ve konumu kontrol et."
              : "Yeşil alan önerilen yerleşim.",
          )
        );
      },
      btn("place", "Yerleştir", "primary") + btn("undo", "Son parçayı kaldır"),
    );
    q("undo").onclick = () => {
      furniture.pop();
      ui.update();
    };
    return;
  }
  let walls = new Set([
      3, 12, 21, 23, 24, 25, 28, 30, 34, 37, 39, 43, 46, 50, 51, 52, 55, 56, 57,
      59, 68, 70,
    ]),
    path = [],
    pos = 0,
    timer;
  const moves = (p) =>
    [p - 9, p + 9, p % 9 ? p - 1 : -1, p % 9 < 8 ? p + 1 : -1].map((x) =>
      x < 0 || x >= 81 || walls.has(x) ? p : x,
    );
  function bfs() {
    const queue = [[0]],
      seen = new Set([0]);
    for (const route of queue) {
      if (route.at(-1) === 80) return route;
      for (const n of moves(route.at(-1)))
        if (!seen.has(n)) {
          seen.add(n);
          queue.push([...route, n]);
        }
    }
    return [];
  }
  function train(episodes) {
    const table = Array.from({ length: 81 }, () => [0, 0, 0, 0]);
    const best = (p) => table[p].indexOf(Math.max(...table[p]));
    let wins = 0;
    for (let episode = 0; episode < episodes; episode++) {
      let p = 0;
      for (let i = 0; i < 180 && p !== 80; i++) {
        const a =
          Math.random() < 0.25 ? Math.floor(Math.random() * 4) : best(p);
        const next = moves(p)[a],
          reward = next === 80 ? 100 : next === p ? -5 : -1;
        table[p][a] +=
          0.45 * (reward + 0.94 * Math.max(...table[next]) - table[p][a]);
        p = next;
      }
      if (p === 80) wins++;
    }
    const route = [0];
    while (route.at(-1) !== 80) {
      const p = route.at(-1),
        n = moves(p)[best(p)];
      if (route.includes(n)) return [[], wins];
      route.push(n);
    }
    return [route, wins];
  }
  const draw = () =>
    el(
      "board",
      Array.from(
        { length: 81 },
        (_, i) =>
          '<button aria-label="Hücre ' +
          (i + 1) +
          '" data-p="' +
          i +
          '" class="' +
          (i === pos
            ? "bot"
            : i === 80
              ? "goal"
              : walls.has(i)
                ? "rock"
                : path.includes(i)
                  ? "path"
                  : "") +
          '">' +
          (i === pos ? "◉" : i === 80 ? "★" : "") +
          "</button>",
      ).join(""),
    );
  mount(
    id === 29
      ? "Sanal robot · Bilinen 9 × 9 haritada genişlik öncelikli arama. Hücreye dokunarak engel ekle veya kaldır."
      : "Q-learning · Hedef +100, duvar −5, adım −1. Keşif %25. Engel düzenini değiştir ve en kısa yolla karşılaştır.",
    id === 31 ? [["runs", "Eğitim bölümü", 500, 1, 2000]] : [],
    () => '<div id="board"></div><div id="score"></div>',
    btn("run", id === 29 ? "Rotayı çalıştır" : "Eğit ve dene", "primary") +
      btn("wipe", "Engelleri temizle"),
  );
  function reset() {
    clearInterval(timer);
    path = [];
    pos = 0;
    draw();
    el("score", "");
  }
  reset();
  if (id === 31)
    q("runs").addEventListener("input", () => {
      if (q("board")) reset();
    });
  q("result").onclick = (e) => {
    if (e.target.dataset.p == null) return;
    const i = +e.target.dataset.p;
    if (!i || i === 80) return;
    walls.has(i) ? walls.delete(i) : walls.add(i);
    reset();
  };
  q("wipe").onclick = () => {
    walls.clear();
    reset();
  };
  q("run").onclick = () => {
    if (!q("board")) return;
    reset();
    const shortest = bfs();
    if (!shortest.length)
      return el("score", warn("Hedef kapalı. Engel kaldır."));
    let wins = 0;
    if (id === 31) [path, wins] = train(+q("runs").value);
    else path = shortest;
    el(
      "score",
      stats(
        ["En kısa", shortest.length - 1 + " adım"],
        ["Rota", path.length ? path.length - 1 + " adım" : "Bulunamadı"],
        id === 31
          ? ["Eğitim başarısı", wins + " / " + q("runs").value]
          : ["Engeller", walls.size],
      ),
    );
    if (!path.length) return;
    let i = 0;
    timer = setInterval(() => {
      if (!q("board")) {
        clearInterval(timer);
        return;
      }
      pos = path[i++];
      draw();
      if (i === path.length) clearInterval(timer);
    }, 90);
  };
  cleanup(() => clearInterval(timer));
}
