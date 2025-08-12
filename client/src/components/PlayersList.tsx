import { Player } from '@/types/game';

interface PlayersListProps {
  players: Player[];
}

export default function PlayersList({ players }: PlayersListProps) {
  const getRankColor = (index: number): string => {
    switch (index) {
      case 0: return 'text-red-400 bg-red-500 bg-opacity-20';
      case 1: return 'text-green-400 bg-green-500 bg-opacity-20';
      case 2: return 'text-orange-400 bg-orange-500 bg-opacity-20';
      default: return 'text-neon-cyan bg-neon-cyan bg-opacity-10';
    }
  };

  if (players.length === 0) {
    return (
      <section className="bg-dark-blue bg-opacity-75 rounded-2xl p-5 shadow-neon-strong">
        <h2 className="text-xl font-bold text-neon-cyan mb-4 text-center">
          <i className="fas fa-trophy mr-2"></i>المتصدرون
        </h2>
        <div className="text-center text-light-cyan opacity-75">
          لا توجد لاعبين حالياً
        </div>
      </section>
    );
  }

  return (
    <section className="bg-dark-blue bg-opacity-75 rounded-2xl p-5 shadow-neon-strong max-h-64 overflow-y-auto">
      <h2 className="text-xl font-bold text-neon-cyan mb-4 text-center">
        <i className="fas fa-trophy mr-2"></i>المتصدرون
      </h2>
      <ul className="space-y-2">
        {players.map((player, index) => (
          <li
            key={player.id}
            className={`flex justify-between items-center p-3 rounded-lg ${getRankColor(index)}`}
          >
            <span className="font-bold">
              {index + 1}. 
              <span style={{ color: player.color }} className="mr-1">
                {player.name}
              </span>
            </span>
            <span className="font-bold">
              {player.score} نقطة
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
