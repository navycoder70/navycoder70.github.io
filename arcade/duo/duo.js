import { engine } from "./board.js";
import { chessPanel, download } from "./chess-ui.js";
import { games, apply, snapshot, view, allowed, hide, lobby } from "./rules.js";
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
  t("Satranç", "Chess"),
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
  t(
    "Taş seç, işaretli kareye oyna. Rok, geçerken alma, terfi ve mat kuralları geçerli.",
    "Select a piece, then a marked square. Castling, en passant, promotion and checkmate are supported.",
  ),
];
const faces = ["🍋", "🐋", "🪐", "🦊", "🌈", "🍄", "🌵", "🚀"];
const defaults = [t("Mercan", "Coral"), t("Deniz", "Ocean")];
const disk = "mo-duet-v1";
let myName = "";
function nickname(value) {
  if (typeof value !== "string") return "";
  return [...value.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} ._'’-]/gu, "").trim().replace(/\s+/g, " ")].slice(0, 20).join("");
}
function playerNames() {
  return defaults.map((fallback, i) => nickname(room?.names?.[i]) || fallback);
}
let me,
  code,
  side,
  room,
  net,
  ready = false,
  last = 0,
  closed = false,
  pending = null,
  game = params.get("game") === "chess" ? 3 : 0,
  local = false,
  departed = false,
  selected = "",
  promotion = "",
  flipped = false,
  selectionRev = -1,
  pulse = 0,
  alt = false,
  old = "",
  flipTimer = 0,
  clock = 0,
  startTime = 0,
  fully = false;
const act = (id, label, cls = "") =>
  '<button class="' + cls + '" data-act="' + id + '">' + label + "</button>";
function remember() {
  if (local) return;
  try {
    sessionStorage.setItem(disk, JSON.stringify({ me, code, side, room, myName }));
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
 <div class="nick"><label for="nickname">${t("Oyuncu adın", "Your name")}</label><input autocomplete="off" id="nickname" maxlength="20" placeholder="${t("Takma ad (isteğe bağlı)", "Nickname (optional)")}"><small>${t("Rakibin bu adı görür. Boş bırakırsan oyun bir ad seçer.", "Your opponent sees this name. Leave blank for a default.")}</small></div>
 <div class="lobby"><div class="panel"><h2>${t("Oyun seç", "Pick a game")}</h2><div class="options">
 ${titles.map((name, i) => `<button data-act="pick${i}" aria-pressed="${i === game}"><span class="tile">${["● ○", "✦ ✦", "★", "♞"][i]}</span><span><b>${name}</b><small>${rules[i]}</small></span><i></i></button>`).join("")}
 </div>${act("host", t("Oda oluştur →", "Create a room →"), "primary wide")}
 <label class="second" for="second">${t("Aynı cihazda ikinci oyuncu", "Second player on this device")}<input id="second" autocomplete="off" maxlength="20" placeholder="${defaults[1]}"></label>
 ${act("local", t("Aynı cihazda oyna", "Play on one device"), "wide local")}<label class="alt"><input type="checkbox" id="backup">${t("Önce diğer sunucuyu dene", "Try the other relay first")}</label></div>
 <div class="panel join"><div class="stamp">✉</div><h2>${t("Davetin mi var?", "Got an invite?")}</h2><p>${t("Davet bağlantısını veya oda kodunu yapıştır.", "Paste an invite link or room code.")}</p>
 <form><label for="key">${t("Oda kodu", "Room code")}</label><input id="key" autocomplete="off" maxlength="1024" spellcheck="false" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="primary wide" type="submit">${t("Odaya katıl", "Join room")}</button></form><p id="error" role="alert"></p></div></div>
 <footer>${t("Hesap gerekmez. Bağlanınca şifrelenmiş oyun verileri EMQX veya HiveMQ genel test sunucusundan geçer. Kod yalnızca bu maç içindir. Kişisel şifre kullanma.", "No sign-up. Encrypted game messages travel via the EMQX or HiveMQ public test relay when you connect. Use the game code only, never a personal password.")}</footer>`;
  if (prefill) {
    $("#key").value = pretty(prefill);
    $(".join").classList.add("invited");
    $("#nickname").focus();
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
    if (saved?.code === v && saved.side === 2) openRoom(v, 2, saved);
    else openRoom(v, 2);
  };
}
function live() {
  return (
    local ||
    (ready && !departed && !fully && room?.guest && Date.now() - last < 12500)
  );
}
function state() {
  if (local) return t("Aynı cihaz · İki oyuncu", "One device · Two players");
  if (departed)
    return t(
      "Rakibin odadan ayrıldı. Yeni bir oda açabilirsin.",
      "Your opponent left. Create a new room.",
    );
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
  const names = playerNames(),
    s = room && view(room.state),
    online = live(),
    status = state();
  if (selectionRev !== room?.rev) {
    selected = promotion = "";
    selectionRev = room?.rev;
  }
  const id = [
    ...names,
    selected,
    flipped,
    promotion,
    status,
    room?.rev,
    pending?.rev,
    fully,
  ].join("/");
  if (old === id) return;
  old = id;
  const label = t("Oda kodu", "Room code");
  $("main").innerHTML =
    `<div class="bar"><div class="eyebrow">DEV ARCADE / DUO</div>${act("leave", t("Odadan çık", "Leave room"))}</div>
 <div class="connection ${online ? "online" : ""}" role="status">${status}</div>
 ${
   !s || fully
     ? ""
     : `<div class="arena ${local ? "localgame" : ""} ${!room.guest ? "wait" : ""}"><div class="play panel"><div class="bar"><h2>${titles[games.indexOf(s.game)]}</h2><small>${t("El", "Round")} ${s.round}</small></div>
 <div class="players">${names
   .map(
     (
       n,
       i,
     ) => `<div class="p${i + 1} ${s.turn === i + 1 && !s.winner ? "active" : ""}"><b>${i ? "◆" : "●"} ${n} ${!local && side === i + 1 ? t("(sen)", "(you)") : ""}</b>
 <small>${room.wins[i]} ${t("galibiyet", "wins")}${s.game === "chess" ? " · " + (s.white === i + 1 ? t("Beyaz", "White") : t("Siyah", "Black")) : s.game === "orbit" ? "" : " · " + s.score[i] + t(" puan", " points")}</small></div>`,
   )
   .join("")}</div>
 <strong id="turn" role="status">${s.winner ? (s.winner === 3 ? t("Berabere!", "Draw!") : local ? names[s.winner - 1] + t(" kazandı!", " wins!") : s.winner === side ? t("Kazandın!", "You won!") : names[s.winner - 1] + t(" kazandı!", " wins!")) : !online ? status : pending ? t("Hamle gönderiliyor…", "Sending move…") : s.second !== -1 ? t("Kartları hatırla…", "Remember the cards…") : local ? t("Sıra · ", "Turn · ") + names[s.turn - 1] : s.turn === side ? t("Sıra sende", "Your turn") : t("Sıra · ", "Turn · ") + names[s.turn - 1]}</strong>
 ${
   s.game === "chess"
     ? chessPanel(
         s,
         side,
         online && !pending && (local || side === s.turn),
         selected,
         flipped,
         promotion,
         t,
         local,
       )
     : `<div class="board ${s.game}">${s.grid
         .map((v, i) => {
           const active =
             online && (local || s.turn === side) && !pending && allowed(s, i);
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
         .join("")}</div>`
 }<p>${rules[games.indexOf(s.game)]}</p></div>
 <aside>${
   local
     ? ""
     : `<div class="panel share"><h3>${label}</h3><code>${pretty(code)}</code>
 ${act("copy", t("Kodu kopyala", "Copy code"), "wide")}${act("invite", t("Davet bağlantısını kopyala", "Copy invite link"), "primary wide")}
 <p>${navigator.share ? act("share", t("Daveti paylaş", "Share invite"), "wide") : ""}${t("Oyun boyunca bu sayfayı açık tut. Yalnızca oyun arkadaşınla paylaş.", "Keep this page open while playing. Only share with your opponent.")}</p>
 </div>`
 } ${
   s.winner
     ? `<div class="panel again"><h3>${t("Bir el daha?", "Play again?")}</h3>${side === 1 ? `<select aria-label="${t("Sonraki oyun", "Next game")}" id="choose">${titles.map((title, i) => '<option value="' + games[i] + '" ' + (room.next === games[i] ? "selected" : "") + ">" + title + "</option>").join("")}</select>` : titles[games.indexOf(room.next)]}
 ${local ? act("again", t("Yeni el", "New round"), "wide primary") : room.votes[side - 1] ? "<p>" + t("Rakibin onayı bekleniyor.", "Waiting for confirmation.") + "</p>" : act("again", t("Hazırım", "Ready"), "wide primary")}</div>`
     : ""
 }</aside></div>`
 }
 <footer>${local ? "" : t("Bağlantı kesilirse aynı sekmeyi açık bırak. Tekrar bağlanmayı otomatik deneyeceğiz.", "Keep this tab open if disconnected. We will try to reconnect automatically.")}</footer>`;
  const log = $(".history");
  if (log) log.scrollTop = log.scrollHeight;
}

function post(body) {
  if (net && ready)
    net
      .send({ ...body, from: me })
      .catch(() => notice(t("Mesaj gönderilemedi", "Send failed")));
}
function broadcast(reject) {
  if (!local) post({ type: "state", reject, data: snapshot(room) });
}
function update() {
  remember();
  render();
  if (side === 1) {
    broadcast();

    if (room.state.second !== -1 && local) beginHide();
  } else if (room?.state.second !== -1 && room)
    post({ type: "seen", rev: room.rev });
}
// Start the memory interval only after both screens received the mismatch.
function beginHide() {
  if (flipTimer || room.state.second === -1) return;
  flipTimer = setTimeout(() => {
    flipTimer = 0;
    if (hide(room.state)) {
      room.rev++;
      update();
    }
  }, 1550);
}
function incoming(m) {
  if (!m || m.from === me || typeof m.from !== "string" || closed) return;
  if (
    m.type === "leave" &&
    room &&
    m.from === (side === 1 ? room.guest : room.host)
  ) {
    departed = true;
    pending = null;
    render();
    return;
  }
  if (departed) return;
  if (side === 1) {
    if (m.type === "join" && room.guest && m.from !== room.guest) {
      post({ type: "full", to: m.from });
      return;
    }
    if (m.from !== room.guest && m.type !== "join") return;
    last = Date.now();
    if (m.type === "seen") {
      if (m.rev === room.rev) beginHide();
      return;
    }
    if (apply(room, m.from, m)) {
      if (m.type === "join") room.names = [myName, nickname(m.name)];
      update();
    }
    else if (m.from === room.guest) {
      broadcast(m.request);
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
    if (pending?.request && m.reject === pending.request) pending = null;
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
    request: token(),
    ...values,
    rev: room.rev,
    round: room.state.round,
    next: room.next,
  };
  if (local) {
    const actor = room.state.turn === 1 ? room.host : room.guest;
    if (type === "again") {
      apply(room, room.host, cmd);
      apply(room, room.guest, { ...cmd, rev: room.rev });
    } else if (type === "takeback") {
      if (apply(room, room.host, { ...cmd, type: "undo" }))
        apply(room, room.guest, { type: "accept", rev: room.rev });
    } else apply(room, type === "game" ? room.host : actor, cmd);
    update();
  } else if (side === 1) {
    if (apply(room, me, cmd)) update();
  } else {
    pending = cmd;
    post(cmd);
    render();
  }
}
function ping() {
  if (ready && !fully && !departed && !closed) {
    if (side === 2) post(pending || { type: "join", name: myName });
    else if (room.guest) broadcast();
  }
  render();
}
async function openRoom(c, role, session) {
  code = c;
  side = role;
  me = session?.me || token();
  room = session?.room || (role === 1 ? lobby(games[game], me) : null);
  myName = nickname(session ? session.myName ?? room?.names?.[role-1] : $("#nickname").value);
  if (role === 1 && !room.names) room.names = [myName, ""];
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
    pulse = setInterval(ping, 3000);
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
  if (button.dataset.sq || button.dataset.promote) {
    const s = room.state;
    if (
      !live() ||
      pending ||
      s.winner ||
      s.game !== "chess" ||
      (!local && s.turn !== side)
    )
      return;
    const sq = button.dataset.sq,
      b = engine(s);
    if (button.dataset.promote) {
      if (promotion) action("move", { i: promotion + button.dataset.promote });
    } else if (b.get(sq)?.color === b.turn()) {
      selected = selected === sq ? "" : sq;
    } else if (selected) {
      const target = b
        .moves({ square: selected, verbose: true })
        .find((m) => m.to === sq);
      if (target?.promotion) promotion = selected + sq;
      else if (target) action("move", { i: target.lan });
      else selected = "";
    }
    render();
    return;
  }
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
  if (id === "local") {
    local = true;
    side = 1;
    me = "one";
    room = lobby(games[game], me);
    room.names = [nickname($("#nickname").value), nickname($("#second").value)];
    apply(room, "two", { type: "join" });
    update();
    return;
  }
  if (id === "flip") {
    flipped = !flipped;
    render();
  }
  if (id === "cancel") {
    promotion = selected = "";
    render();
  }
  if (id === "pgn") download(room.state, playerNames());
  if (["undo", "takeback", "draw", "accept", "decline"].includes(id))
    action(id);
  if (
    id === "resign" &&
    confirm(t("Bu oyunu terk etmek istiyor musun?", "Resign this game?"))
  )
    action(id);
  if (id === "host") {
    alt = $("#backup").checked;
    openRoom(makeCode(!alt), 1);
  }
  if (id === "leave") {
    if (
      live() &&
      !confirm(t("Odadan çıkmak istiyor musun?", "Leave this room?"))
    )
      return;
    closed = true;
    clearInterval(pulse);
    if (!local && ready && !departed) {
      await net?.send({ type: "leave", from: me }).catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, 180));
    }
    clearInterval(clock);
    clearTimeout(flipTimer);
    net?.close();
    try {
      if (!local) sessionStorage.removeItem(disk);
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
if (saved?.code === key && isCode(key) && (existing || saved.side === 2))
  openRoom(key, saved.side, saved);
else enter(isCode(key) ? key : "");

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && net && !closed) ping();
});
window.addEventListener("hashchange", () => location.reload());
