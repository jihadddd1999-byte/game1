import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Team } from '@/types/game';

interface TeamsProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onCreateTeam: (teamName: string) => void;
  onJoinTeam: (teamId: string) => void;
}

export default function Teams({ isOpen, onClose, teams, onCreateTeam, onJoinTeam }: TeamsProps) {
  const [newTeamName, setNewTeamName] = useState('');

  const handleCreateTeam = () => {
    if (newTeamName.trim()) {
      onCreateTeam(newTeamName.trim());
      setNewTeamName('');
    }
  };

  const handleJoinTeam = (teamId: string) => {
    onJoinTeam(teamId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-md max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-neon-cyan">
            <i className="fas fa-users mr-2"></i>إدارة الفرق
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Create Team Section */}
          <div className="team-card p-4">
            <h3 className="text-lg font-bold text-neon-cyan mb-3">إنشاء فريق جديد</h3>
            <Input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="اسم الفريق"
              className="w-full px-3 py-2 rounded-lg bg-dark-blue text-light-cyan border-none outline-none mb-3"
              maxLength={30}
            />
            <Button 
              onClick={handleCreateTeam}
              className="w-full bg-success-green text-dark-blue py-2 rounded-lg font-bold"
            >
              <i className="fas fa-plus mr-2"></i>إنشاء فريق
            </Button>
          </div>
          
          {/* Existing Teams */}
          {teams.length === 0 ? (
            <div className="text-center text-light-cyan opacity-75 py-8">
              لا توجد فرق حالياً
            </div>
          ) : (
            teams.map((team) => (
              <div key={team.id} className="team-card p-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-light-cyan">{team.name}</h4>
                  <span className="text-neon-cyan text-sm">
                    {team.memberIds.length} أعضاء
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-light-cyan text-sm">
                    النقاط: {team.score} | الانتصارات: {team.wins}
                  </span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button 
                    onClick={() => handleJoinTeam(team.id)}
                    className="flex-1 bg-neon-blue text-dark-blue py-2 rounded-lg font-bold text-sm"
                  >
                    انضم
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {teams.length > 0 && (
          <Button className="w-full mt-6 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-full font-bold">
            <i className="fas fa-battle-net mr-2"></i>بدء تحدي بين الفرق
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
