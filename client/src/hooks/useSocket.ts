import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, ChatMessage, Player, GameMode, Team } from '@/types/game';

interface UseSocketReturn {
  socket: WebSocket | null;
  isConnected: boolean;
  gameState: GameState | null;
  players: Player[];
  chatMessages: ChatMessage[];
  teams: Team[];
  playerId: string | null;
  sendMessage: (type: string, payload: any) => void;
  submitAnswer: (answer: string, timeUsed: number) => void;
  sendChatMessage: (message: string) => void;
  setPlayerName: (name: string, color?: string) => void;
  voteGameMode: (mode: GameMode) => void;
  createTeam: (teamName: string) => void;
  joinTeam: (teamId: string) => void;
}

export function useSocket(): UseSocketReturn {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    // Prevent multiple connections
    if (socket && socket.readyState === WebSocket.OPEN) {
      return;
    }

    // Clear existing timeouts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      const ws = new WebSocket(wsUrl) as WebSocket & { playerId: string };
      
      // Store player ID persistently
      let storedPlayerId = sessionStorage.getItem('playerId');
      if (!storedPlayerId) {
        storedPlayerId = crypto.randomUUID();
        sessionStorage.setItem('playerId', storedPlayerId);
      }
      ws.playerId = storedPlayerId;
      
      ws.onopen = () => {
        console.log('Connected to game server');
        setIsConnected(true);
        setSocket(ws);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'welcome':
              setPlayerId(message.data.playerId);
              break;
              
            case 'gameState':
              setGameState(message.data);
              break;
              
            case 'playersList':
              setPlayers(message.data);
              break;
              
            case 'chatMessage':
              setChatMessages(prev => [...prev, message.data]);
              break;
              
            case 'chatHistory':
              setChatMessages(message.data);
              break;
              
            case 'teamsUpdate':
              setTeams(message.data);
              break;
              
            case 'newWord':
              // Handle new word
              if (gameState) {
                setGameState(prev => prev ? { 
                  ...prev, 
                  currentWord: message.data.word,
                  mode: message.data.mode 
                } : null);
              }
              break;
              
            case 'correctAnswer':
              // Handle correct answer feedback
              break;
              
            case 'wrongAnswer':
              // Handle wrong answer feedback
              break;
              
            case 'gameWon':
              // Handle game won
              break;
              
            default:
              console.log('Unknown message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('Disconnected from game server');
        setIsConnected(false);
        setSocket(null);
        
        // Only attempt to reconnect if it wasn't intentional and we're still on the page
        if (event.code !== 1000 && event.code !== 1005 && !document.hidden) {
          reconnectTimeoutRef.current = setTimeout(() => {
            if (!socket || socket.readyState === WebSocket.CLOSED) {
              console.log('Attempting to reconnect...');
              connect();
            }
          }, 5000); // Increased timeout to 5 seconds
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      
      // Attempt to reconnect after 5 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 5000);
    }
  }, []);

  useEffect(() => {
    connect();
    
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socket) {
        socket.close();
      }
    };
  }, [connect]);

  const sendMessage = useCallback((type: string, payload: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, payload }));
    }
  }, [socket]);

  const submitAnswer = useCallback((answer: string, timeUsed: number) => {
    sendMessage('submitAnswer', { answer, timeUsed });
  }, [sendMessage]);

  const sendChatMessage = useCallback((message: string) => {
    sendMessage('sendMessage', { message });
  }, [sendMessage]);

  const setPlayerName = useCallback((name: string, color?: string) => {
    sendMessage('setName', { name, color });
  }, [sendMessage]);

  const voteGameMode = useCallback((mode: GameMode) => {
    sendMessage('voteGameMode', { mode });
  }, [sendMessage]);

  const createTeam = useCallback((teamName: string, teamColor?: string) => {
    sendMessage('createTeam', { teamName, teamColor: teamColor || '#00e5ff' });
  }, [sendMessage]);

  const joinTeam = useCallback((teamId: string) => {
    sendMessage('joinTeam', { teamId });
  }, [sendMessage]);

  return {
    socket,
    isConnected,
    gameState,
    players,
    chatMessages,
    teams,
    playerId,
    sendMessage,
    submitAnswer,
    sendChatMessage,
    setPlayerName,
    voteGameMode,
    createTeam,
    joinTeam,
  };
}
