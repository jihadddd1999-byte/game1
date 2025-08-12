import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { Player, GameMode, ChatMessage } from "@shared/schema";

const words = [
  "تفاحة","برمجة","مكتبة","حاسوب","شجرة","سماء","زهرة","ماء","كرة","كتاب",
  "قلم","نافذة","بحر","مدرسة","مدينة","سيارة","هاتف","طائرة","قهوة","شمس",
  "قمر","نهر","جبل","مطر","نوم","صديق","سعادة","ليل","نهار","بيت",
  "سفينة","صندوق","مفتاح","حديقة","شارع","طاولة","كرسي","باب","صورة",
  "لوحة","موسيقى","مطبخ","مروحة","ساعة","قطار","مستشفى","مطار","ملعب",
  "بحيرة","نبات","غابة","صحراء","صخرة","نجمة","بركان","ثلج","رياح",
  "غيمة","صوت","رائحة","لون","طعم","بطيخ","شعور","ذاكرة","حلم","كهرباء",
  "ضوء","ظل","برد","حار","رمل","صابون","زيت","سكر","ملح","فلفل"
];

const specialNameColors: Record<string, string> = {
  "جهاد": "#00ffe7",
  "زيزو": "#ff3366", 
  "أسامة": "#cc33ff",
  "مصطفى": "#33ff99",
  "حلا": "#ff33cc",
  "نور": "#ffff33",
  "كول": "#33ccff"
};

interface ExtendedWebSocket extends WebSocket {
  playerId?: string;
  isAlive?: boolean;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  let currentWordIndex = 0;
  let gameTimer: NodeJS.Timeout | null = null;
  
  function getRandomWord(): string {
    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex];
  }

  async function chooseNewWord() {
    const newWord = getRandomWord();
    await storage.setCurrentWord(newWord);
    
    // Reset all players' canAnswer status
    const players = await storage.getAllPlayers();
    for (const player of players) {
      await storage.updatePlayer(player.id, { canAnswer: true });
    }

    broadcastToAll({
      type: 'newWord',
      data: { 
        word: newWord,
        mode: (await storage.getGameState()).mode 
      }
    });
  }

  function transformWord(word: string, mode: GameMode): string {
    switch (mode) {
      case 'reverse':
        return word.split('').reverse().join('');
      case 'incomplete':
        // Replace random characters with underscores
        const chars = word.split('');
        const numToHide = Math.max(1, Math.floor(chars.length * 0.4));
        for (let i = 0; i < numToHide; i++) {
          const randomIndex = Math.floor(Math.random() * chars.length);
          chars[randomIndex] = '_';
        }
        return chars.join('');
      default:
        return word;
    }
  }

  function broadcastToAll(message: any) {
    wss.clients.forEach((client: ExtendedWebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  function broadcastToPlayer(playerId: string, message: any) {
    wss.clients.forEach((client: ExtendedWebSocket) => {
      if (client.readyState === WebSocket.OPEN && client.playerId === playerId) {
        client.send(JSON.stringify(message));
      }
    });
  }

  async function broadcastGameState() {
    const gameState = await storage.getGameState();
    broadcastToAll({
      type: 'gameState',
      data: gameState
    });
  }

  async function broadcastPlayersList() {
    const players = await storage.getAllPlayers();
    const sortedPlayers = players.sort((a, b) => b.score - a.score);
    broadcastToAll({
      type: 'playersList',
      data: sortedPlayers
    });
  }

  wss.on('connection', async (ws: ExtendedWebSocket) => {
    ws.isAlive = true;

    // Create new player
    const newPlayer = await storage.addPlayer({
      name: `لاعب${Math.floor(Math.random() * 1000)}`,
      score: 0,
      wins: 0,
      color: '#00e5ff',
      canAnswer: true,
      isOnline: true,
      bestTime: null,
      totalPoints: 0,
      gamesPlayed: 0
    });

    ws.playerId = newPlayer.id;

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'welcome',
      data: { playerId: newPlayer.id }
    }));

    // Send current game state
    const gameState = await storage.getGameState();
    ws.send(JSON.stringify({
      type: 'gameState',
      data: gameState
    }));

    // Send chat history
    const chatMessages = await storage.getChatMessages(20);
    ws.send(JSON.stringify({
      type: 'chatHistory',
      data: chatMessages
    }));

    // Broadcast system message about new player
    const systemMessage = await storage.addChatMessage({
      playerId: 'system',
      playerName: 'النظام',
      playerColor: '#55ff77',
      message: `${newPlayer.name} انضم إلى اللعبة`,
      isSystem: true
    });

    broadcastToAll({
      type: 'chatMessage',
      data: systemMessage
    });

    await broadcastPlayersList();

    // Start game if this is the first player and no word is set
    if (!gameState.currentWord) {
      await chooseNewWord();
    }

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        const { type, payload } = message;

        switch (type) {
          case 'setName':
            if (ws.playerId && payload.name) {
              const player = await storage.getPlayer(ws.playerId);
              if (player) {
                const oldName = player.name;
                let color = payload.color || player.color;
                
                // Override with special color if name matches
                if (specialNameColors[payload.name]) {
                  color = specialNameColors[payload.name];
                }

                await storage.updatePlayer(ws.playerId, {
                  name: payload.name.substring(0, 20),
                  color: color
                });

                const systemMessage = await storage.addChatMessage({
                  playerId: 'system',
                  playerName: 'النظام', 
                  playerColor: '#55ff77',
                  message: `${oldName} غير اسمه إلى ${payload.name}`,
                  isSystem: true
                });

                broadcastToAll({
                  type: 'chatMessage',
                  data: systemMessage
                });

                await broadcastPlayersList();
              }
            }
            break;

          case 'submitAnswer':
            if (ws.playerId && payload.answer) {
              const player = await storage.getPlayer(ws.playerId);
              const gameState = await storage.getGameState();
              
              if (player && player.canAnswer && gameState.currentWord) {
                const answer = payload.answer.trim();
                const timeUsed = parseFloat(payload.timeUsed) || 0;
                
                // Check if answer is correct based on game mode
                let isCorrect = false;
                switch (gameState.mode) {
                  case 'normal':
                    isCorrect = answer === gameState.currentWord;
                    break;
                  case 'reverse':
                    isCorrect = answer === gameState.currentWord.split('').reverse().join('');
                    break;
                  case 'incomplete':
                    // For incomplete mode, check if answer matches original word
                    isCorrect = answer === gameState.currentWord;
                    break;
                }

                if (isCorrect) {
                  // Update player score and stats
                  const newScore = player.score + gameState.pointsPerCorrect;
                  const newBestTime = player.bestTime ? Math.min(player.bestTime, timeUsed) : timeUsed;
                  
                  await storage.updatePlayer(ws.playerId, {
                    score: newScore,
                    canAnswer: false,
                    bestTime: newBestTime,
                    totalPoints: player.totalPoints + gameState.pointsPerCorrect
                  });

                  // Disable answering for all other players for this word
                  const allPlayers = await storage.getAllPlayers();
                  for (const p of allPlayers) {
                    if (p.id !== ws.playerId) {
                      await storage.updatePlayer(p.id, { canAnswer: false });
                    }
                  }

                  // Send success message
                  const successMessage = await storage.addChatMessage({
                    playerId: 'system',
                    playerName: 'النظام',
                    playerColor: '#55ff77',
                    message: `✅ ${player.name} أجاب بشكل صحيح في ${timeUsed.toFixed(2)} ثانية!`,
                    isSystem: true
                  });

                  broadcastToAll({
                    type: 'chatMessage',
                    data: successMessage
                  });

                  broadcastToAll({
                    type: 'correctAnswer',
                    data: {
                      playerId: ws.playerId,
                      playerName: player.name,
                      timeUsed: timeUsed
                    }
                  });

                  // Check for win condition
                  if (newScore >= gameState.winningScore) {
                    await storage.updatePlayer(ws.playerId, { 
                      wins: player.wins + 1,
                      gamesPlayed: player.gamesPlayed + 1 
                    });

                    const winMessage = await storage.addChatMessage({
                      playerId: 'system',
                      playerName: 'النظام',
                      playerColor: '#ffff33',
                      message: `🎉 ${player.name} فاز باللعبة! مبروك!`,
                      isSystem: true
                    });

                    broadcastToAll({
                      type: 'chatMessage',
                      data: winMessage
                    });

                    broadcastToAll({
                      type: 'gameWon',
                      data: {
                        winnerId: ws.playerId,
                        winnerName: player.name
                      }
                    });

                    // Reset all players' scores
                    const allPlayers = await storage.getAllPlayers();
                    for (const p of allPlayers) {
                      await storage.updatePlayer(p.id, { 
                        score: 0, 
                        canAnswer: true,
                        gamesPlayed: p.gamesPlayed + (p.id === ws.playerId ? 0 : 1)
                      });
                    }
                  }

                  await broadcastPlayersList();

                  // Start new round after 2 seconds
                  setTimeout(async () => {
                    await chooseNewWord();
                    await broadcastGameState();
                    await broadcastPlayersList();
                  }, 2000);

                } else {
                  // Wrong answer
                  const errorMessage = await storage.addChatMessage({
                    playerId: 'system',
                    playerName: 'النظام',
                    playerColor: '#ff3366',
                    message: `❌ ${player.name}: إجابة خاطئة!`,
                    isSystem: true
                  });

                  broadcastToAll({
                    type: 'chatMessage',
                    data: errorMessage
                  });

                  broadcastToPlayer(ws.playerId, {
                    type: 'wrongAnswer'
                  });
                }
              }
            }
            break;

          case 'sendMessage':
            if (ws.playerId && payload.message) {
              const player = await storage.getPlayer(ws.playerId);
              if (player) {
                const chatMessage = await storage.addChatMessage({
                  playerId: ws.playerId,
                  playerName: player.name,
                  playerColor: player.color,
                  message: payload.message.substring(0, 120),
                  isSystem: false
                });

                broadcastToAll({
                  type: 'chatMessage',
                  data: chatMessage
                });
              }
            }
            break;

          case 'voteGameMode':
            if (ws.playerId && payload.mode) {
              const gameState = await storage.getGameState();
              if (gameState.mode !== payload.mode) {
                await storage.setGameMode(payload.mode);
                
                const player = await storage.getPlayer(ws.playerId);
                const modeNames: Record<GameMode, string> = {
                  normal: 'العادي',
                  reverse: 'المعكوس', 
                  incomplete: 'الناقص'
                };

                const modeMessage = await storage.addChatMessage({
                  playerId: 'system',
                  playerName: 'النظام',
                  playerColor: '#00e5ff',
                  message: `تم تغيير نمط اللعبة إلى: ${modeNames[payload.mode as GameMode]} بواسطة ${player?.name}`,
                  isSystem: true
                });

                broadcastToAll({
                  type: 'chatMessage',
                  data: modeMessage
                });

                await broadcastGameState();
                await chooseNewWord();
              }
            }
            break;

          case 'createTeam':
            if (ws.playerId && payload.teamName) {
              const team = await storage.createTeam(payload.teamName, ws.playerId);
              
              broadcastToAll({
                type: 'teamsUpdate',
                data: await storage.getAllTeams()
              });

              const player = await storage.getPlayer(ws.playerId);
              const teamMessage = await storage.addChatMessage({
                playerId: 'system',
                playerName: 'النظام',
                playerColor: '#00e5ff',
                message: `${player?.name} أنشأ فريق: ${team.name}`,
                isSystem: true
              });

              broadcastToAll({
                type: 'chatMessage',
                data: teamMessage
              });
            }
            break;

          case 'joinTeam':
            if (ws.playerId && payload.teamId) {
              const success = await storage.joinTeam(payload.teamId, ws.playerId);
              if (success) {
                broadcastToAll({
                  type: 'teamsUpdate', 
                  data: await storage.getAllTeams()
                });
              }
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', async () => {
      if (ws.playerId) {
        const player = await storage.getPlayer(ws.playerId);
        if (player) {
          const leaveMessage = await storage.addChatMessage({
            playerId: 'system',
            playerName: 'النظام',
            playerColor: '#ff6666',
            message: `${player.name} غادر اللعبة`,
            isSystem: true
          });

          broadcastToAll({
            type: 'chatMessage',
            data: leaveMessage
          });
        }

        await storage.removePlayer(ws.playerId);
        await broadcastPlayersList();

        // If no players left, reset game
        const remainingPlayers = await storage.getAllPlayers();
        if (remainingPlayers.length === 0) {
          await storage.updateGameState({ 
            currentWord: '', 
            isActive: false 
          });
          if (gameTimer) {
            clearTimeout(gameTimer);
            gameTimer = null;
          }
        }
      }
    });
  });

  // Heartbeat to detect broken connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws: ExtendedWebSocket) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  return httpServer;
}
