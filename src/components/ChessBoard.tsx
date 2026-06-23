import React, { useState } from 'react';
import { Chess, Square } from 'chess.js';
import { ChessPiece } from './ChessPieces';
import { ChessTheme } from '../types';

interface ChessBoardProps {
  chess: Chess;
  theme: ChessTheme;
  selectedSquare: string | null;
  onSquareClick: (square: string) => void;
  validMoves: string[];
  lastMove: { from: string; to: string } | null;
  kingInCheckSq: string | null;
  isFlipped: boolean; // Black at the bottom if flipped
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  chess,
  theme,
  selectedSquare,
  onSquareClick,
  validMoves,
  lastMove,
  kingInCheckSq,
  isFlipped
}) => {
  const board = chess.board();
  
  // Convert standard ranks & files
  const ranks = isFlipped ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const files = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const getSquareName = (fileIdx: number, rankIdx: number): string => {
    const fileName = String.fromCharCode(97 + fileIdx);
    const rankName = (rankIdx + 1).toString();
    return `${fileName}${rankName}`;
  };

  return (
    <div 
      className={`relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] md:w-[460px] md:h-[460px] flex-none rounded-xl p-2.5 transition-shadow duration-500 overflow-hidden ${theme.glassClass} ${theme.glowClass}`}
      style={{
        imageRendering: 'pixelated', // Keep 16-bit details absolutely tack sharp!
      }}
    >
      {/* Decorative LED grid frame */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/30 pointer-events-none" />

      {/* Ranks numbers on left side */}
      <div className="absolute left-0.5 top-2.5 bottom-2.5 w-4 flex flex-col justify-around text-[9px] font-mono font-semibold text-slate-400 select-none z-10 pointer-events-none text-center">
        {ranks.map((r) => (
          <div key={r} className="h-full flex items-center justify-center">
            {r + 1}
          </div>
        ))}
      </div>

      {/* Files letters on bottom side */}
      <div className="absolute bottom-0.5 left-4 right-4 h-4 flex justify-around text-[9px] font-mono font-semibold text-slate-400 select-none z-10 pointer-events-none text-center">
        {files.map((f) => (
          <div key={f} className="w-full flex items-center justify-center">
            {String.fromCharCode(97 + f).toUpperCase()}
          </div>
        ))}
      </div>

      {/* The Actual 8x8 Chess Checkerboard */}
      <div className="w-full h-full bg-slate-950/40 rounded-lg overflow-hidden border border-slate-900/60 grid grid-cols-8 grid-rows-8 pl-3 pb-3">
        {ranks.map((r) => {
          return files.map((f) => {
            const squareName = getSquareName(f, r);
            const piece = board[7 - r][f]; // chess.js board index: 0 is rank 8, 7 is rank 1
            const isDarkSquare = (r + f) % 2 === 0;

            const isSelected = selectedSquare === squareName;
            const isPossibleDest = validMoves.includes(squareName);
            const isLastMoveSrc = lastMove?.from === squareName;
            const isLastMoveDst = lastMove?.to === squareName;
            const isChecked = kingInCheckSq === squareName;

            // Compute square background style
            let squareBg = isDarkSquare ? theme.boardBlack : theme.boardWhite;

            if (isSelected) {
              squareBg = theme.boardSelected;
            } else if (isChecked) {
              squareBg = theme.boardChecked;
            } else if (isPossibleDest) {
              squareBg = theme.boardHighlight;
            } else if (isLastMoveSrc || isLastMoveDst) {
              squareBg = theme.boardLastMove;
            }

            return (
              <div
                key={squareName}
                id={`square-${squareName}`}
                onClick={() => onSquareClick(squareName)}
                className={`relative flex items-center justify-center cursor-pointer transition-all duration-200 select-none ${squareBg}`}
              >
                {/* Visual coordinate embedded in corner of squares for extra retro precision */}
                {r === (isFlipped ? 7 : 0) && (
                  <span className="absolute bottom-0 text-[6px] font-mono text-slate-500/40 select-none uppercase right-1">
                    {String.fromCharCode(97 + f)}
                  </span>
                )}
                {f === (isFlipped ? 7 : 0) && (
                  <span className="absolute top-0 text-[6px] font-mono text-slate-500/40 select-none left-1">
                    {r + 1}
                  </span>
                )}

                {/* Draw Dot validation guide helper */}
                {isPossibleDest && !piece && (
                  <div className="w-3.5 h-3.5 rounded-full bg-cyan-400/45 border border-cyan-300 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.7)] z-10" />
                )}

                {/* Render the actual piece inside */}
                {piece && (
                  <div 
                    className={`w-[85%] h-[85%] flex items-center justify-center z-10 relative cursor-grab active:cursor-grabbing transition-transform duration-100 ${
                      isPossibleDest ? 'ring-2 ring-emerald-500 rounded' : ''
                    }`}
                  >
                    <ChessPiece
                      type={piece.type as any}
                      color={piece.color}
                      id={squareName}
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>
            );
          });
        })}
      </div>
    </div>
  );
};
