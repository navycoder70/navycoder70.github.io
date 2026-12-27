import { chessAction } from "./board.js";
export const games = ["orbit", "pairs", "isles", "chess"];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function start(game, round = 1) {
  if (!games.includes(game)) throw Error("game");
  const s = {
    game,
    turn: 1 + ((round - 1) % 2),
    winner: 0,
    round,
    score: [0, 0],
    grid: Array(25).fill(0),
    last: -1,
    win: [],
    first: -1,
    second: -1,
  };
  if (game === "chess") {
    s.grid = [];
    s.moves = [];
    s.white = s.turn;
    s.reason = "";
    s.offer = null;
  }
  if (game === "pairs") {
    s.grid = Array(16).fill(0);
    s.deck = shuffle(Array.from({ length: 16 }, (_, i) => i % 8));
  }
  if (game === "isles") {
    s.grid[0] = 1;
    s.grid[24] = 2;
    s.at = [0, 24];
    const half = shuffle([1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
    s.value = [0, ...half, 3, ...half.reverse(), 0];
  }
  return s;
}
export function allowed(s, i) {
  if (
    s.winner ||
    !Number.isInteger(i) ||
    i < 0 ||
    i >= s.grid.length ||
    s.grid[i] ||
    s.second !== -1 ||
    i === s.first
  )
    return false;
  if (s.game === "isles") {
    const pos = s.at[s.turn - 1];
    return (
      Math.abs((pos % 5) - (i % 5)) +
        Math.abs(Math.floor(pos / 5) - Math.floor(i / 5)) ===
      1
    );
  }
  return true;
}
export function tally(s) {
  const [a, b] = s.score;
  return a === b ? 3 : a > b ? 1 : 2;
}
export function move(s, side, i) {
  if (s?.game === "chess") return chessAction(s, side, { type: "move", i });
  if (!s || side !== s.turn || !allowed(s, i)) return false;
  s.last = i;
  if (s.game === "pairs") {
    if (s.first === -1) {
      s.first = i;
      return true;
    }
    if (s.deck[s.first] === s.deck[i]) {
      s.grid[s.first] = s.grid[i] = side;
      s.score[side - 1]++;
      s.first = -1;
      if (s.grid.every(Boolean)) s.winner = tally(s);
    } else s.second = i;
    return true;
  }
  s.grid[i] = side;
  if (s.game === "isles") {
    s.at[side - 1] = i;
    s.score[side - 1] += s.value[i];
    s.turn = 3 - side;
    if (!s.grid.some((_, k) => allowed(s, k))) {
      s.turn = side;
      if (!s.grid.some((_, k) => allowed(s, k))) s.winner = tally(s);
    }
    return true;
  }
  for (const [x, y] of [
    [1, 0],
    [1, 1],
    [0, 1],
    [1, -1],
  ]) {
    const line = [i];
    for (const d of [-1, 1]) {
      let a = (i % 5) + x * d,
        b = Math.floor(i / 5) + y * d;
      while (a >= 0 && b >= 0 && a < 5 && b < 5 && s.grid[a + b * 5] === side) {
        line.push(a + b * 5);
        a += x * d;
        b += y * d;
      }
    }
    if (line.length >= 4) {
      s.win = line;
      s.winner = side;
      return true;
    }
  }
  if (s.grid.every(Boolean)) s.winner = 3;
  else s.turn = 3 - side;
  return true;
}
export function hide(s) {
  if (s.second === -1) return false;
  s.first = s.second = -1;
  s.turn = 3 - s.turn;
  return true;
}
export function view(s) {
  const copy = structuredClone(s);
  if (s.deck)
    copy.deck = s.deck.map((n, i) =>
      s.grid[i] || s.first === i || s.second === i ? n : -1,
    );
  return copy;
}
export function lobby(game, host) {
  return {
    host,
    guest: "",
    rev: 0,
    state: start(game),
    votes: [false, false],
    wins: [0, 0],
    next: game,
  };
}
export function apply(room, id, req) {
  if (!req || typeof id !== "string" || !id || id.length > 64) return false;
  const side = room.host === id ? 1 : room.guest === id ? 2 : 0;
  if (req.type === "join" && !room.guest && !side) {
    room.guest = id;
    room.rev++;
    return true;
  }
  const sameVote =
    req.type === "again" &&
    room.votes[2 - side] &&
    req.rev === room.rev - 1 &&
    req.round === room.state.round &&
    req.next === room.next;
  if (!side || !room.guest || (req.rev !== room.rev && !sameVote)) return false;
  const s = room.state;
  if (s.game === "chess" && !s.winner) {
    if (!chessAction(s, side, req)) return false;
    if (s.winner === 1 || s.winner === 2) room.wins[s.winner - 1]++;
  } else if (req.type === "move") {
    if (!move(s, side, req.i)) return false;
    if (s.winner === 1 || s.winner === 2) room.wins[s.winner - 1]++;
  } else if (req.type === "again" && s.winner && !room.votes[side - 1]) {
    room.votes[side - 1] = true;
    if (room.votes.every(Boolean)) {
      room.state = start(room.next, s.round + 1);
      room.votes = [false, false];
    }
  } else if (
    req.type === "game" &&
    s.winner &&
    side === 1 &&
    games.includes(req.game) &&
    room.next !== req.game
  ) {
    room.next = req.game;
    room.votes = [false, false];
  } else return false;
  room.rev++;
  return true;
}
export function snapshot(room) {
  return { ...room, state: view(room.state) };
}
