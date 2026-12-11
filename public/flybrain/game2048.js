// A small 2048 engine, matching flybrain2048/game.py move for move.
// Board: 16 numbers, row by row (0 = empty). Moves: 0 up, 1 right, 2 down, 3 left.

export const ACTIONS = ["up", "right", "down", "left"];

// For each move, the 4 lines of cells, each listed from the edge tiles slide toward.
const LINES = [0, 1, 2, 3].map((a) =>
  [0, 1, 2, 3].map((k) =>
    [0, 1, 2, 3].map((j) => {
      if (a === 0) return j * 4 + k; // up: column k, top first
      if (a === 1) return k * 4 + (3 - j); // right: row k, right end first
      if (a === 2) return (3 - j) * 4 + k; // down: column k, bottom first
      return k * 4 + j; // left: row k, left end first
    })
  )
);

/** The board after a move, the points it scores and the cells where tiles merged. */
export function slide(board, action) {
  const out = board.slice();
  let gained = 0;
  const merged = [];
  for (const line of LINES[action]) {
    const tiles = line.map((i) => board[i]).filter((v) => v);
    const row = [];
    for (let i = 0; i < tiles.length; i++) {
      if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
        row.push(tiles[i] * 2);
        gained += tiles[i] * 2;
        merged.push(line[row.length - 1]);
        i++;
      } else {
        row.push(tiles[i]);
      }
    }
    line.forEach((cell, j) => (out[cell] = row[j] || 0));
  }
  return { board: out, gained, merged };
}

export function validMoves(board) {
  return [0, 1, 2, 3].map((a) => slide(board, a).board.some((v, i) => v !== board[i]));
}

export class Game2048 {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.board = new Array(16).fill(0);
    this.score = 0;
    this.moves = 0;
    this.merged = [];
    this.spawned = [this._spawn(), this._spawn()];
    this.valid = validMoves(this.board);
    this.done = !this.valid.some(Boolean);
  }

  _spawn() {
    const empty = [];
    this.board.forEach((v, i) => v || empty.push(i));
    if (!empty.length) return -1;
    const i = empty[Math.floor(this.rng() * empty.length)];
    this.board[i] = this.rng() < 0.9 ? 2 : 4;
    return i;
  }

  /** Plays a move; returns the points it scored. Moves that change nothing do nothing. */
  step(action) {
    const { board, gained, merged } = slide(this.board, action);
    if (!this.valid[action]) return 0;
    this.board = board;
    this.score += gained;
    this.moves += 1;
    this.merged = merged;
    this.spawned = [this._spawn()];
    this.valid = validMoves(this.board);
    this.done = !this.valid.some(Boolean);
    return gained;
  }

  get maxTile() {
    return Math.max(...this.board);
  }
}
