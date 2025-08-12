import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import TicTacToe from './TicTacToe';
import Chess from './Chess';

interface MoreGamesProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MoreGames({ isOpen, onClose }: MoreGamesProps) {
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const handleGameSelect = (game: string) => {
    setSelectedGame(game);
  };

  const handleBackToMenu = () => {
    setSelectedGame(null);
  };

  const renderGameContent = () => {
    switch (selectedGame) {
      case 'tic-tac-toe':
        return (
          <div className="space-y-4">
            <Button 
              onClick={handleBackToMenu}
              className="mb-4 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
            >
              <i className="fas fa-arrow-right mr-2"></i>العودة للقائمة
            </Button>
            <TicTacToe />
          </div>
        );
      case 'chess':
        return (
          <div className="space-y-4">
            <Button 
              onClick={handleBackToMenu}
              className="mb-4 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
            >
              <i className="fas fa-arrow-right mr-2"></i>العودة للقائمة
            </Button>
            <Chess />
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            <Button 
              onClick={() => handleGameSelect('tic-tac-toe')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform"
            >
              <i className="fas fa-th-large mr-3"></i>لعبة X-O
            </Button>
            
            <Button 
              onClick={() => handleGameSelect('chess')}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-dark-blue py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform"
            >
              <i className="fas fa-chess mr-3"></i>الشطرنج
            </Button>
            
            <Button 
              onClick={() => handleGameSelect('coming-soon')}
              className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform opacity-50 cursor-not-allowed"
              disabled
            >
              <i className="fas fa-puzzle-piece mr-3"></i>ألعاب أخرى قريباً
            </Button>
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-neon-cyan">
            <i className="fas fa-gamepad mr-2"></i>
            {selectedGame === 'tic-tac-toe' ? 'لعبة X-O' : 
             selectedGame === 'chess' ? 'الشطرنج' : 'ألعاب إضافية'}
          </DialogTitle>
        </DialogHeader>
        
        {renderGameContent()}
      </DialogContent>
    </Dialog>
  );
}
