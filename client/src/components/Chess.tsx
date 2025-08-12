import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';

type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
type PieceColor = 'white' | 'black';
type Piece = {
  type: PieceType;
  color: PieceColor;
} | null;

type Position = { row: number; col: number };
type Board = Piece[][];

const Chess = () => {
  const initialBoard = (): Board => {
    const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // الجيش الأسود
    board[0] = [
      { type: 'rook', color: 'black' },
      { type: 'knight', color: 'black' },
      { type: 'bishop', color: 'black' },
      { type: 'queen', color: 'black' },
      { type: 'king', color: 'black' },
      { type: 'bishop', color: 'black' },
      { type: 'knight', color: 'black' },
      { type: 'rook', color: 'black' }
    ];
    board[1] = Array(8).fill({ type: 'pawn', color: 'black' });
    
    // الجيش الأبيض
    board[6] = Array(8).fill({ type: 'pawn', color: 'white' });
    board[7] = [
      { type: 'rook', color: 'white' },
      { type: 'knight', color: 'white' },
      { type: 'bishop', color: 'white' },
      { type: 'queen', color: 'white' },
      { type: 'king', color: 'white' },
      { type: 'bishop', color: 'white' },
      { type: 'knight', color: 'white' },
      { type: 'rook', color: 'white' }
    ];
    
    return board;
  };

  const [board, setBoard] = useState<Board>(initialBoard);
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<PieceColor>('white');
  const [possibleMoves, setPossibleMoves] = useState<Position[]>([]);

  const getPieceSymbol = (piece: Piece): string => {
    if (!piece) return '';
    
    const symbols = {
      white: {
        king: '♔', queen: '♕', rook: '♖', 
        bishop: '♗', knight: '♘', pawn: '♙'
      },
      black: {
        king: '♚', queen: '♛', rook: '♜', 
        bishop: '♝', knight: '♞', pawn: '♟'
      }
    };
    
    return symbols[piece.color][piece.type];
  };

  const isValidMove = useCallback((from: Position, to: Position, piece: Piece): boolean => {
    if (!piece) return false;
    
    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);
    
    switch (piece.type) {
      case 'pawn':
        const direction = piece.color === 'white' ? -1 : 1;
        const startRow = piece.color === 'white' ? 6 : 1;
        
        // حركة عادية
        if (from.col === to.col && !board[to.row][to.col]) {
          if (to.row === from.row + direction) return true;
          if (from.row === startRow && to.row === from.row + 2 * direction) return true;
        }
        
        // أكل قطعة
        if (Math.abs(from.col - to.col) === 1 && to.row === from.row + direction) {
          const targetPiece = board[to.row][to.col];
          if (targetPiece && targetPiece.color !== piece.color) return true;
        }
        return false;
        
      case 'rook':
        return (rowDiff === 0 || colDiff === 0);
        
      case 'bishop':
        return rowDiff === colDiff;
        
      case 'queen':
        return (rowDiff === 0 || colDiff === 0 || rowDiff === colDiff);
        
      case 'king':
        return rowDiff <= 1 && colDiff <= 1;
        
      case 'knight':
        return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
        
      default:
        return false;
    }
  }, [board]);

  const calculatePossibleMoves = (pos: Position): Position[] => {
    const piece = board[pos.row][pos.col];
    if (!piece || piece.color !== currentPlayer) return [];
    
    const moves: Position[] = [];
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const to = { row, col };
        if (isValidMove(pos, to, piece)) {
          const targetPiece = board[row][col];
          if (!targetPiece || targetPiece.color !== piece.color) {
            moves.push(to);
          }
        }
      }
    }
    
    return moves;
  };

  const handleSquareClick = (row: number, col: number) => {
    const clickedPos = { row, col };
    const clickedPiece = board[row][col];
    
    if (selectedSquare) {
      // إذا نقرنا على نفس المربع، إلغاء التحديد
      if (selectedSquare.row === row && selectedSquare.col === col) {
        setSelectedSquare(null);
        setPossibleMoves([]);
        return;
      }
      
      // إذا نقرنا على حركة ممكنة، حرك القطعة
      if (possibleMoves.some(move => move.row === row && move.col === col)) {
        const newBoard = board.map(row => [...row]);
        const selectedPiece = newBoard[selectedSquare.row][selectedSquare.col];
        
        newBoard[selectedSquare.row][selectedSquare.col] = null;
        newBoard[row][col] = selectedPiece;
        
        setBoard(newBoard);
        setCurrentPlayer(currentPlayer === 'white' ? 'black' : 'white');
        setSelectedSquare(null);
        setPossibleMoves([]);
        return;
      }
    }
    
    // تحديد قطعة جديدة
    if (clickedPiece && clickedPiece.color === currentPlayer) {
      setSelectedSquare(clickedPos);
      setPossibleMoves(calculatePossibleMoves(clickedPos));
    } else {
      setSelectedSquare(null);
      setPossibleMoves([]);
    }
  };

  const resetGame = () => {
    setBoard(initialBoard());
    setSelectedSquare(null);
    setPossibleMoves([]);
    setCurrentPlayer('white');
  };

  const isSquareSelected = (row: number, col: number) => {
    return selectedSquare?.row === row && selectedSquare.col === col;
  };

  const isSquarePossibleMove = (row: number, col: number) => {
    return possibleMoves.some(move => move.row === row && move.col === col);
  };

  const getSquareColor = (row: number, col: number) => {
    const isLight = (row + col) % 2 === 0;
    let baseColor = isLight ? 'bg-amber-100' : 'bg-amber-800';
    
    if (isSquareSelected(row, col)) {
      baseColor += ' ring-4 ring-neon-cyan bg-neon-blue';
    } else if (isSquarePossibleMove(row, col)) {
      baseColor += ' bg-success-green bg-opacity-50';
    }
    
    return baseColor;
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-neon-cyan mb-2">الشطرنج</h2>
        <p className="text-light-cyan">
          دور اللاعب: 
          <span className={`font-bold ml-2 ${currentPlayer === 'white' ? 'text-white' : 'text-gray-400'}`}>
            {currentPlayer === 'white' ? 'الأبيض' : 'الأسود'}
          </span>
        </p>
        <div className="text-sm text-light-cyan opacity-75 mt-2">
          اختر قطعة ثم اختر المربع المطلوب للحركة
        </div>
      </div>

      <div className="grid grid-cols-8 gap-0 p-2 bg-amber-900 rounded-2xl shadow-neon">
        {board.map((row, rowIndex) =>
          row.map((piece, colIndex) => (
            <Button
              key={`${rowIndex}-${colIndex}`}
              onClick={() => handleSquareClick(rowIndex, colIndex)}
              className={`
                w-12 h-12 text-2xl p-0 border-none rounded-none
                ${getSquareColor(rowIndex, colIndex)}
                hover:brightness-110 transition-all
              `}
            >
              {getPieceSymbol(piece)}
            </Button>
          ))
        )}
      </div>

      <div className="text-center space-y-2">
        <div className="text-sm text-light-cyan opacity-75">
          <div>🟢 = حركات ممكنة</div>
          <div>🔵 = القطعة المحددة</div>
        </div>
        
        <Button 
          onClick={resetGame}
          className="btn-main px-8 py-3 text-lg"
        >
          <i className="fas fa-refresh mr-2"></i>لعبة جديدة
        </Button>
      </div>
    </div>
  );
};

export default Chess;