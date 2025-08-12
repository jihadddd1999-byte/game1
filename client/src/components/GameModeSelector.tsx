import { useState } from 'react';
import { GameMode } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface GameModeSelectorProps {
  currentMode: GameMode;
  onModeChange: (mode: GameMode) => void;
}

export default function GameModeSelector({ currentMode, onModeChange }: GameModeSelectorProps) {
  const [showModeSelector, setShowModeSelector] = useState(false);
  
  const modes = [
    { key: 'normal' as GameMode, label: 'عادي', description: 'اكتب الكلمة كما هي', icon: '📝', color: 'from-blue-500 to-cyan-500' },
    { key: 'reverse' as GameMode, label: 'معكوس', description: 'اكتب الكلمة معكوسة', icon: '🔄', color: 'from-purple-500 to-pink-500' },
    { key: 'incomplete' as GameMode, label: 'ناقص', description: 'أكمل الأحرف المفقودة', icon: '🧩', color: 'from-green-500 to-teal-500' }
  ];

  const currentModeInfo = modes.find(m => m.key === currentMode);

  const handleModeChange = (mode: GameMode) => {
    onModeChange(mode);
    setShowModeSelector(false);
  };

  return (
    <>
      {/* نمط اللعبة الحالي مع زر التغيير */}
      <div className="bg-gradient-to-r from-dark-blue to-medium-blue p-4 rounded-2xl mb-4 shadow-neon">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <span className="text-2xl">{currentModeInfo?.icon}</span>
            <div>
              <h3 className="text-lg font-bold text-neon-cyan">نمط {currentModeInfo?.label}</h3>
              <p className="text-sm text-light-cyan opacity-75">{currentModeInfo?.description}</p>
            </div>
          </div>
          <Button
            onClick={() => setShowModeSelector(true)}
            className="bg-gradient-to-r from-neon-blue to-neon-cyan text-dark-blue px-6 py-2 rounded-full font-bold hover:scale-105 transition-all shadow-neon"
          >
            تغيير النمط
          </Button>
        </div>
      </div>

      {/* مودال اختيار النمط */}
      <Dialog open={showModeSelector} onOpenChange={setShowModeSelector}>
        <DialogContent className="bg-gradient-to-br from-dark-blue to-medium-blue text-light-cyan max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-neon-cyan text-center">
              <i className="fas fa-gamepad mr-2"></i>اختر نمط اللعب
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {modes.map((mode) => (
              <Button
                key={mode.key}
                onClick={() => handleModeChange(mode.key)}
                className={`w-full p-6 rounded-2xl font-bold text-lg transition-all hover:scale-105 ${
                  currentMode === mode.key 
                    ? `bg-gradient-to-r ${mode.color} text-white ring-4 ring-neon-cyan`
                    : `bg-gradient-to-r ${mode.color} text-white opacity-75 hover:opacity-100`
                }`}
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  <span className="text-3xl">{mode.icon}</span>
                  <div className="text-right">
                    <div className="text-xl font-black">{mode.label}</div>
                    <div className="text-sm opacity-90">{mode.description}</div>
                  </div>
                  {currentMode === mode.key && (
                    <i className="fas fa-check-circle text-2xl ml-auto"></i>
                  )}
                </div>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
