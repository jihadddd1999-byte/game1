import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Player = 'X' | 'O' | null;
type Board = Player[];

const TicTacToe = () => {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<'X' | 'O'>('X');
  const [winner, setWinner] = useState<Player>(null);
  const [gameOver, setGameOver] = useState(false);

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // صفوف
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // أعمدة
    [0, 4, 8], [2, 4, 6] // أقطار
  ];

  const checkWinner = (board: Board): Player => {
    for (const [a, b, c] of winningCombinations) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  };

  const isBoardFull = (board: Board): boolean => {
    return board.every(cell => cell !== null);
  };

  const handleClick = (index: number) => {
    if (board[index] || winner || gameOver) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
      setGameOver(true);
    } else if (isBoardFull(newBoard)) {
      setGameOver(true);
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
    setGameOver(false);
  };

  const getCellColor = (cell: Player) => {
    if (cell === 'X') return 'text-neon-blue';
    if (cell === 'O') return 'text-error-red';
    return '';
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-neon-cyan mb-2">لعبة X-O</h2>
        {!gameOver && !winner && (
          <p className="text-light-cyan">دور اللاعب: 
            <span className={`font-bold ml-2 ${getCellColor(currentPlayer)}`}>
              {currentPlayer}
            </span>
          </p>
        )}
        {winner && (
          <p className="text-success-green font-bold text-xl">
            🎉 فاز اللاعب {winner}!
          </p>
        )}
        {gameOver && !winner && (
          <p className="text-neon-cyan font-bold text-xl">🤝 تعادل!</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 p-4 bg-dark-blue rounded-2xl shadow-neon">
        {board.map((cell, index) => (
          <Button
            key={index}
            onClick={() => handleClick(index)}
            className={`
              w-20 h-20 text-4xl font-black rounded-lg
              bg-gradient-to-br from-medium-blue to-dark-blue
              hover:from-neon-blue hover:to-neon-cyan
              border-2 border-neon-cyan border-opacity-30
              transition-all hover:scale-105
              ${getCellColor(cell)}
            `}
          >
            {cell}
          </Button>
        ))}
      </div>

      <Button 
        onClick={resetGame}
        className="btn-main px-8 py-3 text-lg"
      >
        <i className="fas fa-refresh mr-2"></i>لعبة جديدة
      </Button>
    </div>
  );
};

export default TicTacToe;