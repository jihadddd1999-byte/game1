import { GameMode } from '@/types/game';

interface WordDisplayProps {
  word: string;
  mode: GameMode;
  lastAnswerInfo?: {
    playerName: string;
    timeUsed: number;
    isCorrect: boolean;
  } | null;
}

export default function WordDisplay({ word, mode, lastAnswerInfo }: WordDisplayProps) {
  const transformWord = (word: string, mode: GameMode): string => {
    switch (mode) {
      case 'reverse':
        return word.split('').reverse().join('');
      case 'incomplete':
        // Replace random characters with underscores
        const chars = word.split('');
        const numToHide = Math.max(1, Math.floor(chars.length * 0.4));
        const indices = new Set<number>();
        
        while (indices.size < numToHide) {
          indices.add(Math.floor(Math.random() * chars.length));
        }
        
        return chars.map((char, index) => indices.has(index) ? '_' : char).join('');
      default:
        return word;
    }
  };

  const displayWord = transformWord(word, mode);

  return (
    <div className="word-display p-6 rounded-full text-center shadow-neon-strong">
      <div className="text-3xl font-black text-light-cyan tracking-wider mb-2">
        {displayWord}
      </div>
      
      {lastAnswerInfo && (
        <div className={`text-center mt-4 ${lastAnswerInfo.isCorrect ? 'text-success-green' : 'text-error-red'} font-bold text-lg animate-bounce`}>
          <i className={`fas ${lastAnswerInfo.isCorrect ? 'fa-check-circle' : 'fa-times-circle'} mr-2`}></i>
          <span className="font-bold">{lastAnswerInfo.playerName}</span>
          <span className="mx-2">•</span>
          <span>{lastAnswerInfo.timeUsed.toFixed(2)} ثانية</span>
          {lastAnswerInfo.isCorrect && <span className="mr-2">✓</span>}
        </div>
      )}
    </div>
  );
}
