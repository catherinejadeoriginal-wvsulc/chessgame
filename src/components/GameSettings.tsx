import React, { useState } from 'react';
import { GameMode, ChessTheme, ChessThemeID, LmStudioConfig } from '../types';
import { CHESS_THEMES } from '../utils/themes';
import { Sliders, RefreshCw, Sparkles, Terminal, ShieldAlert, Cpu } from 'lucide-react';

interface GameSettingsProps {
  currentMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  currentTheme: ChessTheme;
  onThemeChange: (themeId: ChessThemeID) => void;
  lmConfig: LmStudioConfig;
  onLmConfigChange: (config: LmStudioConfig) => void;
  onResetGame: () => void;
  onUndoMove: () => void;
  onFlipBoard: () => void;
}

export const GameSettings: React.FC<GameSettingsProps> = ({
  currentMode,
  onModeChange,
  currentTheme,
  onThemeChange,
  lmConfig,
  onLmConfigChange,
  onResetGame,
  onUndoMove,
  onFlipBoard
}) => {
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; msg: string } | null>(null);

  const testLmConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);
    try {
      // LM Studio usually serves /v1/models or v1/chat/completions
      const url = `${lmConfig.baseUrl.replace(/\/$/, '')}/models`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors'
      });

      if (response.ok) {
        const data = await response.json();
        const modelNames = data.data?.map((m: any) => m.id).join(', ') || 'Connected';
        setTestResult({
          success: true,
          msg: `Connected! Available models: ${modelNames.substring(0, 50)}${modelNames.length > 50 ? '...' : ''}`
        });
      } else {
        setTestResult({
          success: false,
          msg: `Connected, but received status code ${response.status}.`
        });
      }
    } catch (e: any) {
      console.warn("LM Studio connection standard check skipped/error:", e);
      setTestResult({
        success: false,
        msg: `Connection failed. Try enabling 'CORS: Allow All Origins' inside LM Studio settings panel.`
      });
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className={`p-4 rounded-xl flex flex-col gap-4 transition-all duration-300 ${currentTheme.panelBg}`}>
      {/* Title */}
      <div className="flex items-center gap-2 pb-2 border-b border-white/10">
        <Sliders className={`w-5 h-5 ${currentTheme.accentBlue}`} />
        <h2 className={`font-semibold tracking-[0.08em] uppercase text-xs sm:text-sm ${currentTheme.accentBlue}`}>
          Game Console Control
        </h2>
      </div>

      {/* Main Buttons Rows */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onResetGame}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-orange-600/15 hover:bg-orange-600/25 border border-orange-500/30 transition-all font-mono text-[10px] text-orange-300"
        >
          <RefreshCw className="w-4.5 h-4.5 mb-1 text-orange-400" />
          <span>New Game</span>
        </button>

        <button
          onClick={onUndoMove}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-yellow-600/15 hover:bg-yellow-600/25 border border-yellow-500/30 transition-all font-mono text-[10px] text-yellow-300"
        >
          <Sliders className="w-4.5 h-4.5 mb-1 rotate-90 text-yellow-400" />
          <span>Undo</span>
        </button>

        <button
          onClick={onFlipBoard}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 transition-all font-mono text-[10px] text-indigo-300"
        >
          <Cpu className="w-4.5 h-4.5 mb-1 text-indigo-400" />
          <span>Flip Board</span>
        </button>
      </div>

      {/* Match Mode Settings */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Match Settings</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { id: 'human-human', label: 'Human pVP', desc: 'Local 2 players' },
            { id: 'human-bot', label: 'Local Bot', desc: '16-bit Stock AI' },
            { id: 'gemma-human', label: 'Gemma 3 AI', desc: 'LM Studio Engine' },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id as GameMode)}
              className={`p-2 rounded-lg text-left transition-all relative border flex flex-col justify-between ${
                currentMode === mode.id
                  ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.25)]'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              <span className={`text-[11px] font-mono font-semibold ${
                currentMode === mode.id ? 'text-cyan-300' : 'text-slate-200'
              }`}>
                {mode.label}
              </span>
              <span className="text-[8px] font-mono text-slate-400 mt-1">{mode.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Themes Settings */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Cabinet Skin</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CHESS_THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => onThemeChange(theme.id)}
              className={`p-1.5 rounded-lg text-center transition-all border ${
                currentTheme.id === theme.id
                  ? 'bg-pink-500/15 border-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.25)]'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              <span className={`text-[9px] font-mono font-semibold block truncate ${
                currentTheme.id === theme.id ? 'text-pink-300' : 'text-slate-300'
              }`}>
                {theme.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Gemma 3 LM Studio Config Form (Display only when Gemma mode selected) */}
      {currentMode === 'gemma-human' && (
        <div className="mt-2 p-3 rounded-lg bg-black/40 border border-cyan-500/20 flex flex-col gap-2.5 animate-fadeIn">
          <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-mono font-bold tracking-wide text-cyan-400">Gemma 3 LM Studio API</span>
            </div>
            <span className="text-[8px] font-mono px-1 py-0.2 bg-cyan-950/40 text-cyan-400 border border-cyan-500/20 rounded">
              Localhost Loop
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-slate-400 uppercase">Base URL</label>
              <input
                type="text"
                value={lmConfig.baseUrl}
                onChange={(e) => onLmConfigChange({ ...lmConfig, baseUrl: e.target.value })}
                className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-400 w-full"
                placeholder="http://localhost:1234/v1"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-slate-400 uppercase">Model Identifier</label>
              <input
                type="text"
                value={lmConfig.modelId}
                onChange={(e) => onLmConfigChange({ ...lmConfig, modelId: e.target.value })}
                className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-[11px] font-mono text-cyan-300 focus:outline-none focus:border-cyan-400 w-full"
                placeholder="gemma-3"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-[8px] font-mono text-slate-400 uppercase">Bot System Instructions</label>
            </div>
            <textarea
              value={lmConfig.systemPrompt}
              onChange={(e) => onLmConfigChange({ ...lmConfig, systemPrompt: e.target.value })}
              className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-[9px] font-mono text-slate-300 focus:outline-none focus:border-cyan-400 h-14 resize-none w-full"
            />
          </div>

          {/* Connection Test Row */}
          <div className="flex flex-col gap-1.5 mt-1 border-t border-white/5 pt-2">
            <div className="flex justify-between items-center gap-2">
              <button
                onClick={testLmConnection}
                disabled={testingConnection}
                className="px-2.5 py-1 rounded bg-cyan-700/20 hover:bg-cyan-700/35 border border-cyan-500/30 text-[9px] font-mono text-cyan-300 transition-all active:scale-95 disabled:opacity-55"
              >
                {testingConnection ? 'Testing...' : 'Check Connection'}
              </button>
              
              <span className="text-[8px] font-mono text-slate-400 italic text-right leading-tight max-w-[65%]">
                Make sure LM Studio is running local API server.
              </span>
            </div>

            {testResult && (
              <div className={`p-1.5 rounded text-[9px] font-mono flex items-start gap-1 ${
                testResult.success
                  ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-950/30 border border-rose-500/30 text-rose-400'
              }`}>
                <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{testResult.msg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
