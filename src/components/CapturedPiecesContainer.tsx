import React from 'react';
import { ChessPiece } from './ChessPieces';

interface CapturedPiecesContainerProps {
  pieces: string[]; // List of captured pieces, e.g. ['p', 'p', 'n', 'r']
  color: 'w' | 'b'; // 'w' means white pieces (blue glass) that BLACK captured, 'b' means black pieces (pink glass) that WHITE captured
  playerName: string;
}

export const CapturedPiecesContainer: React.FC<CapturedPiecesContainerProps> = ({
  pieces,
  color,
  playerName
}) => {
  // Group pieces to show count or just stream them nicely
  const pieceWeight = { q: 9, r: 5, b: 3, n: 3, p: 1 };
  
  // Sort pieces by value
  const sortedPieces = [...pieces].sort((a, b) => {
    const valA = pieceWeight[a as keyof typeof pieceWeight] || 0;
    const valB = pieceWeight[b as keyof typeof pieceWeight] || 0;
    return valB - valA;
  });

  const isWhitePieces = color === 'w'; // White captured pieces (blue gloss)

  return (
    <div 
      className={`p-3 rounded-lg border flex flex-col justify-between h-20 transition-all duration-300 ${
        isWhitePieces 
          ? 'bg-cyan-950/15 border-cyan-500/20 shadow-[0_0_8px_rgba(6,182,212,0.05)]' 
          : 'bg-pink-950/15 border-pink-500/20 shadow-[0_0_8px_rgba(236,72,153,0.05)]'
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-mono tracking-wider text-slate-400 capitalize">
          {playerName}'s Spoils
        </span>
        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
          isWhitePieces ? 'text-cyan-400 bg-cyan-950/40' : 'text-pink-400 bg-pink-950/40'
        }`}>
          Captured: {sortedPieces.length}
        </span>
      </div>

      {sortedPieces.length === 0 ? (
        <div className="text-[10px] font-mono italic text-slate-500/80 text-center py-1">
          No captures yet
        </div>
      ) : (
        <div className="flex flex-wrap gap-1 items-center max-h-10 overflow-x-auto overflow-y-hidden py-0.5 custom-scrollbar">
          {sortedPieces.map((type, idx) => (
            <div 
              key={idx} 
              className={`w-7 h-7 p-0.5 rounded flex items-center justify-center transition-all duration-300 hover:scale-110 ${
                isWhitePieces 
                  ? 'bg-cyan-500/10 border border-cyan-400/20 shadow-[0_0_4px_rgba(34,211,238,0.2)]' 
                  : 'bg-pink-500/10 border border-pink-400/20 shadow-[0_0_4px_rgba(236,72,153,0.2)]'
              }`}
              title={`${isWhitePieces ? 'White' : 'Black'} ${type.toUpperCase()}`}
            >
              <ChessPiece 
                type={type as 'p' | 'r' | 'n' | 'b' | 'q' | 'k'} 
                color={color} 
                id={`cap-${idx}`} 
                className="w-full h-full opacity-90"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
