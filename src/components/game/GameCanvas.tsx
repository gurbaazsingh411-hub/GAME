import { Canvas } from '@react-three/fiber';
import { Suspense, useCallback, useState } from 'react';
import { CityEnvironment } from './CityEnvironment';
import { FirstPersonController } from './FirstPersonController';
import { DeathScreen } from './DeathScreen';
import { useGameStore } from '@/stores/gameStore';
function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#374151" />
    </mesh>
  );
}

export function GameCanvas() {
  const { isPlaying, obsession } = useGameStore();
  const [boundaryMessage, setBoundaryMessage] = useState<string | null>(null);
  
  const handleBoundaryHit = useCallback(() => {
    const messages = [
      "The road curves ahead...",
      "This way leads back.",
      "You've been here before.",
      "The city stretches on.",
      "There's no edge to find.",
    ];
    
    setBoundaryMessage(messages[Math.floor(Math.random() * messages.length)]);
    
    setTimeout(() => {
      setBoundaryMessage(null);
    }, 3000);
  }, []);
  
  // Calculate saturation filter
  const saturationClass = obsession > 75 
    ? 'desaturate-high' 
    : obsession > 50 
      ? 'desaturate-medium' 
      : obsession > 25 
        ? 'desaturate-low' 
        : '';
  
  return (
    <div className={`w-full h-full ${saturationClass}`}>
      <Canvas
        shadows
        camera={{ 
          fov: 75, 
          near: 0.1, 
          far: 500,
          position: [0, 1.7, 0]
        }}
        style={{ 
          background: 'linear-gradient(180deg, #1a2332 0%, #0f1419 100%)'
        }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <CityEnvironment />
          {isPlaying && (
            <FirstPersonController 
              onBoundaryHit={handleBoundaryHit} 
            />
          )}
        </Suspense>
      </Canvas>
      
      {/* Boundary message overlay */}
      {boundaryMessage && (
        <div className="fixed inset-x-0 bottom-32 flex justify-center pointer-events-none animate-fade-in">
          <div className="game-panel px-6 py-3">
            <p className="text-foreground/80 text-sm italic">{boundaryMessage}</p>
          </div>
        </div>
      )}
      
      {/* Vignette overlay */}
      <div 
        className="fixed inset-0 pointer-events-none vignette"
        style={{ opacity: 0.3 + obsession * 0.004 }}
      />
      
      {/* Film grain */}
      <div className="fixed inset-0 pointer-events-none film-grain" />
      
      {/* Death screen overlay */}
      <DeathScreen />
    </div>
  );
}
