import { Chess } from "./chess.js";

const value = { p:100, n:320, b:335, r:505, q:930, k:0 };
const MATE = 50000;
const square = i => "abcdefgh"[i & 7] + (8 - (i >> 4));
const lan = m => square(m.from) + square(m.to) + (m.promotion || "");

// The search owns a disposable Chess instance. Internal 0x88 moves in
// the pinned chess.js 1.4 avoid building SAN strings at every node.
function evaluate(b) {
  let score = 0, bishops = 0;
  for (let i = 0; i < 120; i++) {
    if (i & 8) { i += 7; continue; }
    const p = b._board[i];
    if (!p) continue;
    const sign = p.color === "w" ? 1 : -1;
    const x = i & 7, y = sign > 0 ? 7 - (i >> 4) : i >> 4;
    const center = 7 - Math.abs(x - 3.5) - Math.abs(y - 3.5);
    let bonus = 0;
    switch (p.type) {
      case "p": bonus = y * 6 + (x === 3 || x === 4 ? center * 4 : 0) + (y >= 5 ? 28 : 0); break;
      case "n": bonus = center * 9 - (y === 0 ? 10 : 0); break;
      case "b": bonus = center * 4 + (y ? 12 : 0); bishops += sign; break;
      case "r": bonus = y === 6 ? 22 : center; break;
      case "q": bonus = center * 2; break;
      case "k": bonus = y === 0 && (x === 2 || x === 6) ? 40 : -center * 4; break;
    }
    score += sign * (value[p.type] + bonus);
  }
  if (Math.abs(bishops) === 2) score += bishops * 10;
  return b.turn() === "w" ? score : -score;
}
const priority = m => (m.captured ? 10000 + 10*value[m.captured] - value[m.piece] : 0)
  + (m.promotion ? value[m.promotion] : 0);

export function chooseMove(history, level, { fen, random = Math.random, budget } = {}) {
  const b = new Chess(fen);
  for (const move of history) b.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
  if (b.isGameOver()) return null;
  const root = b._moves();
  if (level === "easy") {
    // A fallible opponent that favours immediate captures, with no lookahead.
    const choices = root.filter(m => (m.captured || m.promotion) && (!m.promotion || m.promotion === "q"));
    const bag = choices.length && random() < .55 ? choices : root;
    return lan(bag[Math.floor(random()*bag.length)]);
  }
  const advanced = level === "hard";
  const end = performance.now() + (budget ?? (advanced ? 1350 : 360));
  const timeout = Symbol("budget");
  let nodes = 0;
  function visit(move, depth, alpha, beta, ply) {
    b._makeMove(move);
    b._incPositionCount();
    const score = -search(depth, -beta, -alpha, ply);
    b._decPositionCount(b._hash);
    b._undoMove();
    return score;
  }
  function search(depth, alpha, beta, ply) {
    if ((++nodes & 63) === 0 && performance.now() > end) throw timeout;
    const check = b.isCheck();
    let moves = b._moves();
    if (!moves.length) return check ? -MATE + ply : 0;
    if (b.isThreefoldRepetition() || b.isDrawByFiftyMoves() || b.isInsufficientMaterial()) return 0;
    if (depth <= 0) {
      const score = evaluate(b);
      if (!advanced || depth <= -3) return score;
      // Resolve forcing captures and evasions before comparing quiet positions.
      if (!check) {
        if (score >= beta) return score;
        alpha = Math.max(alpha,score);
        moves = moves.filter(m => m.captured || m.promotion);
      }
    }
    moves.sort((a,b) => priority(b)-priority(a));
    for (const m of moves) {
      alpha = Math.max(alpha,visit(m, depth-1, alpha, beta, ply+1));
      if (alpha >= beta) break;
    }
    return alpha;
  }
  root.sort((a,b)=>priority(b)-priority(a));
  let best = root[0];
  for (let depth=1; depth <= (advanced ? 5 : 2); depth++) {
    let alpha = -Infinity, candidate = best;
    try {
      for (const m of root) {
        const score = visit(m, depth-1, alpha, Infinity, 1);
        if (score > alpha) { alpha=score; candidate=m; }
        if (score === MATE-1) return lan(m);
      }
    } catch(e) {
      if (e !== timeout) throw e;
      break;
    }
    best = candidate;
    root.splice(root.indexOf(best),1);
    root.unshift(best);
    if (Math.abs(alpha) > MATE-100) break;
  }
  return lan(best);
}
