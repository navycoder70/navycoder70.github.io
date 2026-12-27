import { $, layout, t } from "./shared.js";
import {
  data,
  jobs,
  pack,
  goals,
  select,
  confidence,
  errors,
  best,
} from "./logic.js";
$("#duo").textContent = t("Play with a friend · 4 online games →","Arkadaşınla oyna · 4 çevrimiçi oyun →");
$("#duo").href = "./duo/?lang=" + t("en","tr");
const games = ["queue", "sql", "ai"],
  labels = [
    t("Load balancer", "Yük dengele"),
    t("SQL hunt", "SQL avı"),
    t("AI threshold", "YZ eşiği"),
  ];
let game = Math.max(0, games.indexOf(location.hash.slice(1))),
  level = 0,
  moves = [],
  won = false,
  progress = {};
try {
  progress = JSON.parse(localStorage.devArcadeV1 || "{}") || {};
} catch {}
function start() {
  won = false;
  moves = [];
  const leads = [
    t(
      "Fit six jobs on three servers. Each server holds six units.",
      "Altı işi üç sunucuya sığdır. Her sunucunun kapasitesi altı birim.",
    ),
    t(
      "Match every dashed card with one SQL filter.",
      "Tek bir SQL filtresiyle kesik çizgili kartların tamamını seç.",
    ),
    t(
      "Choose a threshold that minimizes the cost of incorrect predictions.",
      "Hatalı tahminlerin maliyetini en aza indiren karar eşiğini seç.",
    ),
  ];
  history.replaceState(null, "", "#" + games[game]);
  $("#lang").href = "?lang=" + t("tr", "en") + "#" + games[game];
  $("nav").innerHTML = labels
    .map(
      (s, i) =>
        '<button class="' +
        (i === game ? "active" : "") +
        '">' +
        s +
        "</button>",
    )
    .join("");
  document.querySelectorAll("nav button").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        game = i;
        level = 0;
        start();
      }),
  );
  layout(
    labels[game],
    leads[game],
    '<div class="row"><h2>' +
      t("Level", "Seviye") +
      " 0" +
      (level + 1) +
      ' / 03</h2><button id="restart">↻ ' +
      t("Restart", "Baştan") +
      '</button></div><div id="board"></div>',
    "<small>" +
      t("CHALLENGES COMPLETED", "TAMAMLANAN GÖREV") +
      '</small><div class="num" id="score"></div><p id="message" aria-live="polite"></p><button id="next" hidden></button><hr><h2>' +
      t("Why this matters", "Neden önemli?") +
      "</h2><p>" +
      [
        t(
          "Large jobs need contiguous capacity on one server. Plan ahead before placing smaller tasks.",
          "Büyük işler tek sunucuda yeterli boşluk ister. Küçük işleri dağıtmadan önce sıraya bak.",
        ),
        t(
          "AND keeps only rows that match both conditions. The lower bound is inclusive.",
          "AND yalnızca iki koşulu da sağlayan satırları getirir. Alt sınır sonuca dahildir.",
        ),
        t(
          "Lower thresholds catch more positives but can increase false alarms. The cheapest error depends on the task.",
          "Düşük eşik daha çok pozitifi yakalar, yanlış alarmları da artırabilir. Hata maliyeti probleme göre değişir.",
        ),
      ][game] +
      "</p>",
  );
  $("#restart").onclick = start;
  $("#next").onclick = () => {
    if (++level === 3) {
      game = (game + 1) % 3;
      level = 0;
    }
    start();
  };
  score();
  [queue, sql, ai][game]();
}
function score() {
  $("#score").textContent = Object.keys(progress).length + " / 9";
}
function message(text) {
  $("#message").textContent = text;
}
function win() {
  won = true;
  progress[game + "-" + level] = 1;
  try {
    localStorage.devArcadeV1 = JSON.stringify(progress);
  } catch {}
  score();
  message(t("Correct! Level complete.", "Başardın! Seviye tamamlandı."));
  $("#next").hidden = false;
  $("#next").textContent =
    (level === 2
      ? t("Next game", "Sıradaki oyun")
      : t("Next level", "Sonraki seviye")) + " →";
  document
    .querySelectorAll("#board button,#board select,#board input")
    .forEach((x) => (x.disabled = true));
}
function queue() {
  const seq = jobs[level],
    loads = pack(seq, moves);
  $("#board").innerHTML =
    '<div class="line">' +
    seq
      .map(
        (n, i) =>
          '<div class="tile ' +
          (i === moves.length ? "current" : i < moves.length ? "hit" : "") +
          '">' +
          (i < moves.length ? "✓ " : "") +
          n +
          "</div>",
      )
      .join("") +
    '</div><div class="lane">' +
    loads
      .map(
        (n, i) =>
          "<button><b>" +
          String.fromCharCode(65 + i) +
          " · " +
          n +
          "/6</b>" +
          Array.from(
            { length: 6 },
            (_, j) => '<i class="' + (j >= 6 - n ? "used" : "") + '"></i>',
          ).join("") +
          "</button>",
      )
      .join("") +
    '</div><button id="undo">← ' +
    t("Undo", "Geri al") +
    "</button>";
  $("#undo").disabled = !moves.length;
  $("#undo").onclick = () => {
    moves.pop();
    queue();
  };
  document.querySelectorAll(".lane button").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (loads[i] + seq[moves.length] > 6)
          return message(
            t(
              "Not enough space. Try another server or undo.",
              "Yeterli alan yok. Başka sunucu seç veya geri al.",
            ),
          );
        moves.push(i);
        queue();
      }),
  );
  if (moves.length === 6) return win();
  message(
    t("Choose a server for the next job", "Sıradaki iş için sunucu seç") +
      " · " +
      seq[moves.length],
  );
}
function sql() {
  const target = select(...goals[level]);
  $("#board").innerHTML =
    '<div class="tiles"></div><div class="line"><label>zone <select id="zone"><option value="0">A</option><option value="1">B</option></select></label><label>units ≥ <select id="min">' +
    [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "<option>" + n + "</option>").join("") +
    '</select></label></div><pre></pre><button class="primary">' +
    t("Run query", "Sorguyu çalıştır") +
    "</button>";
  function check(run) {
    const a = +$("#zone").value,
      b = +$("#min").value,
      found = select(a, b);
    $("pre").textContent =
      "SELECT * FROM orders\nWHERE zone = '" +
      (a ? "B" : "A") +
      "' AND units >= " +
      b;
    $(".tiles").innerHTML = data
      .map(
        ([z, n], i) =>
          '<div class="tile ' +
          (target[i] ? "target " : "") +
          (run && found[i] ? (target[i] ? "hit" : "bad") : "") +
          '">' +
          (z ? "B" : "A") +
          " · " +
          n +
          "</div>",
      )
      .join("");
    if (!run)
      return message(
        t(
          "Each card shows zone and units.",
          "Kartlarda bölge ve adet yazıyor.",
        ),
      );
    const diff = found.filter((v, i) => v !== target[i]).length;
    if (diff) message(t("Mismatched rows", "Eşleşmeyen satır") + " · " + diff);
    else win();
  }
  $("#board").onchange = () => check(false);
  $("#board button").onclick = () => check(true);
  check(false);
}
function ai() {
  $("#board").innerHTML =
    '<div class="tiles"></div><label for="threshold">' +
    t("Positive if probability ≥ ", "Pozitif kabul et ≥ ") +
    '<output></output>%</label><input id="threshold" type="range" min="0" max="100" value="50"><p id="cost"></p><div class="line"><button class="primary">' +
    t("Check threshold", "Eşiği sına") +
    "</button></div>";
  function change() {
    const k = +$("input").value;
    $("output").value = k;
    $(".tiles").innerHTML = confidence[level]
      .map(
        ([p, y]) =>
          '<div class="tile ' +
          (p >= k === !!y ? "hit" : "bad") +
          '">' +
          p +
          "%<small>" +
          t("Actual ", "Gerçek ") +
          (y ? "+" : "−") +
          "</small></div>",
      )
      .join("");
    const { fp, fn, loss } = errors(level, k);
    $("#cost").textContent =
      t("False alarms", "Yanlış alarm") +
      " " +
      fp +
      " × 1 + " +
      t("misses", "kaçırılan") +
      " " +
      fn +
      " × " +
      (level === 1 ? 3 : 1) +
      " = " +
      loss;
    message(t("Target cost", "Hedef maliyet") + " · " + best(level));
  }
  $("input").oninput = change;
  $("#board button").onclick = () =>
    errors(level, +$("input").value).loss === best(level)
      ? win()
      : message(
          t(
            "Try moving the threshold past a wrong prediction.",
            "Eşiği hatalı bir tahminin diğer tarafına taşı.",
          ),
        );
  change();
}
start();
