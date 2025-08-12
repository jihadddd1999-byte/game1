import { Player, GameState, ChatMessage, Team, GameMode } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Player operations
  addPlayer(player: Omit<Player, 'id'>): Promise<Player>;
  removePlayer(playerId: string): Promise<void>;
  updatePlayer(playerId: string, updates: Partial<Player>): Promise<Player | null>;
  getPlayer(playerId: string): Promise<Player | null>;
  getAllPlayers(): Promise<Player[]>;

  // Game state
  getGameState(): Promise<GameState>;
  updateGameState(updates: Partial<GameState>): Promise<GameState>;
  setCurrentWord(word: string): Promise<void>;
  setGameMode(mode: GameMode): Promise<void>;

  // Chat
  addChatMessage(message: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage>;
  getChatMessages(limit?: number): Promise<ChatMessage[]>;

  // Teams
  createTeam(name: string, creatorId: string): Promise<Team>;
  deleteTeam(teamId: string): Promise<boolean>;
  joinTeam(teamId: string, playerId: string): Promise<boolean>;
  leaveTeam(teamId: string, playerId: string): Promise<boolean>;
  getAllTeams(): Promise<Team[]>;
}

export class MemStorage implements IStorage {
  private players: Map<string, Player> = new Map();
  private gameState: GameState;
  private chatMessages: ChatMessage[] = [];
  private teams: Map<string, Team> = new Map();

  constructor() {
    this.gameState = {
      currentWord: '',
      mode: 'normal',
      players: [],
      isActive: false,
      winnerId: null,
      winningScore: 200,
      pointsPerCorrect: 10
    };
  }

  async addPlayer(playerData: Omit<Player, 'id'>): Promise<Player> {
    const id = randomUUID();
    const player: Player = { ...playerData, id };
    this.players.set(id, player);
    await this.updateGameState({ players: Array.from(this.players.values()) });
    return player;
  }

  async removePlayer(playerId: string): Promise<void> {
    this.players.delete(playerId);
    await this.updateGameState({ players: Array.from(this.players.values()) });
  }

  async updatePlayer(playerId: string, updates: Partial<Player>): Promise<Player | null> {
    const player = this.players.get(playerId);
    if (!player) return null;
    
    const updatedPlayer = { ...player, ...updates };
    this.players.set(playerId, updatedPlayer);
    await this.updateGameState({ players: Array.from(this.players.values()) });
    return updatedPlayer;
  }

  async getPlayer(playerId: string): Promise<Player | null> {
    return this.players.get(playerId) || null;
  }

  async getAllPlayers(): Promise<Player[]> {
    return Array.from(this.players.values());
  }

  async getGameState(): Promise<GameState> {
    return { ...this.gameState, players: Array.from(this.players.values()) };
  }

  async updateGameState(updates: Partial<GameState>): Promise<GameState> {
    this.gameState = { ...this.gameState, ...updates };
    return this.gameState;
  }

  async setCurrentWord(word: string): Promise<void> {
    this.gameState.currentWord = word;
    // Reset all players' canAnswer to true for new word
    for (const [id, player] of Array.from(this.players.entries())) {
      this.players.set(id, { ...player, canAnswer: true });
    }
  }

  async setGameMode(mode: GameMode): Promise<void> {
    this.gameState.mode = mode;
  }

  async addChatMessage(messageData: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    const message: ChatMessage = {
      ...messageData,
      id: randomUUID(),
      timestamp: Date.now()
    };
    this.chatMessages.push(message);
    
    // Keep only last 100 messages
    if (this.chatMessages.length > 100) {
      this.chatMessages = this.chatMessages.slice(-100);
    }
    
    return message;
  }

  async getChatMessages(limit: number = 50): Promise<ChatMessage[]> {
    return this.chatMessages.slice(-limit);
  }

  async createTeam(name: string, creatorId: string): Promise<Team> {
    const team: Team = {
      id: randomUUID(),
      name,
      memberIds: [creatorId],
      score: 0,
      wins: 0
    };
    this.teams.set(team.id, team);
    return team;
  }

  async deleteTeam(teamId: string): Promise<boolean> {
    return this.teams.delete(teamId);
  }

  async joinTeam(teamId: string, playerId: string): Promise<boolean> {
    const team = this.teams.get(teamId);
    if (!team) return false;
    
    if (!team.memberIds.includes(playerId)) {
      team.memberIds.push(playerId);
      this.teams.set(teamId, team);
    }
    return true;
  }

  async leaveTeam(teamId: string, playerId: string): Promise<boolean> {
    const team = this.teams.get(teamId);
    if (!team) return false;
    
    team.memberIds = team.memberIds.filter(id => id !== playerId);
    this.teams.set(teamId, team);
    return true;
  }

  async getAllTeams(): Promise<Team[]> {
    return Array.from(this.teams.values());
  }
}

export const storage = new MemStorage();
