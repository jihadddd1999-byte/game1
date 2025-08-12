import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface TicTacToeAIProps {
  isOpen: boolean;
  onClose: () => void;
  players?: { id: string; name: string; }[];
}

type Player = 'X' | 'O' | null;
type Board = Player[];

export default function TicTacToeAI({ isOpen, onClose, players = [] }: TicTacToeAIProps) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<'X' | 'O'>('X');
  const [gameMode, setGameMode] = useState<'ai' | 'player'>('ai');
  const [winner, setWinner] = useState<string | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [playerName] = useState(players[0]?.name || 'اللاعب');

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // صفوف
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // أعمدة
    [0, 4, 8], [2, 4, 6] // أقطار
  ];

  const checkWinner = (board: Board): string | null => {
    for (const combo of winningCombinations) {
      const [a, b, c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a] === 'X' ? playerName : 'الذكاء الاصطناعي';
      }
    }
    return null;
  };

  const checkDraw = (board: Board): boolean => {
    return board.every(cell => cell !== null) && !checkWinner(board);
  };

  const minimax = (board: Board, depth: number, isMaximizing: boolean): number => {
    const winner = checkWinner(board);
    if (winner === 'الذكاء الاصطناعي') return 1;
    if (winner === playerName) return -1;
    if (checkDraw(board)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = 'O';
          const score = minimax(board, depth + 1, false);
          board[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = 'X';
          const score = minimax(board, depth + 1, true);
          board[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getAIMove = (board: Board): number => {
    let bestScore = -Infinity;
    let bestMove = 0;
    
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        const score = minimax(board, 0, false);
        board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  };

  const handleCellClick = (index: number) => {
    if (board[index] || winner || isDraw || currentPlayer !== 'X') return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    const gameDraw = checkDraw(newBoard);

    if (gameWinner) {
      setWinner(gameWinner);
    } else if (gameDraw) {
      setIsDraw(true);
    } else if (gameMode === 'ai') {
      setCurrentPlayer('O');
      
      // تحريك AI بعد 500ms
      setTimeout(() => {
        const aiMove = getAIMove(newBoard);
        newBoard[aiMove] = 'O';
        setBoard([...newBoard]);
        
        const aiWinner = checkWinner(newBoard);
        const aiDraw = checkDraw(newBoard);
        
        if (aiWinner) {
          setWinner(aiWinner);
        } else if (aiDraw) {
          setIsDraw(true);
        } else {
          setCurrentPlayer('X');
        }
      }, 500);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
    setIsDraw(false);
  };

  const renderCell = (index: number) => (
    <button
      key={index}
      onClick={() => handleCellClick(index)}
      className="w-20 h-20 bg-gradient-to-br from-dark-blue to-medium-blue border-2 border-neon-cyan rounded-lg text-3xl font-bold text-light-cyan hover:bg-neon-cyan hover:bg-opacity-20 transition-all"
      disabled={!!board[index] || !!winner || isDraw}
    >
      {board[index]}
    </button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-neon-cyan text-center">
            <i className="fas fa-gamepad mr-2"></i>إكس أو - ذكاء اصطناعي
          </DialogTitle>
        </DialogHeader>

        <div className="text-center space-y-4">
          {/* اختيار نمط اللعبة */}
          <div className="flex gap-2">
            <Button
              onClick={() => {setGameMode('ai'); resetGame();}}
              className={`flex-1 py-2 rounded-lg font-bold transition-colors ${
                gameMode === 'ai' ? 'bg-neon-cyan text-dark-blue' : 'bg-medium-blue text-light-cyan hover:bg-neon-blue'
              }`}
            >
              ضد AI
            </Button>
            <Button
              onClick={() => {setGameMode('player'); resetGame();}}
              className={`flex-1 py-2 rounded-lg font-bold transition-colors ${
                gameMode === 'player' ? 'bg-neon-cyan text-dark-blue' : 'bg-medium-blue text-light-cyan hover:bg-neon-blue'
              }`}
            >
              لاعبين
            </Button>
          </div>

          {/* معلومات اللعبة */}
          <div className="text-lg">
            {winner ? (
              <div className="text-success-green font-bold">
                🎉 الفائز: {winner}
              </div>
            ) : isDraw ? (
              <div className="text-neon-cyan font-bold">
                🤝 تعادل!
              </div>
            ) : (
              <div>
                دور: {currentPlayer === 'X' ? playerName : gameMode === 'ai' ? 'الذكاء الاصطناعي' : 'اللاعب 2'}
              </div>
            )}
          </div>

          {/* لوحة اللعب */}
          <div className="grid grid-cols-3 gap-2 mx-auto w-fit">
            {Array.from({ length: 9 }, (_, index) => renderCell(index))}
          </div>

          {/* أزرار التحكم */}
          <div className="flex gap-2">
            <Button
              onClick={resetGame}
              className="flex-1 bg-success-green text-dark-blue py-2 rounded-lg font-bold hover:bg-opacity-80"
            >
              <i className="fas fa-redo mr-2"></i>لعبة جديدة
            </Button>
            <Button
              onClick={onClose}
              className="flex-1 bg-error-red text-white py-2 rounded-lg font-bold hover:bg-opacity-80"
            >
              <i className="fas fa-times mr-2"></i>إغلاق
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}