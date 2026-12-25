if (location.hostname === "navycoder70.github.io") location.replace("/iki-bilet/");
const $ = (s) => document.querySelector(s),
  f = $("#entry"),
  el = (n) => f.elements.namedItem(n);
const kinds = ["Film", "Dizi", "Kitap", "Sinema"],
  states = ["Planlandı", "Devam ediyor", "Tamamlandı"];
const samples = [
  [
    "Güneş Sonrası",
    0,
    2,
    "2026-12-19",
    "Evde film gecesi",
    5,
    "Fotoğraf albümlerini yeniden açtık.",
  ],
  [
    "Kürk Mantolu Madonna",
    2,
    1,
    "2026-12-16",
    "Sayfa 94",
    0,
    "Hafta sonu bitirelim.",
  ],
  [
    "Yıldızlararası",
    3,
    2,
    "2026-12-12",
    "Atlas · Salon 2",
    5,
    "Büyük perdede müziği çok güzeldi.",
  ],
  ["Severance", 1, 1, "2026-12-09", "Sezon 2 · Bölüm 4", 4, ""],
  ["Küçük Prens", 2, 2, "2026-12-02", "112 sayfa", 5, ""],
  ["Bir Başkadır", 1, 0, "2026-11-30", "Sezon 1 · Bölüm 1", 0, ""],
].map(([title, k, s, date, info, score, note], id) => ({
  title,
  kind: kinds[k],
  state: states[s],
  date,
  info,
  score: String(score),
  note,
  who: "Birlikte",
  id,
}));
let user = "",
  items = samples,
  type = "",
  editing = null,
  people = [],
  version = 0;
const local = location.origin === "http://127.0.0.1:4578";
for (let i = 0; i < 24; i++) {
  let x = 135 + i * 22,
    y = 246 - Math.max(0, x - 425) * 0.32,
    h = 20 + ((i * 43) % 53);
  $("#trees").insertAdjacentHTML(
    "beforeend",
    '<path transform="translate(' +
      x +
      " " +
      y +
      ')" d="M-10 3 L0 -' +
      h +
      ' L10 3Z"/>',
  );
}
const node = (tag, t) => {
  const a = document.createElement(tag);
  a.textContent = t;
  return a;
};
function show() {
  $("#identity").textContent = user || "Örnek günlük";
  $("#login").textContent = user ? "Çıkış yap" : "Giriş yap ↗";
  $("#notice").textContent = user
    ? "Ortak günlük · Bu bilgisayara kaydediliyor. Yenilemek için sayfayı tekrar açın."
    : "Örnek günlük · Bu içerik tanıtım amaçlıdır. Kişisel kayıtlar burada gösterilmez.";
  const tabs = $("#types");
  tabs.replaceChildren();
  for (const k of ["", ...kinds]) {
    const a = node("button", k || "Tümü");
    a.append(node("b", items.filter((x) => !k || k === x.kind).length));
    a.className = type === k ? "on" : "";
    a.setAttribute("aria-pressed", String(type === k));
    a.onclick = () => {
      type = k;
      show();
    };
    tabs.append(a);
  }
  const cards = $("#cards");
  cards.replaceChildren();
  const q = $("#q").value.trim().toLocaleLowerCase("tr");
  let rows = items.filter(
    (x) =>
      (!type || type === x.kind) &&
      (!$("#status").value || $("#status").value === x.state) &&
      [x.title, x.note, x.info, x.who]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q),
  );
  rows.sort(
    (a, b) =>
      [
        b.date.localeCompare(a.date),
        a.date.localeCompare(b.date),
        b.score - a.score,
      ][$("#sort").selectedIndex],
  );
  if (!rows.length)
    cards.append(
      node(
        "p",
        items.length
          ? "Eşleşen kayıt bulunamadı."
          : "İlk anınızı eklemek için Aktivite ekle’ye basın.",
      ),
    );
  for (const x of rows) {
    const card = node("button", ""),
      cover = node("span", x.title.slice(0, 30)),
      meta = node("span", "");
    card.className = "card";
    cover.className = "cover";
    meta.className = "meta";
    cover.setAttribute("aria-hidden", "true");
    cover.style.setProperty(
      "--color",
      ["#bd5443", "#3f5973", "#27736b", "#995346"][kinds.indexOf(x.kind)],
    );
    meta.append(
      node("em", x.kind + "  ·  " + x.state),
      node("strong", x.title),
      node("span", x.info || x.who),
      node(
        "span",
        new Date(x.date + "T12:00").toLocaleDateString("tr", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      ),
      node(
        "b",
        +x.score
          ? "★".repeat(+x.score) + "☆".repeat(5 - x.score)
          : "Puan verilmedi",
      ),
    );
    card.append(cover, meta);
    card.onclick = () => edit(x);
    cards.append(card);
  }
}
function reset() {
  type = "";
  $("#q").value = "";
  $("#status").value = "";
  $("#sort").selectedIndex = 0;
  show();
}
function clearPrivate() {
  user = "";
  items = samples;
  people = [];
  editing = null;
  f.reset();
  el("who").replaceChildren();
  $("#editor").close();
  $("#credentials").reset();
  reset();
}
async function api(body) {
  const r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    if (r.status === 401 && user) clearPrivate();
    throw Error(
      {
        401: "Oturum geçersiz veya giriş bilgileri hatalı.",
        409: "Günlük değişti. Sayfayı yenileyip tekrar deneyin.",
        429: "Çok fazla giriş denemesi. Birkaç dakika bekleyin.",
      }[r.status] || "İşlem başarısız. Bilgileri kontrol edin.",
    );
  }
  const d = await r.json();
  if (!d.user) {
    clearPrivate();
    return;
  }
  user = d.user;
  items = d.items;
  people = d.people;
  version = d.version;
  reset();
}
function auth() {
  $("#fields").hidden = $("#submit").hidden = !local;
  $("#hint").textContent = local
    ? "Kişisel kayıtlarınız yalnızca bu bilgisayarda saklanır."
    : "Burası herkese açık tanıtım sayfası. Giriş ve kayıt için bilgisayarınızdaki İki Bilet uygulamasını açın.";
  $("#credentials [role=alert]").textContent = "";
  $("#auth").showModal();
}
$("#credentials").onsubmit = async (e) => {
  e.preventDefault();
  if (!local) return;
  try {
    await api({
      action: "login",
      ...Object.fromEntries(new FormData(e.target)),
    });
    $("#auth").close();
  } catch (err) {
    $("#credentials [role=alert]").textContent = err.message;
  } finally {
    e.target.password.value = "";
  }
};
$("#login").onclick = async () => {
  if (!user) return auth();
  try {
    await api({ action: "logout" });
  } catch {
    alert("Çıkış doğrulanamadı. Sunucuyu kontrol edin.");
  }
};
for (const btn of document.querySelectorAll("[data-close]"))
  btn.onclick = () => btn.closest("dialog").close();
for (const sel of ["#q", "#status", "#sort"]) $(sel).oninput = show;
function details() {
  $("#detail span").textContent = [
    "Platform veya yönetmen",
    "Sezon ve bölüm",
    "Yazar veya sayfa",
    "Sinema ve salon",
  ][el("kind").selectedIndex];
}
el("kind").onchange = details;
function edit(x) {
  editing = x;
  const today = new Date();
  const row = x || {
    title: "",
    kind: type || "Film",
    date: new Date(today - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
    state: "Tamamlandı",
    score: 0,
    info: "",
    note: "",
    who: "Birlikte",
  };
  for (const [name, options] of Object.entries({
    kind: kinds,
    state: states,
    who: ["Birlikte", ...people],
  }))
    el(name).replaceChildren(...options.map((v) => new Option(v, v)));
  for (const name of [
    "title",
    "kind",
    "date",
    "state",
    "score",
    "info",
    "note",
    "who",
  ]) {
    el(name).value = row[name];
    el(name).disabled = !user;
  }
  details();
  $("#entry h2").textContent = !user
    ? "Örnek kayıt"
    : x
      ? "Aktiviteyi düzenle"
      : "Yeni aktivite";
  $("#entry [role=alert]").textContent = "";
  $("#save").hidden = !user;
  $("#remove").hidden = !x || !user;
  $("#editor").showModal();
}
$("#add").onclick = () => (user ? edit(null) : auth());
async function save(action) {
  if (!user) return;
  try {
    await api({
      action,
      id: editing?.id,
      version,
      row: Object.fromEntries(new FormData(f)),
    });
    $("#editor").close();
  } catch (err) {
    $("#entry [role=alert]").textContent = err.message;
  }
}
f.onsubmit = (e) => {
  e.preventDefault();
  save("save");
};
$("#remove").onclick = () => {
  if (confirm("Bu aktivite ikinizin günlüğünden silinsin mi?")) save("delete");
};
show();
if (local) {
  api({ action: "read" }).catch(() => {
    $("#notice").textContent = "Günlük sunucusuna erişilemedi.";
  });
  window.onpageshow = (e) => {
    if (e.persisted) location.reload();
  };
}
