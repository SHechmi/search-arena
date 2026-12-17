# Tic-Tac-Toe: Minimax vs. Alpha-Beta
[▶ Play the live demo](https://shechmi.github.io/search-arena/)

A browser-based Tic-Tac-Toe game that lets you compare how many board positions Minimax and Alpha-Beta search examine.

## Algorithms

**Minimax** explores possible moves to the end of the game and scores each outcome. It assumes both players choose the best move available, so the AI can select a move that maximizes its result.

**Alpha-Beta pruning** uses the same Minimax decisions, but tracks bounds on the best scores each player can achieve. It skips branches that cannot change the final choice, reducing the number of positions examined.

## Measured result

On the first-move search, Minimax examined **59,704 positions** and Alpha-Beta examined **6,304**.

## Run it

Open `index.html` in a browser.

## What I learned

- Search cost depends on how many squares are empty, not just on the algorithm: the AI's last move examines only ~4 positions, while its first examines tens of thousands.
- Alpha-Beta cut the first-move search by ~89% with the same decision. I compared both on the same position, because comparing last moves was misleading.
- AI-generated code needs checking: I found and reported a bug where "New game" wiped the comparison data.
