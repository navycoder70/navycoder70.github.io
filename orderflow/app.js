import { $, t, layout, param } from "./shared.js";
import { ledger } from "./logic.js";
const api = param.get("api") === "1";
if (api) $("#lang").href += "&api=1";
layout(
  t("Reserve an order", "Sipariş rezervasyonu"),
  t(
    "Send a request twice. Check whether the same order takes stock twice.",
    "Aynı isteği iki kez gönder. Stoktan ikinci kez ürün düşüp düşmediğini kontrol et.",
  ),
  '<div class="row"><h2>Dock A / USB-C</h2><div class="pill">' +
    (api ? "ASP.NET Core" : t("Browser simulation", "Tarayıcı simülasyonu")) +
    '</div></div><div class="blocks"></div><div class="row"><b id="stock" class="num"></b><small>' +
    t("AVAILABLE", "KALAN ADET") +
    '</small></div><hr><div class="row"><b id="key"></b><label>' +
    t("Units", "Adet") +
    ' <input type="number" min="1" max="99" value="4" required></label></div><div class="line"><button class="primary" id="send">' +
    t("Reserve", "Ayır") +
    '</button><button id="again">' +
    t("Retry", "Tekrar gönder") +
    '</button><button id="next">' +
    t("New key", "Yeni anahtar") +
    "</button></div><p>" +
    t(
      "Change units under the same key to trigger a conflict.",
      "Çakışmayı görmek için aynı anahtarla adedi değiştir.",
    ) +
    "</p>",
  '<small>POST /api/orders</small><pre></pre><p id="message" aria-live="polite"></p><hr><h2>' +
    t("Request log", "İstek kaydı") +
    '</h2><div id="history"></div>' +
    (api
      ? ""
      : '<div class="line"><button id="reset">' +
        t("Reset", "Sıfırla") +
        "</button></div>"),
);
const reserve = ledger();
let n = 1,
  last;
const messages = {
  200: t(
    "Already reserved. No additional deduction.",
    "Daha önce ayrıldı. Stok tekrar düşmedi.",
  ),
  201: t("Reservation created.", "Rezervasyon oluşturuldu."),
  409: t(
    "Conflict. Use a new key for a different quantity.",
    "Çakışma. Farklı miktar için yeni anahtar kullan.",
  ),
  422: t("Insufficient stock.", "Yetersiz stok."),
  400: t("Invalid request.", "Geçersiz istek."),
};
function draw(stock) {
  $(".blocks").innerHTML = Array.from(
    { length: 12 },
    (_, i) => '<i class="' + (i < stock ? "" : "off") + '"></i>',
  ).join("");
  $("#stock").textContent = stock + " / 12";
}
function preview() {
  $("#key").textContent = "ORD-" + n;
  $("pre").textContent = JSON.stringify(
    { key: "ORD-" + n, qty: $("input").valueAsNumber },
    null,
    2,
  );
  $("#again").disabled = !last;
}
async function send(order) {
  if (!order || !Number.isInteger(order.qty) || order.qty < 1 || order.qty > 99)
    return $("input").reportValidity();
  document
    .querySelectorAll("button,input")
    .forEach((el) => (el.disabled = true));
  try {
    const { code, stock } = api
      ? await (
          await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(order),
          })
        ).json()
      : reserve(order);
    last = order;
    draw(stock);
    $("#message").textContent = code + " · " + messages[code];
    const row = document.createElement("div");
    row.textContent =
      order.key + " × " + order.qty + " → " + code + " · " + stock + "/12";
    $("#history").prepend(row);
  } catch {
    $("#message").textContent = t(
      "Cannot reach the local API.",
      "Yerel API’ye ulaşılamadı.",
    );
  } finally {
    document
      .querySelectorAll("button,input")
      .forEach((el) => (el.disabled = false));
    preview();
  }
}
$("#send").onclick = () =>
  send({ key: "ORD-" + n, qty: $("input").valueAsNumber });
$("#again").onclick = () => {
  $("input").value = last.qty;
  send(last);
};
$("#next").onclick = () => {
  n++;
  last = null;
  preview();
};
$("input").oninput = preview;
if (!api) $("#reset").onclick = () => location.reload();
preview();
draw(api ? (await (await fetch("/api/stock")).json()).stock : 12);
