const vendor = new URL("./vendor/", import.meta.url).href;
export async function recognize(image, plate = false) {
  const worker = await Tesseract.createWorker(plate ? "eng" : "tur", 1, {
    workerPath: vendor + "worker.min.js",
    corePath: vendor + "tesseract-core-lstm.wasm.js",
    langPath: vendor.slice(0, -1),
    workerBlobURL: false,
  });
  try {
    if (plate)
      await worker.setParameters({
        tessedit_pageseg_mode: "7",
        tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ",
      });
    return (await worker.recognize(image)).data;
  } finally {
    await worker.terminate();
  }
}
export function upload({ q, el, cleanup }, use) {
  const control = document.createElement("div");
  control.innerHTML =
    '<label>İzinli görsel veya video<input id="file" type="file" accept="image/*,video/*"></label><video hidden muted playsinline controls></video><div class="bar"><button id="camera">Kamera aç</button><button id="stopCam" hidden>Kapat</button><button id="frame" hidden>Kareyi al ve durdur</button></div>';
  document.querySelector("article").insertBefore(control, q("msg"));
  const v = control.querySelector("video");
  let url,
    stream,
    alive = true;
  function stop() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    v.pause();
    v.srcObject = null;
    v.removeAttribute("src");
    if (url) URL.revokeObjectURL(url);
    v.hidden = true;
    control.querySelector("#frame").hidden = true;
    control.querySelector("#stopCam").hidden = true;
  }
  cleanup(() => {
    alive = false;
    stop();
  });
  q("stopCam").onclick = stop;
  q("camera").onclick = async () => {
    try {
      stop();
      q("camera").disabled = true;
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (!alive) return stop();
      v.srcObject = stream;
      v.hidden = q("frame").hidden = q("stopCam").hidden = false;
      await v.play();
    } catch {
      stop();
      if (alive) el("msg", "Kamera açılamadı. Bir fotoğraf seçebilirsin.");
    } finally {
      if (alive) q("camera").disabled = false;
    }
  };
  q("frame").onclick = () => {
    if (v.videoWidth) {
      try {
        use(v);
      } finally {
        stop();
      }
    }
  };
  q("file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    stop();
    url = URL.createObjectURL(f);
    if (f.type.startsWith("video")) {
      v.src = url;
      v.hidden = q("frame").hidden = q("stopCam").hidden = false;
      return;
    }
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (alive) use(image);
    } catch {
      if (alive) el("msg", "Görüntü açılamadı.");
    }
  };
}
function components(p, w, h, threshold) {
  const mask = new Uint8Array(w * h),
    todo = new Int32Array(w * h),
    regions = [];
  for (let i = 0; i < mask.length; i++)
    mask[i] = p[4 * i] + p[4 * i + 1] + p[4 * i + 2] < 3 * threshold ? 1 : 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    let head = 0,
      tail = 1,
      left = w,
      right = 0,
      top = h,
      bottom = 0;
    todo[0] = i;
    mask[i] = 0;
    while (head < tail) {
      const k = todo[head++],
        x = k % w,
        y = Math.floor(k / w);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      for (const j of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w])
        if (mask[j]) {
          mask[j] = 0;
          todo[tail++] = j;
        }
    }
    if (tail > 45)
      regions.push([left, top, right - left + 1, bottom - top + 1]);
  }
  return regions;
}
export function vision(ctx) {
  const { id, q, el, esc, norm, stats, note, warn, tiles, btn, link, mount } =
    ctx;
  if (id === 2 || id === 4) {
    const slots =
      id === 2
        ? [
            "Dolu",
            "Boş",
            "Dolu",
            "Boş",
            "Boş",
            "Dolu",
            "Dolu",
            "Boş",
            "Boş",
            "Dolu",
            "Boş",
            "Dolu",
          ]
        : ["Süt", "Boş", "Çay", "Çay", "Çay", "Boş", "Su", "Su", "Su"];
    const expected = [
      "Süt",
      "Süt",
      "Süt",
      "Çay",
      "Çay",
      "Çay",
      "Su",
      "Su",
      "Su",
    ];
    let events = 0;
    const ui = mount(
      "Elle düzenlenen dijital harita. Hücreye basarak durumu değiştir.",
      id === 2 ? [["gate", "Giriş konumu", 1, 1, 12]] : [],
      (v) => {
        const free = slots
          .map((s, i) => i)
          .filter((i) => slots[i] === "Boş")
          .sort((a, b) => Math.abs(v.gate - a - 1) - Math.abs(v.gate - b - 1));
        const errors = slots.filter(
          (x, i) => x !== expected[i] && x !== "Boş",
        ).length;
        return (
          (id === 2
            ? stats(
                ["Boş yer", free.length],
                ["En yakın", free.length ? "P" + (free[0] + 1) : "Yok"],
                ["Değişim", events],
              )
            : stats(["Eksik", free.length], ["Yanlış konum", errors])) +
          '<div class="tiles">' +
          slots
            .map(
              (x, i) =>
                '<button class="' +
                (id === 2
                  ? x === "Boş"
                    ? "on"
                    : ""
                  : x !== expected[i]
                    ? "hot"
                    : "on") +
                '" data-slot="' +
                i +
                '">' +
                (id === 2 ? "P" + (i + 1) : "Hedef " + expected[i]) +
                " · " +
                x +
                "</button>",
            )
            .join("") +
          "</div>" +
          note(
            id === 2
              ? "Dolu → Boş → Rezerve → Dolu · " + link(1)
              : "Tamamla · " +
                  (free.map((i) => expected[i]).join(", ") || "Eksik yok"),
          )
        );
      },
    );
    compareGrid(ctx, slots, ui);
    q("result").onclick = (e) => {
      const n = e.target.dataset.slot;
      if (n === undefined) return;
      const options =
        id === 2 ? ["Dolu", "Boş", "Rezerve"] : ["Süt", "Çay", "Su", "Boş"];
      slots[n] = options[(options.indexOf(slots[n]) + 1) % options.length];
      events++;
      ui.update();
    };
    return;
  }
  if (id === 3) {
    const bins = [
      ["Elektronik", "pil|kablo|telefon|elektronik"],
      ["Cam", "cam|kavanoz"],
      ["Metal", "metal|kutu içecek|teneke|alüminyum"],
      ["Plastik", "pet|plastik|poşet"],
      ["Organik", "kabuk|meyve|sebze"],
      ["Kâğıt", "karton|kağıt|kâğıt|gazete"],
    ];
    mount(
      "Ambalaj üzerinde yazan malzeme veya ürün adını kurallarla eşleştirir. Fotoğraf seçersen EfficientNet merkezdeki nesne için olasılıklar üretir. Malzeme önerisini elle doğrula.",
      [["item", "Malzeme", "PET şişe"]],
      (v) =>
        stats([
          "Önerilen sınıf",
          bins.find((x) => new RegExp(x[1]).test(norm(v.item)))?.[0] ||
            "Belirsiz",
        ]) + note("Yerel atık toplama kurallarını kontrol et."),
    );
    classify(ctx, "item");
    return;
  }
  const board = '<canvas id="photo" width="640" height="260"></canvas>';
  let report = [],
    active = new Set(),
    marks = [],
    pixels,
    seq = 0;
  const ui = mount(
    id === 1
      ? "Plaka bölgesini yakın çekim seç. Yerel Tesseract OCR · Görüntü ve geçişler sunucuya gönderilmez. Girişleri manuel doğrula."
      : id === 5
        ? "Fotoğrafta hasarlı gördüğün noktaya dokun. İşaretler manuel ön incelemedir."
        : id === 6
          ? "Piksel renk oranı ölçer. Hastalık teşhisi yapmaz."
          : "Açık arka planda birbirinden ayrık koyu nesneleri bağlı bileşenlerle sayar.",
    id === 1
      ? [
          ["plate", "Okunan metin · düzeltilebilir", ""],
          ["allow", "Yetkili örnek", "34 ABC 123"],
          ["capacity", "Kapasite", 12, 1, 999],
        ]
      : id === 5
        ? [
            [
              "kind",
              "İşaret türü",
              ["Çizik", "Göçük", "Kırık far", "Tampon hasarı"],
            ],
          ]
        : id === 7
          ? [
              ["threshold", "Parlaklık eşiği", 150, 1, 254],
              ["target", "Beklenen", 8, 0, 1000],
            ]
          : [],
    (v) => {
      if (id === 1)
        return (
          stats(
            ["İçeride", active.size],
            ["Boş", Math.max(0, v.capacity - active.size)],
          ) + tiles(report)
        );
      if (id === 5)
        return tiles(
          marks.map(([x, y, k], i) => [
            i + 1 + ". " + k,
            "x " + Math.round(x) + " · y " + Math.round(y),
          ]),
        );
      if (!pixels) return "";
      const c = q("photo"),
        g = c.getContext("2d");
      g.putImageData(pixels, 0, 0);
      if (id === 6) {
        let green = 0,
          yellow = 0,
          other = 0;
        for (let i = 0; i < pixels.data.length; i += 4) {
          const [r, b, z] = pixels.data.subarray(i, i + 3);
          if (b > r * 1.1 && b > z * 1.2) green++;
          else if (r > 100 && b > 75 && z < Math.min(r, b) * 0.65) yellow++;
          else other++;
        }
        return (
          stats(
            [
              "Yeşil piksel",
              Math.round((green / (green + yellow + other)) * 100) + "%",
            ],
            [
              "Sarı / kahverengi",
              Math.round((yellow / (green + yellow + other)) * 100) + "%",
            ],
          ) +
          note(
            "Arka plan sonucu etkiler. Aynı ışıkta ve düz zeminde tekrar ölç.",
          )
        );
      }
      const boxes = components(pixels.data, c.width, c.height, v.threshold);
      g.strokeStyle = "#ed5726";
      g.lineWidth = 3;
      for (const box of boxes) g.strokeRect(...box);
      return stats(
        ["Sayılan", boxes.length],
        ["Eksik", Math.max(0, v.target - boxes.length)],
        ["Fazla", Math.max(0, boxes.length - v.target)],
      );
    },
    id === 1
      ? btn("ocr", "Plakayı oku", "primary") +
          btn("log", "Giriş / çıkış kaydet") +
          btn("clear", "Verileri temizle")
      : id === 5
        ? btn("undo", "Geri al")
        : "",
    board,
  );
  const c = q("photo"),
    g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "white";
  g.fillRect(0, 0, 640, 260);
  if (id === 1) {
    c.height = 145;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 640, 145);
    g.fillStyle = "black";
    g.font = "bold 92px Arial";
    g.textAlign = "center";
    g.fillText("34 ABC 123", 320, 105);
  }
  if (id === 6)
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i === 2 ? "#b79b38" : "#42894e";
      g.beginPath();
      g.ellipse(110 + i * 135, 130, 50, 105, 0.5, 0, 7);
      g.fill();
    }
  if (id === 7)
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? "#17544c" : "#274657";
      g.fillRect(48 + (i % 4) * 150, 25 + Math.floor(i / 4) * 120, 95, 87);
    }
  if (id === 5) {
    g.fillStyle = "#6b9ca8";
    g.fillRect(75, 110, 490, 95);
    g.fillRect(180, 47, 260, 80);
    g.fillStyle = "#193944";
    for (const x of [165, 475]) {
      g.beginPath();
      g.arc(x, 202, 37, 0, 7);
      g.fill();
    }
  }
  pixels = g.getImageData(0, 0, c.width, c.height);
  ui.update();
  upload(ctx, (img) => {
    const w = img.videoWidth || img.naturalWidth,
      h = img.videoHeight || img.naturalHeight;
    c.width = 640;
    c.height = Math.max(1, Math.min(850, Math.round((640 * h) / w)));
    g.drawImage(img, 0, 0, c.width, c.height);
    pixels = g.getImageData(0, 0, c.width, c.height);
    marks = [];
    seq++;
    if (id === 1) q("plate").value = "";
    el("msg", "");
    ui.update();
  });
  if (id === 1) {
    const clean = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
    q("ocr").onclick = async () => {
      const token = ++seq;
      el("msg", "Yerel OCR çalışıyor…");
      try {
        const r = await recognize(c, true);
        if (ui.active() && token === seq) {
          q("plate").value = r.text.trim();
          el(
            "msg",
            "OCR güven puanı · " + r.confidence + "/100. Metni kontrol et.",
          );
        }
      } catch {
        if (ui.active()) el("msg", "OCR çalışmadı. Elle giriş yapabilirsin.");
      }
    };
    q("log").onclick = () => {
      const v = ui.values(),
        s = clean(v.plate);
      if (!/^(0[1-9]|[1-7]\d|8[01])[A-Z]{1,3}\d{2,4}$/.test(s) || s.length > 8)
        return el("msg", "Örnek biçim · 34 ABC 123");
      const exit = active.has(s);
      if (!exit && active.size >= v.capacity) return el("msg", "Otopark dolu.");
      if (exit) active.delete(s);
      else active.add(s);
      report.unshift([
        s.slice(0, 2) + " ••• " + s.slice(-2),
        (exit ? "Çıkış" : "Giriş") +
          " · " +
          new Date().toLocaleTimeString("tr") +
          " · " +
          (s === clean(v.allow) ? "Listede" : "Listede yok"),
      ]);
      q("plate").value = "";
      el("msg", "");
      ui.update();
    };
    q("clear").onclick = () => q("restart").click();
  }
  if (id === 5) {
    const draw = () => {
      g.putImageData(pixels, 0, 0);
      marks.forEach(([x, y], i) => {
        g.fillStyle = "#ae3025";
        g.beginPath();
        g.arc(x, y, 15, 0, 7);
        g.fill();
        g.fillStyle = "white";
        g.font = "bold 16px Arial";
        g.fillText(i + 1, x - 5, y + 5);
      });
      ui.update();
    };
    c.onclick = (e) => {
      marks.push([
        (e.offsetX * c.width) / c.clientWidth,
        (e.offsetY * c.height) / c.clientHeight,
        q("kind").value,
      ]);
      draw();
    };
    q("undo").onclick = () => {
      marks.pop();
      draw();
    };
  }
}

export function classify(ctx, target) {
  const { q, el, esc, cleanup, norm } = ctx;
  let model,
    alive = true,
    serial = 0;
  cleanup(() => {
    alive = false;
    model?.close();
  });
  const info = document.createElement("div");
  q("msg").after(info);
  upload(ctx, (img) => {
    const k = ++serial;
    const c = document.createElement("canvas");
    const w = img.videoWidth || img.naturalWidth,
      h = img.videoHeight || img.naturalHeight;
    c.width = c.height = 224;
    const size = Math.min(w, h);
    c.getContext("2d").drawImage(
      img,
      (w - size) / 2,
      (h - size) / 2,
      size,
      size,
      0,
      0,
      224,
      224,
    );
    info.replaceChildren(c);
    el("msg", "EfficientNet · Merkezdeki tek nesne inceleniyor…");
    async function run() {
      if (!model) {
        const { ImageClassifier, FilesetResolver } =
          await import("./vendor/vision_bundle.mjs");
        const files = await FilesetResolver.forVisionTasks(
          new URL("./vendor", import.meta.url).href,
        );
        if (!alive || serial !== k) return;
        const instance = await ImageClassifier.createFromOptions(files, {
          baseOptions: { modelAssetPath: vendor + "efficient.tflite" },
          runningMode: "IMAGE",
          maxResults: 5,
        });
        if (!alive || serial !== k) {
          instance.close();
          return;
        }
        model = instance;
      }
      const options = model.classify(c).classifications[0].categories;
      const food = {
        banana: "Muz",
        orange: "Portakal",
        "Granny Smith": "Elma",
        strawberry: "Çilek",
        pineapple: "Ananas",
        lemon: "Limon",
        cucumber: "Salatalık",
        "bell pepper": "Biber",
        broccoli: "Brokoli",
        cauliflower: "Karnabahar",
        "milk can": "Süt kutusu",
        carrot: "Havuç",
        pizza: "Pizza",
        loaf: "Ekmek",
        mushroom: "Mantar",
        fig: "İncir",
        pomegranate: "Nar",
        zucchini: "Kabak",
        "ice cream": "Dondurma",
      };
      const materials = [
        [/plastic bag|water bottle|pop bottle/, "Plastik"],
        [/wine bottle|beer bottle|goblet|jar/, "Cam"],
        [/envelope|book jacket|paper towel|carton/, "Kâğıt"],
        [
          /laptop|cellular telephone|mouse|keyboard|remote control/,
          "Elektronik",
        ],
        [/tin can|can opener|frying pan/, "Metal"],
      ];
      el(
        "msg",
        "İlk beş model etiketi · Bir öneriyi yalnız kontrol ettikten sonra uygula.",
      );
      for (const option of options) {
        const label = option.categoryName.split(",")[0],
          item =
            target === "items"
              ? food[label]
              : materials.find(([r]) => r.test(label))?.[1] ||
                (food[label] ? "Organik" : null);
        const row = document.createElement("p");
        row.textContent =
          label + " · %" + (option.score * 100).toFixed(1) + " ";
        if (item) {
          const b = document.createElement("button");
          b.textContent = item + " seç";
          b.onclick = () => {
            const node = q(target);
            node.value =
              target === "items" ? node.value + "\n" + item + ", " : item;
            node.dispatchEvent(new Event("input"));
            node.focus();
            if (target === "items")
              el("msg", "Ürünün kalan gününü kendin gir.");
          };
          row.append(b);
        }
        info.append(row);
      }
    }
    run().catch((error) => {
      console.error("Vision initialization", error.message);
      if (alive && k === serial)
        el(
          "msg",
          "Model açılamadı. WebGL desteğini kontrol et veya ürün adını elle gir.",
        );
    });
  });
}
function compareGrid(ctx, slots, ui) {
  const { id, q, el, btn } = ctx;
  const area = document.createElement("details");
  area.innerHTML =
    '<summary>İki kareden doluluk ölç</summary><p>Önce boş alanın fotoğrafını yükle ve referans al. Aynı açıdan güncel kareyi seç. Renk farkı eşiğini geçen hücreler dolu sayılır. Işık ve kamera hareketi sonucu etkiler.</p><canvas id="grid" width="480" height="300"></canvas><label>Fark eşiği<input type="range" id="sensitivity" min="3" max="150" value="24"></label>' +
    btn("calibrate", "Boş kareyi referans al") +
    btn("compare", "Haritaya aktar");
  q("msg").before(area);
  const canvas = q("grid"),
    g = canvas.getContext("2d", { willReadFrequently: true }),
    cols = slots.length / 3,
    w = 480 / cols;
  let ref, now;
  function render() {
    if (!now) return;
    g.putImageData(now, 0, 0);
    const occupied = [];
    for (let i = 0; i < slots.length; i++) {
      const left = (i % cols) * w,
        top = Math.floor(i / cols) * 100;
      let total = 0;
      if (ref)
        for (let y = top; y < top + 100; y++)
          for (let x = left; x < left + w; x++)
            for (let b = 0; b < 3; b++) {
              const j = (y * 480 + x) * 4 + b;
              total += Math.abs(now.data[j] - ref.data[j]);
            }
      occupied.push(total / (w * 300) > +q("sensitivity").value);
      g.strokeStyle = occupied.at(-1) ? "#fa853b" : "#00b88c";
      g.lineWidth = 3;
      g.strokeRect(left, top, w, 100);
    }
    return occupied;
  }
  upload(ctx, (img) => {
    area.open = true;
    g.drawImage(img, 0, 0, 480, 300);
    now = g.getImageData(0, 0, 480, 300);
    render();
    el(
      "msg",
      ref ? "Turuncu hücrelerde fark algılandı." : "Boş görüntüyü referans al.",
    );
  });
  q("sensitivity").oninput = render;
  q("calibrate").onclick = () => {
    if (!now) return el("msg", "Önce görsel yükle.");
    ref = now;
    render();
    el("msg", "Referans hazır. İkinci görüntüyü yükle.");
  };
  q("compare").onclick = () => {
    if (!ref || ref === now) return el("msg", "İki ayrı kare gerekli.");
    render().forEach((occupied, i) => {
      if (slots[i] !== "Rezerve")
        slots[i] = occupied ? (id === 2 ? "Dolu" : "Ürün") : "Boş";
    });
    ui.update();
    el("msg", "Harita yenilendi. Ürün kimliklerini elle doğrula.");
  };
}
