const ROWS = 6;
const COLS = 7;
const EMPTY = 0;
const PLAYER1 = 1; // red
const PLAYER2 = 2; // yellow

let board;
let currentPlayer;
let gameOver;

const gridEl = document.getElementById("grid");
const headersEl = document.getElementById("column-headers");
const statusEl = document.getElementById("status");
const overlayEl = document.getElementById("overlay");
const overlayMsg = document.getElementById("overlay-message");
const resetBtn = document.getElementById("reset-btn");
const overlayResetBtn = document.getElementById("overlay-reset-btn");

function init() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
  currentPlayer = PLAYER1;
  gameOver = false;
  overlayEl.classList.add("hidden");
  renderBoard();
  updateStatus();
}

function renderBoard() {
  gridEl.innerHTML = "";
  headersEl.innerHTML = "";

  // Column hover previews
  for (let c = 0; c < COLS; c++) {
    const header = document.createElement("div");
    header.classList.add("col-header", colorClass(currentPlayer));
    header.dataset.col = c;
    header.addEventListener("click", () => handleClick(c));
    headersEl.appendChild(header);
  }

  // Grid cells (row 0 = top)
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;
      if (board[r][c] === PLAYER1) cell.classList.add("red");
      if (board[r][c] === PLAYER2) cell.classList.add("yellow");
      cell.addEventListener("click", () => handleClick(c));
      gridEl.appendChild(cell);
    }
  }
}

function handleClick(col) {
  if (gameOver) return;

  const row = getLowestEmptyRow(col);
  if (row === -1) return; // column full

  board[row][col] = currentPlayer;

  // Re-render, then animate the dropped piece
  renderBoard();
  const cell = gridEl.querySelector(
    `.cell[data-row="${row}"][data-col="${col}"]`
  );
  if (cell) cell.classList.add("dropping");

  const winCells = checkWin(row, col);
  if (winCells) {
    gameOver = true;
    highlightWin(winCells);
    const winner = currentPlayer === PLAYER1 ? "Player 1" : "Player 2";
    const color = currentPlayer === PLAYER1 ? "Red" : "Yellow";
    showOverlay(`${winner} (${color}) wins!`);
    updateStatus(`${winner} wins!`);
    return;
  }

  if (isBoardFull()) {
    gameOver = true;
    showOverlay("It's a draw!");
    updateStatus("Draw!");
    return;
  }

  currentPlayer = currentPlayer === PLAYER1 ? PLAYER2 : PLAYER1;
  updateStatus();
  updateHeaderColors();
}

function getLowestEmptyRow(col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === EMPTY) return r;
  }
  return -1;
}

function colorClass(player) {
  return player === PLAYER1 ? "red" : "yellow";
}

function updateStatus(message) {
  if (message) {
    statusEl.textContent = message;
    return;
  }
  const name = currentPlayer === PLAYER1 ? "Player 1" : "Player 2";
  const cls = colorClass(currentPlayer);
  statusEl.innerHTML = `<span class="disc ${cls} small"></span> ${name}'s turn`;
}

function updateHeaderColors() {
  const headers = headersEl.querySelectorAll(".col-header");
  headers.forEach((h) => {
    h.classList.remove("red", "yellow");
    h.classList.add(colorClass(currentPlayer));
  });
}

function checkWin(row, col) {
  const player = board[row][col];
  const directions = [
    [0, 1],  // horizontal
    [1, 0],  // vertical
    [1, 1],  // diagonal \
    [1, -1], // diagonal /
  ];

  for (const [dr, dc] of directions) {
    let cells = [[row, col]];

    // Check in positive direction
    for (let i = 1; i < 4; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        cells.push([r, c]);
      } else {
        break;
      }
    }

    // Check in negative direction
    for (let i = 1; i < 4; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        cells.push([r, c]);
      } else {
        break;
      }
    }

    if (cells.length >= 4) return cells;
  }

  return null;
}

function highlightWin(cells) {
  for (const [r, c] of cells) {
    const cell = gridEl.querySelector(
      `.cell[data-row="${r}"][data-col="${c}"]`
    );
    if (cell) cell.classList.add("winning");
  }
}

function isBoardFull() {
  return board[0].every((cell) => cell !== EMPTY);
}

function showOverlay(message) {
  overlayMsg.textContent = message;
  // Short delay so the last piece animation plays first
  setTimeout(() => {
    overlayEl.classList.remove("hidden");
  }, 500);
}

resetBtn.addEventListener("click", init);
overlayResetBtn.addEventListener("click", init);

init();
