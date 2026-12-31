import { engine, seat } from "./board.js";
const drawings = {
  p: '<path d="M19 21a7 7 0 1 1 10 0c-3 3-1 8 5 14H14c6-6 8-11 5-14Z"/>',
  r: '<path d="M12 9h6v5h4V9h4v5h4V9h6v11l-5 4 2 11H15l2-11-5-4Z"/><path d="M13 20h22M17 24h14"/>',
  n: '<path d="M11 35q2-7 12-14l-9 5-5-6 8-8 1-6 7 4q14 2 12 25Z"/><circle cx="19" cy="16" r="1.3" fill="currentColor"/><path fill="none" d="M27 15q6 6 4 15"/>',
  b: '<path d="M17 27Q9 19 24 7q15 12 7 20l-1 3 5 5H13l5-5Z"/><path d="M17 27h14m-13 3h12M22 21l6-9"/><circle cx="24" cy="6" r="2.5"/>',
  q: '<path d="m9 15 7 6 1-10 7 9 7-9 1 10 7-6-8 15 3 5H14l3-5Z"/><path d="M16 27h16m-15 3h14"/><circle cx="9" cy="14" r="2.6"/><circle cx="17" cy="10" r="2.6"/><circle cx="31" cy="10" r="2.6"/><circle cx="39" cy="14" r="2.6"/>',
  k: '<path d="M24 5v10m-5-6h10"/><path d="M16 31Q3 14 18 16l6 6 6-6q15-2 2 15l2 4H14Z"/><path d="M16 30h16M24 21v6"/>',
};
export const icon = (p, color) =>
  `<svg aria-hidden="true" class="piece ${color}" data-kind="${p}" viewBox="0 0 48 48"><g stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${drawings[p]}<path d="M13 35h22l3 6H10Z"/></g></svg>`;
const names = {
  p: ["Piyon", "Pawn"],
  k: ["Şah", "King"],
  q: ["Vezir", "Queen"],
  b: ["Fil", "Bishop"],
  n: ["At", "Knight"],
  r: ["Kale", "Rook"],
};
export function chessPanel(s, side, can, sel, flip, promote, t, local, cpu, volume, shake) {
  const b = engine(s),
    white = ((local && !cpu) || side === s.white) !== flip;
  const legal = can && sel ? b.moves({ square: sel, verbose: true }) : [];
  const last = s.moves.at(-1) || "";
  const reason = {
    agree: t("Anlaşmalı beraberlik", "Agreed draw"),
    resign: t("Terk", "Resignation"),
    mate: t("Şah mat", "Checkmate"),
    stalemate: t("Pat", "Stalemate"),
    material: t("Yetersiz materyal", "Insufficient material"),
    repeat: t("Üç tekrar", "Threefold repetition"),
    fifty: t("50 hamle", "Fifty moves"),
  };
  const cells = Array.from({ length: 64 }, (_, index) => {
    const n = white ? index : 63 - index;
    const file = "abcdefgh"[n % 8],
      rank = 8 - Math.floor(n / 8),
      sq = file + rank,
      p = b.get(sq);
    const target = legal.find((m) => m.to === sq);
    const cls = [
      ((n % 8) + rank) % 2 ? "dark" : "pale",
      sq === sel ? "selected" : "",
      last.includes(sq) ? "recent" : "",
      p?.type === "k" && b.isCheck() && b.turn() === p.color ? "danger" : "",
      target ? (target.captured ? "capture" : "legal") : "",
    ].join(" ");
    const label =
      sq +
      (p
        ? " " +
          (p.color === "w" ? t("Beyaz", "White") : t("Siyah", "Black")) +
          " " +
          t(...names[p.type])
        : "");
    return `<button data-sq="${sq}" aria-label="${label}" class="${cls}" ${!can || promote ? "disabled" : ""}>${p ? icon(p.type, p.color) : ""}${index % 8 === 0 ? "<i>" + rank + "</i>" : ""}${index >= 56 ? "<em>" + file + "</em>" : ""}</button>`;
  }).join("");
  const moves = b.history({ verbose: true });
  const captured = (color) =>
    moves
      .filter((m) => m.color === color && m.captured)
      .map((m) => icon(m.captured, color === "w" ? "b" : "w"))
      .join("");
  const btn = (k, x) => '<button data-act="' + k + '">' + x + "</button>";
  const response = s.offer
    ? (s.offer.type === "undo"
        ? t("Geri alma isteği", "Takeback requested")
        : t("Beraberlik teklifi", "Draw offered")) +
      (s.offer.side !== side
        ? btn("accept", t("Kabul", "Accept")) +
          btn("decline", t("Reddet", "Decline"))
        : btn("decline", t("İptal", "Cancel")))
    : "";
  return `<div class="chessline"><b>${s.winner ? reason[s.reason] : b.isCheck() ? t("Şah!", "Check!") : b.turn() === "w" ? t("Beyaz oynar", "White to move") : t("Siyah oynar", "Black to move")}</b><button data-act="view" aria-pressed="${volume}">3D</button><button data-act="shake" aria-pressed="${shake}">${t("Sarsıntı","Shake")} ${shake?"✓":"–"}</button>${btn("flip", t("Tahtayı çevir", "Flip board"))}</div>
 ${promote ? '<div class="promote">' + t("Terfi", "Promote") + ["q", "r", "b", "n"].map((p) => '<button data-promote="' + p + '" aria-label="' + t(...names[p]) + '">' + icon(p, b.turn()) + "</button>").join("") + btn("cancel", "×") + "</div>" : ""}
 <div class="studio"><div class="board chess">${cells}</div></div>
 <div class="ledger panel">
 <div class="taken">${t("Alınan taşlar", "Captured")} · ${captured("w")}${captured("b")}</div>
 <div class="chessline">${!s.winner ? (local ? (s.moves.length > (cpu && s.white===2 ? 1 : 0) ? btn("takeback", t("Geri al", "Undo")) : "") : response || (s.moves.length ? btn("undo", t("Geri alma iste", "Ask to undo")) : "") + btn("draw", t("Beraberlik öner", "Offer draw"))) + btn("resign", t("Terk et", "Resign")) : ""}</div>
 <div class="chessline"><b>${t("Hamleler", "Moves")} · ${moves.length}</b>${btn("pgn", "PGN ↓")}</div><div class="history">${moves.map((m, i) => (i % 2 ? "" : "<small>" + (1 + i / 2) + ".</small>") + "<span>" + m.san + "</span>").join("")}</div></div>`;
}
export function download(s, players) {
  const b = engine(s);
  b.header(
    "Event",
    "Duet",
    "White",
    players[s.white - 1],
    "Black",
    players[2 - s.white],
    "Result",
    s.winner === 3
      ? "1/2-1/2"
      : !s.winner
        ? "*"
        : s.winner === s.white
          ? "1-0"
          : "0-1",
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([b.pgn()], { type: "application/x-chess-pgn" }),
  );
  a.download = "duet-" + s.round + ".pgn";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
