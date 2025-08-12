import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Statistics as StatsType, Player } from '@/types/game';

interface StatisticsProps {
  isOpen: boolean;
  onClose: () => void;
  statistics: StatsType;
  onResetStats: () => void;
  players?: Player[];
}

export default function Statistics({ isOpen, onClose, statistics, onResetStats, players = [] }: StatisticsProps) {
  const [viewMode, setViewMode] = useState<'my-stats' | 'all-players'>('my-stats');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPlayers = players.filter(player => 
    player.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => b.totalPoints - a.totalPoints);

  const renderMyStats = () => (
    <div className="space-y-4">
      <div className="stats-card p-4">
        <div className="flex justify-between items-center">
          <span className="text-light-cyan">
            <i className="fas fa-trophy mr-2"></i>مرات الفوز:
          </span>
          <span className="text-neon-cyan font-bold">{statistics.wins}</span>
        </div>
      </div>
      
      <div className="stats-card p-4">
        <div className="flex justify-between items-center">
          <span className="text-light-cyan">
            <i className="fas fa-stopwatch mr-2"></i>أقل وقت:
          </span>
          <span className="text-success-green font-bold">
            {statistics.bestTime ? `${statistics.bestTime.toFixed(2)} ثانية` : 'لا يوجد'}
          </span>
        </div>
      </div>
      
      <div className="stats-card p-4">
        <div className="flex justify-between items-center">
          <span className="text-light-cyan">
            <i className="fas fa-star mr-2"></i>إجمالي النقاط:
          </span>
          <span className="text-neon-cyan font-bold">{statistics.totalPoints}</span>
        </div>
      </div>
      
      <div className="stats-card p-4">
        <div className="flex justify-between items-center">
          <span className="text-light-cyan">
            <i className="fas fa-gamepad mr-2"></i>الألعاب المُلعبة:
          </span>
          <span className="text-neon-cyan font-bold">{statistics.gamesPlayed}</span>
        </div>
      </div>
      
      <div className="stats-card p-4">
        <div className="flex justify-between items-center">
          <span className="text-light-cyan">
            <i className="fas fa-percentage mr-2"></i>معدل النجاح:
          </span>
          <span className="text-success-green font-bold">
            {statistics.gamesPlayed > 0 ? ((statistics.wins / statistics.gamesPlayed) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>
      
      <Button 
        onClick={onResetStats}
        className="w-full mt-6 btn-main"
      >
        <i className="fas fa-refresh mr-2"></i>إعادة تعيين الإحصائيات
      </Button>
    </div>
  );

  const renderAllPlayersStats = () => (
    <div className="space-y-4">
      <Input
        type="text"
        placeholder="ابحث عن لاعب..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-dark-blue text-light-cyan border-none"
      />
      
      <div className="max-h-64 overflow-y-auto space-y-2">
        {filteredPlayers.length === 0 ? (
          <div className="text-center text-light-cyan opacity-75 py-8">
            {searchTerm ? 'لا توجد نتائج' : 'لا توجد بيانات لاعبين'}
          </div>
        ) : (
          filteredPlayers.map((player, index) => (
            <div key={player.id} className="stats-card p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                  <span className={`font-bold ${
                    index === 0 ? 'text-yellow-400' :
                    index === 1 ? 'text-gray-300' :
                    index === 2 ? 'text-orange-400' : 'text-light-cyan'
                  }`}>
                    #{index + 1}
                  </span>
                  <span 
                    className="font-bold"
                    style={{ color: player.color }}
                  >
                    {player.name}
                  </span>
                </div>
                <div className="text-right text-sm">
                  <div className="text-neon-cyan font-bold">{player.totalPoints} نقطة</div>
                  <div className="text-light-cyan opacity-75">
                    {player.wins} انتصار | {player.gamesPlayed} لعبة
                  </div>
                  {player.bestTime && (
                    <div className="text-success-green text-xs">
                      أسرع: {player.bestTime.toFixed(2)}ث
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-md max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-neon-cyan">
            <i className="fas fa-chart-bar mr-2"></i>الإحصائيات
          </DialogTitle>
        </DialogHeader>
        
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-4">
          <Button
            onClick={() => setViewMode('my-stats')}
            className={`flex-1 py-2 rounded-lg font-bold ${
              viewMode === 'my-stats'
                ? 'bg-neon-blue text-dark-blue'
                : 'bg-gray-600 text-white hover:bg-gray-500'
            }`}
          >
            <i className="fas fa-user mr-2"></i>إحصائياتي
          </Button>
          <Button
            onClick={() => setViewMode('all-players')}
            className={`flex-1 py-2 rounded-lg font-bold ${
              viewMode === 'all-players'
                ? 'bg-neon-blue text-dark-blue'
                : 'bg-gray-600 text-white hover:bg-gray-500'
            }`}
          >
            <i className="fas fa-users mr-2"></i>كل اللاعبين
          </Button>
        </div>
        
        {/* Content */}
        <div className="overflow-y-auto">
          {viewMode === 'my-stats' ? renderMyStats() : renderAllPlayersStats()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
