export type GameMode = 'gemma-human' | 'human-human' | 'human-bot';

export type ChessThemeID = 'neon-arcade' | 'cyber-quartz' | 'retro-terminal' | 'vaporwave-sunset';

export interface ChessTheme {
  id: ChessThemeID;
  name: string;
  boardWhite: string;
  boardBlack: string;
  boardHighlight: string;
  boardLastMove: string;
  boardChecked: string;
  boardSelected: string;
  bgGradient: string;
  panelBg: string;
  textPrimary: string;
  textSecondary: string;
  borderColor: string;
  accentPink: string;
  accentBlue: string;
  glowClass: string;
  glassClass: string;
}

export interface CapturedPieces {
  w: string[]; // Captured white pieces (blue glass)
  b: string[]; // Captured black pieces (pink glass)
}

export interface LmStudioConfig {
  baseUrl: string;
  modelId: string;
  temperature: number;
  systemPrompt: string;
}

export interface GameState {
  fen: string;
  history: string[];
  currentTurn: 'w' | 'b';
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  captured: CapturedPieces;
  aiThinking: boolean;
  aiReasoning: string;
}
