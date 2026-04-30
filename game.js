const BOARD_SIZE = 4;
let board = [];
let score = 0;
let gameOver = false;
let gameWon = false;

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const messageEl = document.getElementById("message");
const restartBtn = document.getElementById("restartBtn");

function initGame() {
  board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
  score = 0;
  gameOver = false;
  gameWon = false;
  messageEl.textContent = "";
  addRandomTile();
  addRandomTile();
  render();
}

function addRandomTile() {
  const empty = [];
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (!empty.length) return;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function slideAndMerge(line) {
  const filtered = line.filter((n) => n !== 0);
  const merged = [];
  let gained = 0;

  for (let i = 0; i < filtered.length; i += 1) {
    if (filtered[i] === filtered[i + 1]) {
      const value = filtered[i] * 2;
      merged.push(value);
      gained += value;
      if (value === 2048) gameWon = true;
      i += 1;
    } else {
      merged.push(filtered[i]);
    }
  }

  while (merged.length < BOARD_SIZE) merged.push(0);
  return { line: merged, gained };
}

function moveLeft() {
  let moved = false;
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    const original = [...board[r]];
    const result = slideAndMerge(board[r]);
    board[r] = result.line;
    score += result.gained;
    if (original.join(",") !== board[r].join(",")) moved = true;
  }
  return moved;
}

function rotateClockwise() {
  const newBoard = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(0)
  );
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      newBoard[c][BOARD_SIZE - 1 - r] = board[r][c];
    }
  }
  board = newBoard;
}

function rotateTimes(times) {
  for (let i = 0; i < times; i += 1) rotateClockwise();
}

function canMove() {
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const current = board[r][c];
      if (current === 0) return true;
      if (c < BOARD_SIZE - 1 && current === board[r][c + 1]) return true;
      if (r < BOARD_SIZE - 1 && current === board[r + 1][c]) return true;
    }
  }
  return false;
}

function applyMove(direction) {
  if (gameOver) return;

  const rotations = {
    ArrowLeft: 0,
    ArrowUp: 3,
    ArrowRight: 2,
    ArrowDown: 1,
  };

  if (!(direction in rotations)) return;

  rotateTimes(rotations[direction]);
  const moved = moveLeft();
  rotateTimes((4 - rotations[direction]) % 4);

  if (moved) {
    addRandomTile();
    if (!canMove()) gameOver = true;
  }

  updateMessage();
  render();
}

function updateMessage() {
  if (gameOver) {
    messageEl.textContent = "Game over! Press Restart to try again.";
    return;
  }
  if (gameWon) {
    messageEl.textContent = "You reached 2048! Keep going if you want.";
    return;
  }
  messageEl.textContent = "";
}

function getTileClass(value) {
  if (!value) return "tile tile-0";
  return `tile tile-${Math.min(value, 2048)}`;
}

function render() {
  scoreEl.textContent = String(score);
  boardEl.innerHTML = "";
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const value = board[r][c];
      const tile = document.createElement("div");
      tile.className = getTileClass(value);
      tile.textContent = value ? String(value) : "";
      boardEl.appendChild(tile);
    }
  }
}

document.addEventListener("keydown", (event) => {
  if (
    event.key === "ArrowLeft" ||
    event.key === "ArrowRight" ||
    event.key === "ArrowUp" ||
    event.key === "ArrowDown"
  ) {
    event.preventDefault();
    applyMove(event.key);
  }
});

restartBtn.addEventListener("click", initGame);

initGame();
