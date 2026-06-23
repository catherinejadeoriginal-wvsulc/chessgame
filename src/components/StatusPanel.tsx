import React, { useRef, useEffect } from 'react';
import { ChessTheme, GameState, GameMode } from '../types';
import { ScrollText, Play, Award, Terminal, Eye, AlertTriangle } from 'lucide-react';

interface StatusPanelProps {
  theme: ChessTheme;
  history: string[];
  mode: GameMode;
  gameState: GameState;
  onAutoMoveGemma: () => void;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({
  theme,
  history,
  mode,
  gameState,
  onAutoMoveGemma
}) => {
  const historyContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyContainerRef.current) {
      historyContainerRef.current.scrollTo({
        top: historyContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [history]);

  // Format move pairs (1. e4 e5)
  const formatHistory = () => {
    const pairs: { white: string; black?: string; index: number }[] = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({
        index: Math.floor(i / 2) + 1,
        white: history[i],
        black: history[i + 1] || undefined,
      });
    }
    return pairs;
  };

  const movePairs = formatHistory();
  const currentTurnName = gameState.currentTurn === 'w' ? 'White (Cyan Glass)' : 'Black (Pink Glass)';

  return (
    <div className={`p-4 rounded-xl flex flex-col gap-4 h-full min-h-[380px] max-h-[500px] transition-all duration-300 ${theme.panelBg}`}>
      {/* Game State Header */}
      <div className="flex flex-col gap-1.5 border-b border-white/10 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Match Status</span>
          <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
            gameState.currentTurn === 'w' 
              ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30 shadow-[0_0_8px_rgba(6,182,212,0.2)]' 
              : 'bg-pink-500/10 text-pink-300 border-pink-500/30 shadow-[0_0_8px_rgba(236,72,153,0.2)]'
          }`}>
            {gameState.currentTurn === 'w' ? 'WHITE TURN' : 'BLACK TURN'}
          </span>
        </div>

        {/* Big state announcement */}
        {gameState.isCheckmate ? (
          <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-950/20 text-center animate-pulse">
            <h3 className="text-sm font-bold font-mono text-red-400 tracking-wider flex items-center justify-center gap-1.5 uppercase">
              <Award className="w-4 h-4 text-red-500" />
              Checkmate!
            </h3>
            <p className="text-[10px] text-slate-300 font-mono mt-1">
              {gameState.currentTurn === 'w' ? 'Black' : 'White'} wins the tournament.
            </p>
          </div>
        ) : gameState.isDraw || gameState.isStalemate ? (
          <div className="p-2.5 rounded-lg border border-yellow-500/40 bg-yellow-950/20 text-center">
            <h3 className="text-sm font-bold font-mono text-yellow-500 tracking-wider uppercase">
              Draw Game
            </h3>
            <p className="text-[10px] text-slate-350 font-mono mt-0.5">
              Stalemate or standard draw rules reached.
            </p>
          </div>
        ) : gameState.isCheck ? (
          <div className="p-2 rounded bg-purple-500/15 border border-purple-500/30 text-center animate-pulse">
            <span className="text-[11px] font-mono font-bold text-purple-300 tracking-widest flex items-center justify-center gap-1 uppercase">
              <AlertTriangle className="w-3.5 h-3.5 text-purple-400" />
              Check!
            </span>
          </div>
        ) : (
          <div className="p-1 px-2.5 rounded bg-white/5 border border-white/5 flex justify-between items-center text-[11px] font-mono">
            <span className="text-slate-400">Current Action:</span>
            <span className={gameState.currentTurn === 'w' ? theme.accentBlue : theme.accentPink}>
              {currentTurnName} is choosing move
            </span>
          </div>
        )}
      </div>

      {/* Move History log container */}
      <div className="flex flex-col flex-1 min-h-[140px] max-h-[180px]">
        <div className="flex items-center gap-1.5 mb-2 text-slate-200">
          <ScrollText className="w-3.5 h-3.5 text-pink-400" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-wide">Move History Log</span>
        </div>

        <div 
          ref={historyContainerRef}
          className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 text-[11px] font-mono"
        >
          {movePairs.length === 0 ? (
            <div className="text-slate-500 italic text-center py-8">
              Waiting for first blood...
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {movePairs.map((pair) => (
                <div 
                  key={pair.index} 
                  className="grid grid-cols-12 gap-1 py-0.5 px-1 rounded hover:bg-white/5 transition-colors"
                >
                  <span className="col-span-2 text-slate-500 font-bold">{pair.index}.</span>
                  <span className="col-span-5 text-cyan-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/40" />
                    {pair.white}
                  </span>
                  <span className="col-span-5 text-pink-300 flex items-center gap-1">
                    {pair.black && (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400/40" />
                        {pair.black}
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Gemma AI Thinker section */}
      {mode === 'gemma-human' && (
        <div className="flex flex-col gap-1 border-t border-white/5 pt-3 animate-fadeIn flex-shrink-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5 text-cyan-400">
              <Terminal className="w-3.5 h-3.5" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wide">Gemma 3 Reasoning Log</span>
            </div>
            
            {gameState.aiThinking && (
              <span className="text-[8px] font-mono text-cyan-300 animate-pulse flex items-center gap-1 bg-cyan-950/45 px-1 rounded">
                <span className="w-1 h-1 rounded-full bg-cyan-400 animate-ping" />
                Thinking...
              </span>
            )}
          </div>

          <div className="bg-black/60 border border-cyan-500/10 rounded-lg p-2.5 h-24 overflow-y-auto text-[9.5px] font-mono text-cyan-300/90 leading-normal select-text custom-scrollbar">
            {gameState.aiThinking ? (
              <div className="flex flex-col gap-1 items-center justify-center h-full text-slate-500 animate-pulse">
                <span className="text-[8px] tracking-widest uppercase">Calculating best tactical line</span>
                <span className="font-sans text-[11px]">Gemma 3 is pondering...</span>
              </div>
            ) : gameState.aiReasoning ? (
              <p className="whitespace-pre-line break-words text-slate-300 pr-1">
                {gameState.aiReasoning}
              </p>
            ) : (
              <div className="text-slate-500 italic text-center py-4">
                Play black moves to trigger Gemma 3 prediction.
              </div>
            )}
          </div>

          {/* Fallback auto trigger button */}
          {gameState.currentTurn === 'b' && !gameState.aiThinking && !gameState.isCheckmate && !gameState.isDraw && (
            <button
              onClick={onAutoMoveGemma}
              className="mt-2 w-full py-1.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 active:scale-[0.98] border border-cyan-500/20 text-[10px] font-mono text-cyan-300 font-bold transition-all flex items-center justify-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              Ask Gemma 3 to Move Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};
