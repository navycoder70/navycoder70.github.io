import { city } from "./city.js";
import { devices } from "./home.js";
import { vision } from "./vision.js";
import { words } from "./words.js";
import { robot } from "./robot.js";
const catalog = `KeşfetTR|Bir günlük şehir rotası|Şehir
PlakaAI|Plaka okuma ve geçiş günlüğü|Görüntü
ParkBul|Boş yer seçimi ve rezervasyon|Görüntü
ÇöpAI|Atık malzemesini sınıflandır|Görüntü
RafGözü|Planogram ve stok kontrolü|Görüntü
HasarAI|Hasar bölgesi ve ön rapor|Görüntü
BitkiDoktoru|Yaprak rengi analizi|Görüntü
SayBak|Ayrık nesneleri say|Görüntü
YuvaAI|Sesle evi yönet|Ev
WattAI|Tüketim ve fatura tahmini|Ev
Sula|Nem ve depo simülatörü|Ev
KilerAI|Son tüketim ve alışveriş|Ev
Evİkizi|Odaların geçmişini oynat|Ev
UlaşTR|Duraklar arası en iyi yol|Şehir
TrafikAI|Saatlik yoğunluğu karşılaştır|Şehir
MahalleAI|Önceliklerine göre sırala|Şehir
ŞarjTR|Menzil ve şarj durakları|Şehir
EngelsizYol|Basamaksız bağlantı ara|Şehir
AfetHarita|Hazırlık listesi ve resmî bilgiler|Şehir
NeYenir|Yorumlardan mekân seç|Mutfak
GeziAI|Bütçene göre gezi takvimi|Şehir
MenüAI|Menüyü oku ve filtrele|Mutfak
ŞefAI|Tarif, porsiyon ve maliyet|Mutfak
MekânRadar|Müşteri geri bildirimi|Mutfak
ToplantıAI|Özet ve sorumluluklar|Ses
ÇağrıAI|Çağrı kontrol listesi|Ses
DilArkadaşım|İngilizce ifade çalış|Ses
SesliNot|Notu görev listesine ekle|Ses
PodcastAI|Konular ve metinde arama|Ses
RobotAI|Sensörlerle hedefe git|Robotik
İşaretAI|Örnek el pozlarını öğret|Robotik
DeneyAI|Q-learning ile labirent|Robotik
OdaAI|Ölçekli yerleşim planı|Robotik
EvrakAI|Belge alanlarını çıkar|İş
TeklifAI|Kalemlerden teklif hazırla|İş
VardiyaAI|Kısıtlarla görev dağıt|İş`
  .split("\n")
  .map((row) => row.split("|"));
const $ = (s) => document.querySelector(s),
  q = (id) => $("#" + id),
  el = (id, html) => (q(id).innerHTML = html);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const norm = (s) => s.toLocaleLowerCase("tr").trim();
const fmt = (n) => Number(n).toLocaleString("tr", { maximumFractionDigits: 2 });
const price = (n) => fmt(n) + " ₺";
const stats = (...rows) =>
  '<div class="stats">' +
  rows
    .map(([k, v]) => "<div><small>" + k + "</small><b>" + esc(v) + "</b></div>")
    .join("") +
  "</div>";
const note = (s) => '<p class="note">' + s + "</p>",
  warn = (s) => '<p class="warn">' + s + "</p>";
const tiles = (rows) =>
  '<div class="tiles">' +
  rows
    .map(
      ([k, v, c = ""]) =>
        '<div class="tile ' +
        c +
        '"><strong>' +
        esc(k) +
        "</strong>" +
        esc(v) +
        "</div>",
    )
    .join("") +
  "</div>";
const btn = (id, label, c = "") =>
  '<button id="' + id + '" class="' + c + '">' + label + "</button>";
const path = (i) => "#" + encodeURIComponent(catalog[i][0]);
const link = (i) => '<a href="' + path(i) + '">' + catalog[i][0] + "</a>";
const field = ([id, label, val, min = 0, max = 1000000, step = 1]) =>
  '<label class="' +
  (min === "area" ? "wide" : "") +
  '">' +
  label +
  (Array.isArray(val)
    ? '<select id="' +
      id +
      '">' +
      val.map((v) => "<option>" + esc(v) + "</option>").join("") +
      "</select>"
    : min === "area"
      ? '<textarea id="' + id + '">' + esc(val) + "</textarea>"
      : '<input id="' +
        id +
        '" ' +
        (typeof val === "number"
          ? 'type="number" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '"'
          : 'type="text" maxlength="500"') +
        ' value="' +
        esc(val) +
        '">') +
  "</label>";
let dispose = [],
  epoch = 0,
  id = 0;
function mount(info, fields, draw, tools = "", above = "") {
  const current = epoch;
  $("article").innerHTML =
    note(info) +
    above +
    '<div class="fields">' +
    fields.map(field).join("") +
    '</div><div class="bar">' +
    tools +
    '</div><p id="msg" role="status"></p><div id="result" aria-live="polite"></div>';
  const values = () =>
    Object.fromEntries(
      fields.map(([k, , v, min = 0, max = 1000000]) => [
        k,
        typeof v === "number"
          ? Math.min(max, Math.max(min, +q(k).value))
          : q(k).value,
      ]),
    );
  function update() {
    if (current !== epoch) return;
    for (const b of document.querySelectorAll("article > .bar button"))
      b.disabled = false;
    if (
      fields.some(
        ([k, , v]) =>
          typeof v === "number" && (!q(k).validity.valid || !q(k).value),
      )
    ) {
      for (const b of document.querySelectorAll("article > .bar button"))
        b.disabled = true;
      el("result", warn("Sayıları belirtilen sınırlar içinde gir."));
      return;
    }
    el("result", draw(values()));
  }
  fields.forEach(([k]) => (q(k).oninput = update));
  update();
  return { update, values, active: () => current === epoch };
}
function listen(target, language = "tr-TR") {
  if (
    !confirm(
      "Tarayıcının ses tanıma hizmeti sesi dış bir sunucuya gönderebilir. Yalnızca izinli konuşma için devam et.",
    )
  )
    return;
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech)
    return el("msg", "Ses tanıma desteklenmiyor. Metin girebilirsin.");
  const r = new Speech(),
    node = q(target),
    now = epoch;
  r.lang = language;
  r.continuous = false;
  r.onresult = (e) => {
    if (now === epoch) {
      node.value = e.results[0][0].transcript;
      node.dispatchEvent(new Event("input"));
      el("msg", "");
    }
  };
  r.onerror = () => {
    if (now === epoch)
      el("msg", "Ses alınamadı. Metin alanını kullanabilirsin.");
  };
  dispose.push(() => r.abort());
  r.start();
  el("msg", "Dinliyorum…");
}
function list() {
  const key = norm(q("find").value),
    cat = q("category").value;
  let html = "",
    n = 0;
  catalog.forEach(([name, desc, group], i) => {
    if (
      (cat === "Tümü" || cat === group) &&
      norm(name + " " + desc).includes(key)
    ) {
      html +=
        '<a href="' +
        path(i) +
        '" ' +
        (id === i ? 'aria-current="page"' : "") +
        ">" +
        name +
        "<small>" +
        desc +
        "</small></a>";
      n++;
    }
  });
  $("nav").innerHTML = html || "Sonuç bulunamadı.";
  q("count").textContent = n + " / " + catalog.length;
}
function start() {
  epoch++;
  dispose.splice(0).forEach((f) => f());
  let hash = "";
  try {
    hash = decodeURIComponent(location.hash.slice(1));
  } catch {}
  id = Math.max(
    0,
    catalog.findIndex(([n]) => n === hash),
  );
  list();
  const [name, desc, group] = catalog[id];
  document.title = name + " · Uygulama Atölyesi";
  $("h1").textContent = name;
  el("description", desc);
  el(
    "group",
    group.toLocaleUpperCase("tr") + "　 /　 " + String(id + 1).padStart(2, "0"),
  );
  el("picks", [0, 1, 8, 19, 24, 31].map(link).join(""));
  for (const a of document.querySelectorAll("#picks a"))
    if (a.textContent === name) a.setAttribute("aria-current", "true");
  q("copy").textContent = "Bağlantıyı kopyala";
  const tools = {
    id,
    name,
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
    cleanup: (f) => dispose.push(f),
  };
  const run =
    id === 0 || (id >= 13 && id <= 20)
      ? city
      : id <= 7
        ? vision
        : id <= 12
          ? devices
          : id >= 29 && id <= 32
            ? robot
            : words;
  run(tools);
  $("nav a[aria-current]")?.scrollIntoView({
    block: "nearest",
    inline: "nearest",
  });
  window.scrollTo(0, 0);
}
el(
  "category",
  ["Tümü", ...new Set(catalog.map((x) => x[2]))]
    .map((k) => "<option>" + k + "</option>")
    .join(""),
);
q("find").oninput = q("category").onchange = list;
q("restart").onclick = start;
q("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    q("copy").textContent = "Kopyalandı";
  } catch {
    q("copy").textContent = "Adres çubuğundan kopyala";
  }
};
window.onhashchange = start;
start();
