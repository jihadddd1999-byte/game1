import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Team } from '@/types/game';

interface TeamsProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onCreateTeam: (teamName: string, teamColor: string) => void;
  onJoinTeam: (teamId: string) => void;
}

export default function Teams({ isOpen, onClose, teams, onCreateTeam, onJoinTeam }: TeamsProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamColor, setNewTeamColor] = useState('#00e5ff');

  const handleCreateTeam = () => {
    if (newTeamName.trim()) {
      onCreateTeam(newTeamName.trim(), newTeamColor);
      setNewTeamName('');
      setNewTeamColor('#00e5ff');
      setShowCreateForm(false);
    }
  };

  const renderCreateForm = () => (
    <div className="space-y-4 border border-neon-cyan border-opacity-30 p-4 rounded-2xl bg-dark-blue bg-opacity-50">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-neon-cyan">إنشاء فريق جديد</h3>
        <button 
          onClick={() => setShowCreateForm(false)}
          className="text-gray-400 hover:text-white p-1 text-lg"
        >
          <i className="fas fa-times"></i>
        </button>
      </div>
      
      <div>
        <Label className="block text-light-cyan font-bold mb-2">اسم الفريق:</Label>
        <Input
          type="text"
          value={newTeamName}
          onChange={(e) => setNewTeamName(e.target.value)}
          placeholder="اكتب اسم الفريق"
          maxLength={20}
          className="w-full px-4 py-3 rounded-lg bg-medium-blue text-light-cyan border-none focus:ring-2 focus:ring-neon-cyan"
        />
      </div>
      
      <div>
        <Label className="block text-light-cyan font-bold mb-2">لون الفريق:</Label>
        <div className="flex items-center space-x-3 space-x-reverse">
          <input
            type="color"
            value={newTeamColor}
            onChange={(e) => setNewTeamColor(e.target.value)}
            className="w-16 h-12 rounded-lg border-2 border-neon-cyan cursor-pointer"
          />
          <div className="flex-1">
            <div 
              className="h-8 rounded-lg border-2 border-gray-400"
              style={{ backgroundColor: newTeamColor }}
            ></div>
          </div>
        </div>
      </div>
      
      <div className="flex gap-3">
        <Button 
          onClick={() => setShowCreateForm(false)}
          className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-bold hover:bg-gray-500"
        >
          إلغاء
        </Button>
        <Button 
          onClick={handleCreateTeam}
          className="flex-1 btn-main py-3"
          disabled={!newTeamName.trim()}
        >
          إنشاء الفريق
        </Button>
      </div>
    </div>
  );

  const renderTeamsList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-neon-cyan">الفرق المتاحة</h3>
        <span className="text-sm text-light-cyan opacity-75">{teams?.length || 0} فريق</span>
      </div>
      
      {!teams || teams.length === 0 ? (
        <div className="text-center py-8">
          <i className="fas fa-users text-4xl text-gray-500 mb-4"></i>
          <p className="text-light-cyan opacity-75">لا توجد فرق حالياً</p>
          <p className="text-sm text-light-cyan opacity-50 mt-2">كن أول من ينشئ فريقاً!</p>
        </div>
      ) : (
        <div className="max-h-64 overflow-y-auto space-y-3">
          {teams && teams.length > 0 && teams.map((team) => (
            <div key={team.id} className="team-card p-4 rounded-2xl bg-gradient-to-r from-dark-blue to-medium-blue border border-opacity-30" style={{ borderColor: (team as any).color || '#00e5ff' }}>
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3 space-x-reverse">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-white"
                    style={{ backgroundColor: (team as any).color || '#00e5ff' }}
                  ></div>
                  <div>
                    <span className="font-bold text-lg text-neon-cyan">
                      {team.name}
                    </span>
                    <div className="text-sm text-light-cyan opacity-75 flex items-center space-x-4 space-x-reverse">
                      <span><i className="fas fa-users mr-1"></i>{team.members?.length || team.memberIds?.length || 0} أعضاء</span>
                      <span><i className="fas fa-star mr-1"></i>{team.totalPoints || team.score || 0} نقطة</span>
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={() => onJoinTeam(team.id)}
                  className="bg-gradient-to-r from-success-green to-green-600 text-white px-6 py-2 rounded-full font-bold hover:scale-105 transition-all shadow-lg"
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>انضم
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-lg max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-neon-cyan">
            <i className="fas fa-users mr-2"></i>إدارة الفرق
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 overflow-y-auto">
          {!showCreateForm && (
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="w-full btn-main py-4 text-lg font-bold"
            >
              <i className="fas fa-plus mr-3"></i>إنشاء فريق جديد
            </Button>
          )}
          
          {showCreateForm ? renderCreateForm() : renderTeamsList()}
        </div>
        
        <div className="text-center text-light-cyan opacity-75 text-sm mt-4 pt-4 border-t border-gray-600">
          <i className="fas fa-trophy mr-2"></i>الفريق الذي يصل إلى 200 نقطة يفوز!
        </div>
      </DialogContent>
    </Dialog>
  );
}