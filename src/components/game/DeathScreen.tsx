import { useGameStore } from '@/stores/gameStore';

export function DeathScreen() {
  const { isDead, deathCause, restartGame } = useGameStore();
  
  if (!isDead) return null;
  
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90">
      <div className="text-center space-y-8 animate-fade-in">
        <h1 className="text-6xl font-bold text-red-500 tracking-wider">
          YOU DIED
        </h1>
        
        <p className="text-xl text-gray-400">
          {deathCause}
        </p>
        
        <button
          onClick={() => {
            restartGame();
            // Re-lock pointer
            document.body.requestPointerLock?.();
          }}
          className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white text-xl font-semibold rounded-lg transition-all transform hover:scale-105"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}