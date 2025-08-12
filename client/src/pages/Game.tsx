import { useState, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import WordDisplay from '@/components/WordDisplay';
import Chat from '@/components/Chat';
import PlayersList from '@/components/PlayersList';
import Statistics from '@/components/Statistics';
import TeamsNew from '@/components/TeamsNew';
import GameModeSelector from '@/components/GameModeSelector';
import MoreGames from '@/components/MoreGames';
import TicTacToeAI from '@/components/TicTacToeAI';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Statistics as StatsType, GameMode } from '@/types/game';

export default function Game() {
  const {
    isConnected,
    gameState,
    players,
    chatMessages,
    teams,
    playerId,
    submitAnswer,
    sendChatMessage,
    setPlayerName,
    voteGameMode,
    createTeam,
    joinTeam
  } = useSocket();

  // Local state
  const [inputAnswer, setInputAnswer] = useState('');
  const [startTime, setStartTime] = useState<number>(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  
  // Modal states
  const [showChat, setShowChat] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showTeams, setShowTeams] = useState(false);
  const [showMoreGames, setShowMoreGames] = useState(false);
  const [showChangeName, setShowChangeName] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showTicTacToe, setShowTicTacToe] = useState(false);

  // Form states
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#00e5ff');

  // Local storage for settings and statistics
  const [playerName, setStoredPlayerName] = useLocalStorage('playerName', `لاعب${Math.floor(Math.random() * 1000)}`);
  const [playerColor, setStoredPlayerColor] = useLocalStorage('playerColor', '#00e5ff');
  const [statistics, setStatistics] = useLocalStorage<StatsType>('gameStatistics', {
    wins: 0,
    bestTime: null,
    totalPoints: 0,
    gamesPlayed: 0,
    successRate: 0,
    averageTime: 0
  });

  // Set player name and color when connected
  useEffect(() => {
    if (isConnected && playerId) {
      setPlayerName(playerName, playerColor);
    }
  }, [isConnected, playerId, playerName, playerColor, setPlayerName]);

  // Update start time when new word appears
  useEffect(() => {
    if (gameState?.currentWord) {
      setStartTime(Date.now());
    }
  }, [gameState?.currentWord]);

  // Track unread messages count
  const [unreadCount, setUnreadCount] = useState(0);
  
  useEffect(() => {
    if (!showChat && chatMessages.length > 0) {
      let newUnread = 0;
      for (let i = chatMessages.length - 1; i >= 0; i--) {
        const message = chatMessages[i];
        if (message && !message.isSystem && message.playerId !== playerId) {
          newUnread++;
        } else {
          break;
        }
      }
      setUnreadCount(newUnread);
      setHasUnreadMessages(newUnread > 0);
    }
  }, [chatMessages, showChat, playerId]);

  const openChat = () => {
    setShowChat(true);
    setHasUnreadMessages(false);
    setUnreadCount(0);
  };

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleSubmitAnswer = () => {
    if (!inputAnswer.trim() || !gameState?.currentWord || !isConnected) {
      console.log('Cannot submit answer:', { answer: inputAnswer.trim(), currentWord: gameState?.currentWord, isConnected });
      return;
    }
    
    const timeUsed = (Date.now() - startTime) / 1000;
    console.log('Submitting answer:', inputAnswer.trim(), 'Time:', timeUsed);
    
    submitAnswer(inputAnswer.trim(), timeUsed);
    setInputAnswer('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmitAnswer();
    }
  };

  const handleChangeName = () => {
    if (newName.trim()) {
      setStoredPlayerName(newName.trim());
      setStoredPlayerColor(newColor);
      setPlayerName(newName.trim(), newColor);
      setShowChangeName(false);
    }
  };

  // Removed duplicate openChat function

  const openChangeName = () => {
    setNewName(playerName);
    setNewColor(playerColor);
    setShowChangeName(true);
  };

  const handleGameModeVote = (mode: GameMode) => {
    voteGameMode(mode);
  };

  const currentPlayer = players.find(p => p.id === playerId);
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen font-arabic">
      <main className="game-container max-w-lg mx-auto p-6 min-h-screen">
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-4xl font-black text-neon-cyan mb-4 text-shadow-neon">
            ⚡ لعبة الكلمات السريعة ⚡
          </h1>
          
          {/* Game Mode Selector */}
          <GameModeSelector 
            currentMode={gameState?.mode || 'normal'} 
            onModeChange={handleGameModeVote}
          />
        </header>

        {/* Game Section */}
        <section className="space-y-4 mb-6">
          {/* Word Display */}
          <WordDisplay 
            word={gameState?.currentWord || 'جاري التحميل...'}
            mode={gameState?.mode || 'normal'}
            lastAnswerInfo={null}
          />

          {/* Input Answer */}
          <Input
            type="text"
            value={inputAnswer}
            onChange={(e) => setInputAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اكتب الكلمة هنا"
            className="w-full text-xl p-4 rounded-full text-center font-bold text-dark-blue bg-light-cyan border-none outline-none focus:shadow-neon-strong transition-shadow"
            autoComplete="off"
            spellCheck={false}
          />

          {/* Points Display */}
          <div className="text-center text-xl font-bold text-neon-cyan">
            النقاط: {currentPlayer?.score || 0} / {gameState?.winningScore || 200}
          </div>
        </section>

        {/* Controls */}
        <section className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {/* Chat Button with Notification */}
            <Button 
              onClick={openChat}
              className="btn-main relative"
            >
              <i className="fas fa-comments mr-2"></i>الشات
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </Button>
            
            {/* Statistics Button */}
            <Button onClick={() => setShowStatistics(true)} className="btn-main">
              <i className="fas fa-chart-bar mr-2"></i>إحصائيات
            </Button>
            
            {/* Teams Button */}
            <Button onClick={() => setShowTeams(true)} className="btn-main">
              <i className="fas fa-users mr-2"></i>الفرق
            </Button>
            
            {/* Change Name Button */}
            <Button onClick={openChangeName} className="btn-main">
              <i className="fas fa-edit mr-2"></i>تغيير الاسم
            </Button>
            
            {/* Instructions Button */}
            <Button onClick={() => setShowInstructions(true)} className="btn-main">
              <i className="fas fa-book mr-2"></i>تعليمات
            </Button>
            
            {/* TicTacToe Button */}
            <Button onClick={() => setShowTicTacToe(true)} className="btn-main">
              <i className="fas fa-th mr-2"></i>إكس أو
            </Button>
            
            {/* Dark Mode Toggle */}
            <Button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="btn-main bg-gradient-to-r from-gray-600 to-gray-700 text-white"
            >
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} mr-2`}></i>
              {isDarkMode ? 'نهاري' : 'ليلي'}
            </Button>
            

          </div>
        </section>

        {/* Players List */}
        <PlayersList players={sortedPlayers} />
      </main>

      {/* Chat Modal */}
      <Chat 
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        messages={chatMessages}
        onSendMessage={sendChatMessage}
      />

      {/* Statistics Modal */}
      <Statistics
        isOpen={showStatistics}
        onClose={() => setShowStatistics(false)}
        statistics={statistics}
        players={sortedPlayers}
        onResetStats={() => setStatistics({
          wins: 0,
          bestTime: null,
          totalPoints: 0,
          gamesPlayed: 0,
          successRate: 0,
          averageTime: 0
        })}
      />

      {/* Teams Modal */}
      <TeamsNew
        isOpen={showTeams}
        onClose={() => setShowTeams(false)}
        teams={teams}
        onCreateTeam={(name: string, color: string) => createTeam(name)}
        onJoinTeam={joinTeam}
      />

      {/* TicTacToe Modal */}
      <TicTacToeAI
        isOpen={showTicTacToe}
        onClose={() => setShowTicTacToe(false)}
        players={players}
      />

      {/* More Games Modal */}
      <MoreGames
        isOpen={showMoreGames}
        onClose={() => setShowMoreGames(false)}
      />

      {/* Change Name Modal */}
      <Dialog open={showChangeName} onOpenChange={setShowChangeName}>
        <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-neon-cyan">تغيير الاسم</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label className="block text-light-cyan font-bold mb-2">الاسم الجديد:</Label>
              <Input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="اكتب اسمك الجديد"
                maxLength={20}
                className="w-full px-4 py-3 rounded-lg bg-dark-blue text-light-cyan border-none outline-none focus:bg-medium-blue transition-colors"
              />
            </div>
            
            <div>
              <Label className="block text-light-cyan font-bold mb-2">لون الاسم:</Label>
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="w-full h-12 rounded-lg border-none cursor-pointer"
              />
            </div>
            
            <div className="flex gap-3">
              <Button 
                onClick={() => setShowChangeName(false)}
                className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-bold"
              >
                إلغاء
              </Button>
              <Button 
                onClick={handleChangeName}
                className="flex-1 btn-main"
              >
                تأكيد
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Instructions Modal */}
      <Dialog open={showInstructions} onOpenChange={setShowInstructions}>
        <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-md max-h-96 overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-neon-cyan">
              <i className="fas fa-book mr-2"></i>تعليمات اللعبة
            </DialogTitle>
          </DialogHeader>
          
          <div className="text-light-cyan space-y-3 text-sm leading-relaxed">
            <ol className="list-decimal list-inside space-y-2">
              <li>تظهر كلمة واحدة لجميع اللاعبين، اكتبها بأسرع وقت ممكن.</li>
              <li>لاعب واحد فقط يستطيع الإجابة على كل كلمة.</li>
              <li>كل إجابة صحيحة تمنحك 10 نقاط.</li>
              <li>اللاعب الذي يصل إلى 200 نقطة يفوز باللعبة.</li>
              <li>هناك ثلاثة أنماط للعب: عادي، معكوس، وكلمات ناقصة.</li>
              <li>يمكنك إنشاء فرق والتنافس جماعياً.</li>
              <li>تُحفظ إحصائياتك محلياً على جهازك.</li>
              <li>استخدم الشات للتواصل مع اللاعبين الآخرين.</li>
              <li>يمكنك تفعيل الوضع الليلي للراحة البصرية.</li>
              <li>استمتع باللعب واحترم اللاعبين الآخرين!</li>
            </ol>
          </div>
          
          <Button 
            onClick={() => setShowInstructions(false)}
            className="w-full mt-6 btn-main"
          >
            فهمت، ابدأ اللعب!
          </Button>
        </DialogContent>
      </Dialog>

      {/* Connection Status */}
      {!isConnected && (
        <div className="fixed top-4 right-4 bg-error-red text-white px-4 py-2 rounded-lg shadow-lg">
          <i className="fas fa-wifi mr-2"></i>انقطع الاتصال... جاري الإعادة...
        </div>
      )}
    </div>
  );
}
