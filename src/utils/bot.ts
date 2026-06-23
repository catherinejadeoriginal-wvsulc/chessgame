import { Chess, Square } from 'chess.js';

// Positional bonuses to make the bot play semi-logically (16-bit AI brain!)
const pawnTable = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [5, 10, 10,-20,-20, 10, 10,  5],
  [5, -5,-10,  0,  0,-10, -5,  5],
  [0,  0,  0, 20, 20,  0,  0,  0],
  [5,  5, 10, 25, 25, 10,  5,  5],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [0,  0,  0,  0,  0,  0,  0,  0]
];

const knightTable = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

const bishopTable = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0,  0, 10, 10,  0,  0,-10],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20]
];

const rookTable = [
  [0,  0,  0,  5,  5,  0,  0,  0],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [5, 10, 10, 10, 10, 10, 10,  5],
  [0,  0,  0,  0,  0,  0,  0,  0]
];

const queenTable = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  5,  0,  0,  0,  0,-10],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [0,  0,  5,  5,  5,  5,  0, -5],
  [-5,  0,  5,  5,  5,  5,  0, -5],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20]
];

const kingTable = [
  [20, 30, 10,  0,  0, 10, 30, 20],
  [20, 20,  0,  0,  0,  0, 20, 20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30]
];

// Map piece codes to basic heuristic values
const pieceValues: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Evaluate board from the perspective of white (positive) or black (negative)
function evaluateBoard(board: any[][]): number {
  let totalEvaluation = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = board[r][c];
      if (square) {
        const type = square.type;
        const color = square.color;
        let value = pieceValues[type] || 0;

        // Apply positional bonus tables
        // Flip rows for black pieces
        const tableRow = color === 'w' ? 7 - r : r;
        const tableCol = color === 'w' ? c : 7 - c;

        if (type === 'p') value += pawnTable[tableRow][tableCol];
        else if (type === 'n') value += knightTable[tableRow][tableCol];
        else if (type === 'b') value += bishopTable[tableRow][tableCol];
        else if (type === 'r') value += rookTable[tableRow][tableCol];
        else if (type === 'q') value += queenTable[tableRow][tableCol];
        else if (type === 'k') value += kingTable[tableRow][tableCol];

        if (color === 'w') {
          totalEvaluation += value;
        } else {
          totalEvaluation -= value;
        }
      }
    }
  }
  return totalEvaluation;
}

// Simple Minimax search with Alpha-Beta pruning (depth 2 or 3 is perfectly balanced)
export function calculateBestMove(chess: Chess, depth: number = 3): { move: string; eval: number } {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    return { move: '', eval: 0 };
  }

  const isMaximizing = chess.turn() === 'w';
  let bestMove = '';
  let bestValue = isMaximizing ? -Infinity : Infinity;

  // Simple shuffle so the bot doesn't make the exact same opening moves every single game
  const shuffledMoves = [...moves].sort(() => Math.random() - 0.5);

  for (const move of shuffledMoves) {
    chess.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
    const boardVal = minimax(chess, depth - 1, -Infinity, Infinity, !isMaximizing);
    chess.undo();

    if (isMaximizing) {
      if (boardVal > bestValue) {
        bestValue = boardVal;
        bestMove = move.lan; // Use SAN or LAN (we can map back to chess.move)
      }
    } else {
      if (boardVal < bestValue) {
        bestValue = boardVal;
        bestMove = move.lan;
      }
    }
  }

  // Fallback if move calculation yields nothing
  if (!bestMove && moves.length > 0) {
    const randomIdx = Math.floor(Math.random() * moves.length);
    bestMove = moves[randomIdx].lan;
  }

  return { move: bestMove, eval: bestValue };
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess.board());
  }

  const moves = chess.moves({ verbose: true });

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
      const evaluation = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) {
        break;
      }
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
      const evaluation = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) {
        break;
      }
    }
    return minEval;
  }
}
