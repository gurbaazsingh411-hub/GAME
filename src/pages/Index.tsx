import { GameCanvas } from '@/components/game/GameCanvas';
import { GameHUD } from '@/components/ui/game/GameHUD';
import { StartScreen } from '@/components/ui/game/StartScreen';
import { useGameStore } from '@/stores/gameStore';

const Index = () => {
  const { isPlaying } = useGameStore();

  return (
    <div className="fixed inset-0 bg-background overflow-hidden">
      {/* 3D Game Canvas - Always rendered */}
      <GameCanvas />
      
      {/* Game UI Overlay */}
      {isPlaying && <GameHUD />}
      
      {/* Start Screen - Shows when not playing */}
      <StartScreen />
    </div>
  );
};

export default Index;
