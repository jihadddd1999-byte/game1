export interface Player {
  id: string;
  name: string;
  score: number;
  wins: number;
  color: string;
  canAnswer: boolean;
  isOnline: boolean;
  bestTime: number | null;
  totalPoints: number;
  gamesPlayed: number;
}

export interface GameState {
  currentWord: string;
  mode: GameMode;
  players: Player[];
  isActive: boolean;
  winnerId: string | null;
  winningScore: number;
  pointsPerCorrect: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  message: string;
  timestamp: number;
  isSystem: boolean;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  members: string[];
  memberIds: string[];
  totalPoints: number;
  score: number;
  wins: number;
}

export interface Statistics {
  wins: number;
  bestTime: number | null;
  totalPoints: number;
  gamesPlayed: number;
  successRate: number;
  averageTime: number;
}

export type GameMode = 'normal' | 'reverse' | 'incomplete';

export interface GameModeVote {
  playerId: string;
  mode: GameMode;
}

export interface WordAnswer {
  playerId: string;
  answer: string;
  timeUsed: number;
  timestamp: number;
}
