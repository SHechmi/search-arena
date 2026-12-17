const HUMAN = "X";
const AI = "O";
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const cells = Array.from(document.querySelectorAll(".cell"));
const statusMessage = document.querySelector("#game-status");
const positionsCount = document.querySelector("#positions-count");
const minimaxCount = document.querySelector("#minimax-count");
const alphaBetaCount = document.querySelector("#alpha-beta-count");
const minimaxBar = document.querySelector("#minimax-bar");
const alphaBetaBar = document.querySelector("#alpha-beta-bar");
const searchSavings = document.querySelector("#search-savings");
const restartButton = document.querySelector("#restart-button");
const algorithmOptions = Array.from(
  document.querySelectorAll('input[name="algorithm"]'),
);

let board = Array(9).fill("");
let gameOver = false;
let aiThinking = false;
let positionsExamined = 0;
let hasAiMoved = false;
let lastSearchCounts = { minimax: null, "alpha-beta": null };

function getWinner(position) {
  for (const [first, second, third] of WINNING_LINES) {
    if (
      position[first] &&
      position[first] === position[second] &&
      position[first] === position[third]
    ) {
      return position[first];
    }
  }

  return null;
}

function getResult(position) {
  const winner = getWinner(position);
  if (winner) return winner;
  if (position.every(Boolean)) return "draw";
  return null;
}

function minimax(position, depth, isMaximizing) {
  // Count every board state visited so the UI can report the search effort for this move.
  positionsExamined += 1;

  // Stop exploring when the game ends; prefer quicker AI wins and slower losses.
  const result = getResult(position);
  if (result === AI) return 10 - depth;
  if (result === HUMAN) return depth - 10;
  if (result === "draw") return 0;

  // The AI maximizes its score while the human is assumed to choose the lowest-scoring reply.
  const player = isMaximizing ? AI : HUMAN;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  for (let index = 0; index < position.length; index += 1) {
    if (position[index]) continue;

    position[index] = player;
    const score = minimax(position, depth + 1, !isMaximizing);
    position[index] = "";

    bestScore = isMaximizing
      ? Math.max(bestScore, score)
      : Math.min(bestScore, score);
  }

  return bestScore;
}

function alphaBeta(position, depth, isMaximizing, alpha, beta) {
  // Alpha is the best score AI can guarantee; beta is the best the human can force.
  // Count each board state the search actually visits, including terminal states.
  positionsExamined += 1;

  const result = getResult(position);
  if (result === AI) return 10 - depth;
  if (result === HUMAN) return depth - 10;
  if (result === "draw") return 0;

  const player = isMaximizing ? AI : HUMAN;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  for (let index = 0; index < position.length; index += 1) {
    if (position[index]) continue;

    position[index] = player;
    const score = alphaBeta(position, depth + 1, !isMaximizing, alpha, beta);
    position[index] = "";

    if (isMaximizing) {
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
    } else {
      bestScore = Math.min(bestScore, score);
      beta = Math.min(beta, bestScore);
    }

    // When the bounds meet, this branch cannot improve either player's choice.
    if (alpha >= beta) break;
  }

  return bestScore;
}

function chooseAiMove() {
  positionsExamined = 0;
  let bestScore = -Infinity;
  let bestMove = -1;
  const search =
    algorithmOptions.find((option) => option.checked)?.value ?? "minimax";

  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;

    board[index] = AI;
    const score =
      search === "alpha-beta"
        ? alphaBeta(board, 0, false, -Infinity, Infinity)
        : minimax(board, 0, false);
    board[index] = "";

    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return { index: bestMove, positionsExamined, algorithm: search };
}

function renderSearchStats() {
  minimaxCount.textContent =
    lastSearchCounts.minimax?.toLocaleString() ?? "—";
  alphaBetaCount.textContent =
    lastSearchCounts["alpha-beta"]?.toLocaleString() ?? "—";

  const largestCount = Math.max(
    lastSearchCounts.minimax ?? 0,
    lastSearchCounts["alpha-beta"] ?? 0,
  );
  const minimaxTotal = lastSearchCounts.minimax;
  const alphaBetaTotal = lastSearchCounts["alpha-beta"];
  minimaxBar.style.width =
    largestCount && minimaxTotal
      ? `${(minimaxTotal / largestCount) * 100}%`
      : "0%";
  minimaxBar.style.minWidth = minimaxTotal ? "3px" : "0";
  alphaBetaBar.style.width =
    largestCount && alphaBetaTotal
      ? `${(alphaBetaTotal / largestCount) * 100}%`
      : "0%";
  alphaBetaBar.style.minWidth = alphaBetaTotal ? "3px" : "0";

  if (minimaxTotal === null || alphaBetaTotal === null) {
    searchSavings.textContent = "Play with both algorithms to compare searches.";
  } else if (alphaBetaTotal < minimaxTotal) {
    const saved = minimaxTotal - alphaBetaTotal;
    const percentage = ((saved / minimaxTotal) * 100).toLocaleString(
      undefined,
      { maximumFractionDigits: 1 },
    );
    searchSavings.textContent = `Alpha-Beta examined ${saved.toLocaleString()} fewer (${percentage}% less).`;
  } else if (alphaBetaTotal > minimaxTotal) {
    const extra = alphaBetaTotal - minimaxTotal;
    const percentage = ((extra / minimaxTotal) * 100).toLocaleString(
      undefined,
      { maximumFractionDigits: 1 },
    );
    searchSavings.textContent = `Alpha-Beta examined ${extra.toLocaleString()} more (${percentage}% more).`;
  } else {
    searchSavings.textContent = "Both searches examined the same number of positions.";
  }
}

function updateSearchStats(move, isFirstMove) {
  if (isFirstMove) {
    lastSearchCounts[move.algorithm] = move.positionsExamined;
  }
  positionsCount.textContent = move.positionsExamined.toLocaleString();
  renderSearchStats();
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const mark = board[index];
    cell.textContent = mark;
    cell.disabled = gameOver || aiThinking || Boolean(mark);
    cell.classList.toggle("cell--x", mark === HUMAN);
    cell.classList.toggle("cell--o", mark === AI);
    cell.setAttribute(
      "aria-label",
      `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${mark || "empty"}`,
    );
  });
}

function finishIfOver() {
  const result = getResult(board);
  if (!result) return false;

  gameOver = true;
  if (result === "draw") {
    statusMessage.textContent = "It’s a draw!";
  } else if (result === HUMAN) {
    statusMessage.textContent = "You win! Nicely played.";
  } else {
    statusMessage.textContent = "The AI wins this round.";
  }
  renderBoard();
  return true;
}

function playHumanMove(index) {
  if (gameOver || aiThinking || board[index]) return;

  board[index] = HUMAN;
  if (finishIfOver()) return;

  aiThinking = true;
  renderBoard();
  const move = chooseAiMove();
  board[move.index] = AI;
  const isFirstMove = !hasAiMoved;
  hasAiMoved = true;
  updateSearchStats(move, isFirstMove);
  aiThinking = false;

  if (!finishIfOver()) {
    statusMessage.textContent = "Your turn — place X.";
    renderBoard();
  }
}

function startNewGame() {
  board = Array(9).fill("");
  gameOver = false;
  aiThinking = false;
  hasAiMoved = false;
  positionsCount.textContent = "—";
  renderSearchStats();
  statusMessage.textContent = "Your turn — place X.";
  renderBoard();
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => playHumanMove(index));
});

restartButton.addEventListener("click", startNewGame);
renderSearchStats();
renderBoard();
