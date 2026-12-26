import { games, apply, snapshot, allowed, hide, lobby } from "./rules.js";
import { connect, token, makeCode, isCode, normalize } from "./relay.js";
const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const en = params.get("lang") === "en";
const t = (a, b) => (en ? b : a);
const lang = t("tr", "en");
document.documentElement.lang = lang;
$("#home").href = "/" + lang + "/";
$("#solo").href = "../?lang=" + lang;
$("#solo").textContent = t("Tek kişilik oyunlar", "Solo games");
$("#lang").textContent = t("EN", "TR");
$("#lang").href = "?lang=" + t("en", "tr") + location.hash;
const titles = [
  t("Yörünge", "Orbit"),
  t("İkizler", "Twins"),
  t("Ada Avı", "Island Hop"),
];
const rules = [
  t(
    "Yatay, dikey veya çapraz dört taşı yan yana getir.",
    "Line up four pieces horizontally, vertically or diagonally.",
  ),
  t(
    "İki kart aç. Çifti bulursan tekrar oyna. En çok çifti toplayan kazanır.",
    "Turn over two cards. Keep your turn on a match. Most pairs wins.",
  ),
  t(
    "Kendi taşından komşu bir adaya yatay veya dikey ilerle. Ziyaret edilen adalar kapanır. Yolu biten pas geçer. En çok yıldızı topla.",
    "Move one island horizontally or vertically. Used islands close. Blocked players skip a turn. Collect the most stars.",
  ),
];
const faces = ["🍋", "🐋", "🪐", "🦊", "🌈", "🍄", "🌵", "🚀"];
const names = [t("Mercan", "Coral"), t("Deniz", "Ocean")];
const disk = "mo-duet-v1";
let me,
  code,
  side,
  room,
  net,
  ready = false,
  last = 0,
  closed = false,
  pending = null,
  game = 0,
  alt = false,
  old = "",
  flipTimer = 0,
  clock = 0,
  startTime = 0,
  fully = false;
const act = (id, label, cls = "") =>
  '<button class="' + cls + '" data-act="' + id + '">' + label + "</button>";
function remember() {
  try {
    sessionStorage.setItem(disk, JSON.stringify({ me, code, side, room }));
  } catch {
    /* tab only */
  }
}
function pretty(v) {
  return v.match(/.{1,4}/g).join("-");
}
function notice(text) {
  $("#note").textContent = text;
  setTimeout(() => ($("#note").textContent = ""), 2800);
}
function enter(prefill = "") {
  $("main").innerHTML =
    `<div class="eyebrow">DEV ARCADE &nbsp; / &nbsp; 02</div><h1>${t("İki kişilik oyunlar", "Games for two")}</h1><p>${t("Bir oyun seç ve oda aç. Davet bağlantısını arkadaşına gönder.", "Choose a game, create a room and send the invite link to a friend.")}</p>
 <div class="lobby"><div class="panel"><h2>${t("Oyun seç", "Pick a game")}</h2><div class="options">
 ${titles.map((name, i) => `<button data-act="pick${i}" aria-pressed="${i === game}"><span class="tile">${["● ○", "✦ ✦", "★"][i]}</span><span><b>${name}</b><small>${rules[i]}</small></span><i></i></button>`).join("")}
 </div>${act("host", t("Oda oluştur →", "Create a room →"), "primary wide")}
 <label class="alt"><input type="checkbox" id="backup">${t("Alternatif sunucuyu kullan", "Use alternate relay")}</label></div>
 <div class="panel join"><div class="stamp">✉</div><h2>${t("Davetin mi var?", "Got an invite?")}</h2><p>${t("Arkadaşının gönderdiği oda kodunu gir.", "Enter the room code your friend sent.")}</p>
 <form><label for="key">${t("Oda kodu", "Room code")}</label><input id="key" autocomplete="off" maxlength="26" spellcheck="false" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="primary wide" type="submit">${t("Odaya katıl", "Join room")}</button></form><p id="error" role="alert"></p></div></div>
 <footer>${t("Hesap gerekmez. Bağlanınca şifrelenmiş oyun verileri EMQX veya HiveMQ genel test sunucusundan geçer. Kod yalnızca bu maç içindir. Kişisel şifre kullanma.", "No sign-up. Encrypted game messages travel via the EMQX or HiveMQ public test relay when you connect. Use the game code only, never a personal password.")}</footer>`;
  if (prefill) {
    $("#key").value = pretty(prefill);
    $(".join").classList.add("invited");
    $(".join").scrollIntoView({ block: "nearest" });
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const v = normalize($("#key").value);
    if (!isCode(v)) {
      $("#error").textContent = t(
        "16 karakterli davet kodunu kontrol et.",
        "Check the 16-character invitation code.",
      );
      return;
    }
    openRoom(v, 2);
  };
}
function live() {
  return ready && !fully && room?.guest && Date.now() - last < 12500;
}
function state() {
  if (!ready)
    return Date.now() - startTime > 12000
      ? t(
          "Sunucuya ulaşılamadı. Yeniden deneniyor. Başka sunucu için yeni oda açabilirsin.",
          "Relay unavailable. Retrying. You can create another room on the alternate relay.",
        )
      : t("Sunucuya bağlanıyor…", "Connecting…");
  if (fully)
    return t("Bu odada iki oyuncu var.", "This room already has two players.");
  if (!room?.guest)
    return side === 1
      ? t("Rakibin bekleniyor…", "Waiting for your opponent…")
      : Date.now() - startTime > 12000
        ? t(
            "Oda bulunamadı. Kodu kontrol et. Oda sahibi sayfayı açık tutmalı.",
            "Room not found. Check the code. The host must keep the page open.",
          )
        : t("Oda aranıyor…", "Finding room…");
  return live()
    ? t("İkiniz de bağlısınız", "Both players online")
    : t("Rakibin bağlantısı bekleniyor…", "Waiting for reconnection…");
}
function invite() {
  return (
    location.origin + location.pathname + "?lang=" + lang + "#join=" + code
  );
}
function render() {
  const s = room?.state,
    online = live(),
    status = state();
  const id = [status, room?.rev, pending?.rev, fully].join("/");
  if (old === id) return;
  old = id;
  const label = t("Oda kodu", "Room code");
  $("main").innerHTML =
    `<div class="bar"><div class="eyebrow">DEV ARCADE / DUO</div>${act("leave", t("Odadan çık", "Leave room"))}</div>
 <div class="connection ${online ? "online" : ""}" role="status">${status}</div>
 ${
   !s || fully
     ? ""
     : `<div class="arena ${!room.guest ? "wait" : ""}"><div class="play panel"><div class="bar"><h2>${titles[games.indexOf(s.game)]}</h2><small>${t("El", "Round")} ${s.round}</small></div>
 <div class="players">${names
   .map(
     (
       n,
       i,
     ) => `<div class="p${i + 1} ${s.turn === i + 1 && !s.winner ? "active" : ""}"><b>${i ? "◆" : "●"} ${n} ${side === i + 1 ? t("(sen)", "(you)") : ""}</b>
 <small>${room.wins[i]} ${t("galibiyet", "wins")}${s.game === "orbit" ? "" : " · " + s.score[i] + t(" puan", " points")}</small></div>`,
   )
   .join("")}</div>
 <strong id="turn" role="status">${s.winner ? (s.winner === 3 ? t("Berabere!", "Draw!") : s.winner === side ? t("Kazandın!", "You won!") : t("Rakibin kazandı", "Opponent won")) : !online ? status : pending ? t("Hamle gönderiliyor…", "Sending move…") : s.second !== -1 ? t("Kartları hatırla…", "Remember the cards…") : s.turn === side ? t("Sıra sende", "Your turn") : t("Rakibin oynuyor", "Opponent’s turn")}</strong>
 <div class="board ${s.game}">${s.grid
   .map((v, i) => {
     const active = online && s.turn === side && !pending && allowed(s, i);
     const value =
       s.game === "pairs"
         ? faces[s.deck[i]] || "?"
         : s.game === "isles" && !v
           ? s.value[i] + "★"
           : s.game === "isles" && !s.at.includes(i)
             ? "·"
             : v === 1
               ? "●"
               : v === 2
                 ? "◆"
                 : "";
     return `<button class="p${v} ${s.last === i ? "last" : ""} ${s.win.includes(i) ? "win" : ""}" aria-label="${i + 1} ${value}" data-cell="${i}" ${active ? "" : "disabled"}>${value}</button>`;
   })
   .join("")}</div><p>${rules[games.indexOf(s.game)]}</p></div>
 <aside><div class="panel share"><h3>${label}</h3><code>${pretty(code)}</code>
 ${act("copy", t("Kodu kopyala", "Copy code"), "wide")}${act("invite", t("Davet bağlantısını kopyala", "Copy invite link"), "primary wide")}
 <p>${navigator.share ? act("share", t("Daveti paylaş", "Share invite"), "wide") : ""}${t("Oyun boyunca bu sayfayı açık tut. Yalnızca oyun arkadaşınla paylaş.", "Keep this page open while playing. Only share with your opponent.")}</p>
 </div>${
   s.winner
     ? `<div class="panel again"><h3>${t("Bir el daha?", "Play again?")}</h3>${side === 1 ? `<select aria-label="${t("Sonraki oyun", "Next game")}" id="choose">${titles.map((title, i) => '<option value="' + games[i] + '" ' + (room.next === games[i] ? "selected" : "") + ">" + title + "</option>").join("")}</select>` : titles[games.indexOf(room.next)]}
 ${room.votes[side - 1] ? "<p>" + t("Rakibin onayı bekleniyor.", "Waiting for confirmation.") + "</p>" : act("again", t("Hazırım", "Ready"), "wide primary")}</div>`
     : ""
 }</aside></div>`
 }
 <footer>${t("Bağlantı kesilirse aynı sekmeyi açık bırak. Tekrar bağlanmayı otomatik deneyeceğiz.", "Keep this tab open if disconnected. We will try to reconnect automatically.")}</footer>`;
}

function post(body) {
  if (net && ready)
    net
      .send({ ...body, from: me })
      .catch(() => notice(t("Mesaj gönderilemedi", "Send failed")));
}
function broadcast() {
  post({ type: "state", data: snapshot(room) });
}
function update() {
  remember();
  render();
  if (side === 1) {
    broadcast();
    if (room.state.second !== -1 && !flipTimer)
      flipTimer = setTimeout(() => {
        flipTimer = 0;
        if (hide(room.state)) {
          room.rev++;
          update();
        }
      }, 1350);
  }
}
function incoming(m) {
  if (!m || m.from === me || typeof m.from !== "string" || closed) return;
  if (side === 1) {
    if (m.type === "join" && room.guest && m.from !== room.guest) {
      post({ type: "full", to: m.from });
      return;
    }
    if (m.from !== room.guest && m.type !== "join") return;
    last = Date.now();
    if (apply(room, m.from, m)) update();
    else if (m.from === room.guest) {
      broadcast();
      render();
    }
  } else {
    if (m.type === "full" && m.to === me) {
      fully = true;
      render();
      return;
    }
    const r = m.data;
    if (
      m.type !== "state" ||
      !r ||
      r.guest !== me ||
      r.host !== m.from ||
      (room && room.host !== r.host) ||
      !Number.isInteger(r.rev) ||
      r.rev < (room?.rev || 0) ||
      !games.includes(r.state?.game)
    )
      return;
    last = Date.now();
    if (
      pending &&
      r.rev > pending.rev &&
      (pending.type !== "again" ||
        r.state.round !== pending.round ||
        r.next !== pending.next ||
        r.votes[1])
    )
      pending = null;
    room = r;
    update();
  }
}
function action(type, values = {}) {
  if (!live() || pending) return;
  const cmd = {
    type,
    ...values,
    rev: room.rev,
    round: room.state.round,
    next: room.next,
  };
  if (side === 1) {
    if (apply(room, me, cmd)) update();
  } else {
    pending = cmd;
    post(cmd);
    render();
  }
}
function ping() {
  if (ready && !fully) {
    if (side === 2) post(pending || { type: "join" });
    else if (room.guest) broadcast();
  }
  render();
}
async function openRoom(c, role, session) {
  code = c;
  side = role;
  me = session?.me || token();
  room = session?.room || (role === 1 ? lobby(games[game], me) : null);
  startTime = Date.now();
  history.replaceState(null, "", "#play=" + c);
  $("#lang").href = "?lang=" + t("en", "tr") + location.hash;
  remember();
  render();
  if (side === 1 && room.state.second !== -1) update();
  try {
    net = await connect(code, incoming, (ok) => {
      ready = ok;
      ping();
    });
    setInterval(ping, 4000);
    clock = setInterval(render, 1000);
  } catch {
    $(".connection").textContent = t(
      "Bağlantı başlatılamadı. Güncel bir tarayıcı ve HTTPS kullan.",
      "Connection failed. Use HTTPS and a modern browser.",
    );
  }
}
document.addEventListener("click", async (e) => {
  const button = e.target.closest("button");
  if (!button || button.disabled) return;
  const id = button.dataset.act;
  if (button.dataset.cell !== undefined) {
    action("move", { i: Number(button.dataset.cell) });
    return;
  }
  if (!id) return;
  if (id.startsWith("pick")) {
    game = Number(id.at(-1));
    document
      .querySelectorAll(".options button")
      .forEach((b, i) => b.setAttribute("aria-pressed", String(game === i)));
  }
  if (id === "host") {
    alt = $("#backup").checked;
    openRoom(makeCode(alt), 1);
  }
  if (id === "leave") {
    if (
      live() &&
      !confirm(t("Odadan çıkmak istiyor musun?", "Leave this room?"))
    )
      return;
    closed = true;
    clearInterval(clock);
    clearTimeout(flipTimer);
    net?.close();
    try {
      sessionStorage.removeItem(disk);
    } catch {}
    location.replace(location.pathname + "?lang=" + lang);
  }
  if (id === "share")
    try {
      await navigator.share({ title: "Dev Arcade", url: invite() });
    } catch {}
  if (id === "again") action("again");
  if (id === "copy" || id === "invite") {
    const txt = id === "copy" ? pretty(code) : invite();
    try {
      await navigator.clipboard.writeText(txt);
      notice(t("Kopyalandı", "Copied"));
    } catch {
      prompt(t("Kopyala", "Copy"), txt);
    }
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "choose") action("game", { game: e.target.value });
});
const hash = new URLSearchParams(location.hash.slice(1));
const existing = hash.get("play");
let saved;
try {
  saved = JSON.parse(sessionStorage.getItem(disk));
} catch {}
const key = normalize(hash.get("join") || existing || "");
if (existing && saved?.code === existing && isCode(existing))
  openRoom(existing, saved.side, saved);
else enter(isCode(key) ? key : "");

window.addEventListener("hashchange", () => location.reload());
