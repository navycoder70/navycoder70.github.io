import { Chess } from "./chess.js";

// The wire format keeps only coordinate moves. Replaying them restores castling,
// en passant and the position counts required for threefold repetition.
let cached,
  history = "";
export function engine(s) {
  const key = s.moves.join(" ");
  if (cached && history === key) return cached;
  const b = new Chess();
  const moves = history ? history.split(" ") : [];
  const append =
    cached &&
    key.startsWith(history + " ") &&
    moves.length + 1 === s.moves.length;
  const game = append ? cached : b;
  for (const m of append ? s.moves.slice(-1) : s.moves) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)) throw Error("Bad move");
    game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  }
  cached = game;
  history = key;
  return game;
}
export const seat = (s, color) => (color === "w" ? s.white : 3 - s.white);
function sync(s) {
  const board = engine(s);
  s.turn = seat(s, board.turn());
  s.reason = board.isCheckmate()
    ? "mate"
    : board.isStalemate()
      ? "stalemate"
      : board.isInsufficientMaterial()
        ? "material"
        : board.isThreefoldRepetition()
          ? "repeat"
          : board.isDrawByFiftyMoves()
            ? "fifty"
            : "";
  s.winner = s.reason === "mate" ? 3 - s.turn : s.reason ? 3 : 0;
  s.offer = null;
}
export function chessAction(s, side, req) {
  if (s.game !== "chess" || s.winner || ![1, 2].includes(side)) return false;
  if (req.type === "move") {
    if (
      s.turn !== side ||
      typeof req.i !== "string" ||
      !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(req.i)
    )
      return false;
    const valid = engine(s)
      .moves({ square: req.i.slice(0, 2), verbose: true })
      .some((m) => m.lan === req.i);
    if (!valid) return false;
    s.moves.push(req.i);
    sync(s);
  } else if (req.type === "resign") {
    s.reason = "resign";
    s.winner = 3 - side;
    s.offer = null;
  } else if (req.type === "draw" || req.type === "undo") {
    if (s.offer || (req.type === "undo" && !s.moves.length)) return false;
    s.offer = { type: req.type, side };
  } else if (req.type === "decline" && s.offer) {
    s.offer = null;
  } else if (req.type === "accept" && s.offer && s.offer.side !== side) {
    if (s.offer.type === "draw") {
      s.winner = 3;
      s.reason = "agree";
      s.offer = null;
    } else {
      s.moves.pop();
      sync(s);
    }
  } else return false;
  return true;
}
