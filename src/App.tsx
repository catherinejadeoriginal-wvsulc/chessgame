import { useState, useEffect, useRef } from 'react';
import { Chess, Square } from 'chess.js';
import { GameMode, ChessThemeID, LmStudioConfig, GameState } from './types';
import { CHESS_THEMES } from './utils/themes';
import { ChessBoard } from './components/ChessBoard';
import { CapturedPiecesContainer } from './components/CapturedPiecesContainer';
import { GameSettings } from './components/GameSettings';
import { StatusPanel } from './components/StatusPanel';
import { ChessPiece } from './components/ChessPieces';
import { calculateBestMove } from './utils/bot';
import { Cpu, User, Sparkles, Terminal, Gamepad2, Info } from 'lucide-react';

// Get captured pieces dynamically based on initial counts minus current state
function calculateCapturedPieces(chess: Chess) {
  const initialCounts = { p: 8, r: 2, n: 2, b: 2, q: 1, k: 1 };
  const wCounts = { ...initialCounts };
  const bCounts = { ...initialCounts };

  chess.board().forEach((row) => {
    row.forEach((sq) => {
      if (sq) {
        if (sq.color === 'w') {
          wCounts[sq.type as keyof typeof initialCounts]--;
        } else {
          bCounts[sq.type as keyof typeof initialCounts]--;
        }
      }
    });
  });

  const capturedW: string[] = [];
  const capturedB: string[] = [];

  Object.entries(wCounts).forEach(([piece, count]) => {
    for (let i = 0; i < count; i++) {
      capturedW.push(piece);
    }
  });

  Object.entries(bCounts).forEach(([piece, count]) => {
    for (let i = 0; i < count; i++) {
      capturedB.push(piece);
    }
  });

  return { w: capturedW, b: capturedB }; // w is captured white (blue gloss), b is captured black (pink gloss)
}

export default function App() {
  const [chess] = useState(() => new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Promotion Tracking State
  const [pendingMove, setPendingMove] = useState<{ from: string; to: string } | null>(null);

  // Match configurations
  const [gameMode, setGameMode] = useState<GameMode>('human-bot');
  const [themeId, setThemeId] = useState<ChessThemeID>('neon-arcade');
  const [lmConfig, setLmConfig] = useState<LmStudioConfig>({
    baseUrl: 'http://localhost:1234/v1',
    modelId: 'gemma-3',
    temperature: 0.2,
    systemPrompt: `You are Gemma 3, a formidable chess grandmaster artificial intelligence. Analyze the current FEN position and legal move list, then reply by picking precisely one tactical move from the list. Respond with a JSON object containing keys "reasoning" (brief 1-2 sentence grandmaster analysis of the board) and "move" (the chosen algebraic move option from the list). Do not provide any other explanations or raw markings.`
  });

  const [aiThinking, setAiThinking] = useState(false);
  const [aiReasoning, setAiReasoning] = useState('');

  const activeTheme = CHESS_THEMES.find((t) => t.id === themeId) || CHESS_THEMES[0];

  // Helper properties
  const history = chess.history();
  const currentTurn = chess.turn();
  const isCheck = chess.inCheck();
  const isCheckmate = chess.isCheckmate();
  const isDraw = chess.isDraw();
  const isStalemate = chess.isStalemate();
  const captured = calculateCapturedPieces(chess);

  // Find king square if in check for styling
  const findKingInCheckSquare = (): string | null => {
    if (!isCheck) return null;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = board[r][c];
        if (sq && sq.type === 'k' && sq.color === currentTurn) {
          return `${String.fromCharCode(97 + c)}${8 - r}`;
        }
      }
    }
    return null;
  };

  const kingInCheckSq = findKingInCheckSquare();

  // Reset core game state
  const handleResetGame = () => {
    chess.reset();
    setFen(chess.fen());
    setSelectedSquare(null);
    setValidMoves([]);
    setLastMove(null);
    setPendingMove(null);
    setAiReasoning('');
    setAiThinking(false);
  };

  const handleUndoMove = () => {
    // If bots or Gemma turns, we undo TWO moves, so player doesn't have to undo, have bot instantly replay, and undo again
    if (gameMode !== 'human-human') {
      chess.undo();
    }
    chess.undo();
    setFen(chess.fen());
    setSelectedSquare(null);
    setValidMoves([]);
    setPendingMove(null);
  };

  const handleFlipBoard = () => {
    setIsFlipped(!isFlipped);
  };

  // Triggers Offline Minimax Chess Bot play
  const triggerOfflineBotMove = () => {
    setAiThinking(true);
    setAiReasoning('Analyzing positional tables & executing alpha-beta minimax lookaheads...');
    
    // Smooth delay for natural 16-bit retro cabinet computational pace!
    setTimeout(() => {
      try {
        const result = calculateBestMove(chess, 3);
        if (result.move) {
          const prevFen = chess.fen();
          const moveRes = chess.move(result.move);
          if (moveRes) {
            setLastMove({ from: moveRes.from, to: moveRes.to });
            setFen(chess.fen());
            setAiReasoning(`Calculated optimal minimax line. Play node evaluated with static heuristic value of ${Math.round(result.eval)}.`);
          }
        }
      } catch (err) {
        console.error("Offline bot move generation error:", err);
      } finally {
        setAiThinking(false);
      }
    }, 650);
  };

  // Triggers Gemma AI chess move prediction using local LM Studio API
  const triggerGemmaMove = async () => {
    if (chess.isGameOver()) return;
    setAiThinking(true);
    setAiReasoning('Reaching out to local Gemma 3 model on LM Studio...');

    // Generate accurate legal move lists
    const legalMoves = chess.moves({ verbose: true });
    if (legalMoves.length === 0) {
      setAiThinking(false);
      return;
    }

    // Convert legal moves options into plain readable list
    const legalMoveStrings = legalMoves.map((m) => m.lan); // Long algebraic notation to prevent string mismatch

    // prompt construction
    const promptStr = `FEN Position: ${chess.fen()}\nCompleted History: ${chess.history().join(', ')}\nTurn: Black\nLegal moves: [${legalMoveStrings.join(', ')}]\n\nSelect EXACTLY ONE of the legal moves list. Answer strictly using this JSON layout:\n{"reasoning": "your grandmaster chess move description", "move": "one_of_the_exact_legal_moves"}`;

    try {
      const response = await fetch(`${lmConfig.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: lmConfig.modelId,
          messages: [
            { role: 'system', content: lmConfig.systemPrompt },
            { role: 'user', content: promptStr }
          ],
          temperature: lmConfig.temperature,
          response_format: { type: "json_object" }
        })
      });

      if (!response.ok) {
        throw new Error(`LM Studio replied with status ${response.status}`);
      }

      const data = await response.json();
      const text = data.choices[0]?.message?.content || '';
      
      // Parse JSON response safely
      let reasoningText = '';
      let pickedMoveLAN = '';
      
      try {
        const parsed = JSON.parse(text);
        reasoningText = parsed.reasoning || '';
        pickedMoveLAN = (parsed.move || '').trim();
      } catch (jsonErr) {
        // Fallback simple parsing using search regex patterns if model replies with custom styling
        console.warn("Gemma replied with non-strict JSON, activating fallback regex parsing:", text);
        const moveMatch = text.match(/"move"\s*:\s*"([^"]+)"/);
        const reasonMatch = text.match(/"reasoning"\s*:\s*"([^"]+)"/);
        if (moveMatch) pickedMoveLAN = moveMatch[1];
        if (reasonMatch) reasoningText = reasonMatch[1];
      }

      setAiReasoning(`Gemma 3: "${reasoningText || 'Decided on this tactical move.'}"`);

      // Verify the move is actually legal!
      const matchedMove = legalMoves.find(
        (m) => 
          m.lan.toLowerCase() === pickedMoveLAN.toLowerCase() || 
          m.san.toLowerCase() === pickedMoveLAN.toLowerCase()
      );

      if (matchedMove) {
        const moveRes = chess.move({
          from: matchedMove.from,
          to: matchedMove.to,
          promotion: matchedMove.promotion || 'q'
        });
        if (moveRes) {
          setLastMove({ from: moveRes.from, to: moveRes.to });
          setFen(chess.fen());
        }
      } else {
        // Model dreamt/suggested an illegal chess move (standard LLM chess challenge)
        // Fallback to offline minimax bot to keep gameplay seamless!
        setAiReasoning(`Gemma 3 suggested move "${pickedMoveLAN}" (not currently legal). Activating Stock 16-bit backup engine to maintain turn.`);
        setTimeout(() => {
          const backup = calculateBestMove(chess, 3);
          if (backup.move) {
            const moveRes = chess.move(backup.move);
            if (moveRes) {
              setLastMove({ from: moveRes.from, to: moveRes.to });
              setFen(chess.fen());
            }
          }
        }, 1200);
      }

    } catch (apiErr: any) {
      console.warn("API request to local LM Studio failed.", apiErr);
      setAiReasoning(`Failed to connect to local LM Studio at ${lmConfig.baseUrl}. Is LM Studio active and CORS enabled? Reverting to built-in fallback AI.`);
      
      // Fallback transition
      setTimeout(() => {
        const backup = calculateBestMove(chess, 3);
        if (backup.move) {
          const moveRes = chess.move(backup.move);
          if (moveRes) {
            setLastMove({ from: moveRes.from, to: moveRes.to });
            setFen(chess.fen());
          }
        }
      }, 1500);
    } finally {
      setAiThinking(false);
    }
  };

  // Watch Turn trigger for bot plays
  useEffect(() => {
    if (currentTurn === 'b' && !chess.isGameOver() && !aiThinking) {
      if (gameMode === 'human-bot') {
        triggerOfflineBotMove();
      } else if (gameMode === 'gemma-human') {
        triggerGemmaMove();
      }
    }
  }, [fen, gameMode]);

  // Handle Board square clicking interactions
  const handleSquareClick = (square: string) => {
    if (chess.isGameOver() || aiThinking) return;

    // Check if clicked square is in possible targets list (Move Execution!)
    if (validMoves.includes(square) && selectedSquare) {
      // Check if move is a Pawn Promotion
      const piece = chess.get(selectedSquare as Square);
      const toRank = square[1];
      const isPromo = piece && piece.type === 'p' && ((piece.color === 'w' && toRank === '8') || (piece.color === 'b' && toRank === '1'));

      if (isPromo) {
        setPendingMove({ from: selectedSquare, to: square });
        return; // Don't move yet, prompt for promotion selection overlay!
      }

      // Execute normal chess move
      try {
        const moveRes = chess.move({
          from: selectedSquare,
          to: square,
          promotion: 'q' // default queen in basic scenarios
        });
        if (moveRes) {
          setLastMove({ from: selectedSquare, to: square });
          setFen(chess.fen());
        }
      } catch (err) {
        console.error("Illegal move attempt cached:", err);
      }

      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    // Otherwise seek targets for active item
    const pieceOnSquare = chess.get(square as Square);
    if (pieceOnSquare) {
      // Must match turn color
      if (pieceOnSquare.color !== currentTurn) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      // Populate possible choices
      const moves = chess.moves({ square: square as Square, verbose: true });
      const targets = moves.map((m) => m.to);
      setSelectedSquare(square);
      setValidMoves(targets);
    } else {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  // Execute promotion choice
  const handlePromoSelection = (pieceType: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingMove) return;

    try {
      const moveRes = chess.move({
        from: pendingMove.from,
        to: pendingMove.to,
        promotion: pieceType
      });
      if (moveRes) {
        setLastMove({ from: pendingMove.from, to: pendingMove.to });
        setFen(chess.fen());
      }
    } catch (err) {
      console.error("Promotion execute warning:", err);
    }

    setPendingMove(null);
    setSelectedSquare(null);
    setValidMoves([]);
  };

  // Package AppState for StatusPanel readability
  const currentGameState: GameState = {
    fen,
    history,
    currentTurn,
    isCheck,
    isCheckmate,
    isDraw,
    isStalemate,
    captured,
    aiThinking,
    aiReasoning
  };

  return (
    <div className={`min-h-screen text-[#d1d5db] transition-colors duration-500 bg-gradient-to-b ${activeTheme.bgGradient} flex flex-col`}>
      
      {/* Immersive Retro 16-Bit Grid Header */}
      <header className="border-b border-white/10 py-5 px-6 backdrop-blur-md bg-black/40 relative overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.1)_1px,transparent_1px)] bg-[size:16px_16px]" />
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          <div className="flex items-center gap-3">
            {/* Glowing Pixel Icon */}
            <div className={`p-2.5 rounded-lg border flex items-center justify-center ${activeTheme.glowClass}`}>
              <Gamepad2 className={`w-6 h-6 animate-pulse ${activeTheme.accentBlue}`} />
            </div>
            
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-wider text-white uppercase flex items-center gap-1.5 font-mono">
                GLASS <span className={activeTheme.accentPink}>CHESS</span>
                <span className="text-[10px] py-0.5 px-2 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-full select-none font-bold animate-pulse">
                  16-bit
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wide mt-1 uppercase">
                Retro-futuristic tactical grid with LM Studio Gemma AI integration
              </p>
            </div>
          </div>

          {/* Quick Stats Banner inside header */}
          <div className="flex items-center gap-4 bg-slate-950/60 p-2 px-4 rounded-xl border border-white/5 font-mono text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <User className={`w-4 h-4 ${activeTheme.accentBlue}`} />
              <span>White: Player</span>
            </div>
            <div className="h-4 w-[1px] bg-white/10" />
            <div className="flex items-center gap-1.5">
              <Cpu className={`w-4 h-4 ${activeTheme.accentPink}`} />
              <span className="capitalize">{gameMode === 'human-human' ? 'Black: Player' : 'Black: ' + (gameMode === 'human-bot' ? 'Local Bot' : 'Gemma 3')}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Play Cabinet Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center relative overflow-hidden">
        {/* Playfield Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* COLUMN 1: Captures & Chessboard (Strict Static Width Layout) */}
          <div className="lg:col-span-7 xl:col-span-6 flex flex-col items-center gap-4 relative">
            
            {/* Captured Black Pieces Box (Pink Glass) at top of Board */}
            <div className="w-full max-w-[340px] sm:max-w-[420px] md:max-w-[460px]">
              <CapturedPiecesContainer 
                pieces={captured.b} 
                color="b" 
                playerName="White" // Player is white, captured black pieces
              />
            </div>

            {/* Chessboard container - Absolute fixed size holds coordinates cleanly */}
            <div className="relative">
              <ChessBoard
                chess={chess}
                theme={activeTheme}
                selectedSquare={selectedSquare}
                onSquareClick={handleSquareClick}
                validMoves={validMoves}
                lastMove={lastMove}
                kingInCheckSq={kingInCheckSq}
                isFlipped={isFlipped}
              />

              {/* Pawn Promotion Overlay Modal (renders INSIDE the board frame bounds!) */}
              {pendingMove && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-md rounded-xl flex flex-col items-center justify-center p-6 border-2 border-cyan-400/40 z-30 animate-scaleUp">
                  <h3 className="text-sm font-bold font-mono tracking-wider text-cyan-300 uppercase mb-4 text-center">
                    👑 Match Pawn Promotion 👑
                  </h3>
                  <p className="text-[10px] text-slate-450 font-mono text-center mb-6 max-w-xs">
                    Choose crystallizing matrix to augment your advanced pawn node.
                  </p>
                  
                  <div className="grid grid-cols-4 gap-4 w-full max-w-xs">
                    {[
                      { type: 'q', label: 'Queen' },
                      { type: 'r', label: 'Rook' },
                      { type: 'b', label: 'Bishop' },
                      { type: 'n', label: 'Knight' },
                    ].map((promo) => (
                      <button
                        key={promo.type}
                        onClick={() => handlePromoSelection(promo.type as any)}
                        className="flex flex-col items-center justify-center p-2 rounded-lg bg-cyan-950/40 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-400 transition-all active:scale-95 group"
                      >
                        <div className="w-10 h-10 mb-1">
                          <ChessPiece type={promo.type as any} color={currentTurn} id={`promo-${promo.type}`} />
                        </div>
                        <span className="text-[9px] font-mono font-semibold text-slate-300 group-hover:text-cyan-200">
                          {promo.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Captured White Pieces Box (Blue Glass) at bottom of Board */}
            <div className="w-full max-w-[340px] sm:max-w-[420px] md:max-w-[460px]">
              <CapturedPiecesContainer 
                pieces={captured.w} 
                color="w" 
                playerName="Black" // Black captured white pieces
              />
            </div>

          </div>

          {/* COLUMN 2: Game control decks & AI reasoning readouts */}
          <div className="lg:col-span-5 xl:col-span-6 flex flex-col gap-6">
            
            {/* Status updates, turn triggers, and Move Logger */}
            <StatusPanel
              theme={activeTheme}
              history={history}
              mode={gameMode}
              gameState={currentGameState}
              onAutoMoveGemma={triggerGemmaMove}
            />

            {/* Console Settings & Themes */}
            <GameSettings
              currentMode={gameMode}
              onModeChange={setGameMode}
              currentTheme={activeTheme}
              onThemeChange={setThemeId}
              lmConfig={lmConfig}
              onLmConfigChange={setLmConfig}
              onResetGame={handleResetGame}
              onUndoMove={handleUndoMove}
              onFlipBoard={handleFlipBoard}
            />

          </div>

        </div>

        {/* Info Legend Card at footer */}
        <div className={`mt-8 p-3 rounded-xl border border-white/5 backdrop-blur bg-black/20 font-mono text-[10px] text-slate-400 flex flex-col sm:flex-row gap-3 items-center justify-between`}>
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>LM Studio Setup: Startup LM Studio, start Local Server (port 1234), enable Allow-All CORS, then switch mode to Gemma 3 AI!</span>
          </div>
          <a 
            href="https://lmstudio.ai" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-pink-400 hover:underline hover:text-pink-300 shrink-0 font-bold"
          >
            Download LM Studio &rarr;
          </a>
        </div>

      </main>
    </div>
  );
}
