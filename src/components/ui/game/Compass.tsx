import { useGameStore } from '@/stores/gameStore';
import { useMemo, useState, useEffect } from 'react';

export function Compass() {
  const { obsession, uiDistortion, isPlaying, isPaused, phase } = useGameStore();
  const [spinning, setSpinning] = useState(false);
  const [displayRotation, setDisplayRotation] = useState(0);
  
  // Compass drift increases with obsession
  const drift = uiDistortion.compassDrift;
  
  // At 75%+ obsession, compass may show reversed direction
  const reversed = obsession > 75;
  
  // Random spin events at high obsession
  useEffect(() => {
    if (obsession > 50) {
      const interval = setInterval(() => {
        if (Math.random() > 0.95) {
          setSpinning(true);
          setDisplayRotation(prev => prev + 360);
          setTimeout(() => setSpinning(false), 500);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [obsession]);
  
  // Fade out in acceptance phase
  const opacity = useMemo(() => {
    if (phase === 'acceptance' || phase === 'ending') {
      return 0;
    }
    if (phase === 'recognition') {
      return 0.5;
    }
    return 1;
  }, [phase]);
  
  if (!isPlaying || isPaused || opacity === 0) return null;
  
  const baseRotation = reversed ? 180 : 0;
  const totalRotation = baseRotation + drift + displayRotation;
  
  return (
    <div 
      className="fixed top-6 left-1/2 -translate-x-1/2 bg-background/40 backdrop-blur-md p-2 rounded-xl transition-opacity duration-1000"
      style={{ opacity }}
    >
      <div 
        className={`relative w-10 h-10 ${spinning ? 'compass-spin' : ''}`}
        style={{
          transform: `rotate(${totalRotation}deg)`,
          transition: spinning ? 'none' : 'transform 0.3s ease-out',
        }}
      >
        {/* North indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-0.5">
          <span className="text-[10px] font-bold text-primary">N</span>
        </div>
        
        {/* South */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-0.5">
          <span className="text-[10px] text-muted-foreground/60">S</span>
        </div>
        
        {/* East */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-0.5">
          <span className="text-[10px] text-muted-foreground/60">E</span>
        </div>
        
        {/* West */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-0.5">
          <span className="text-[10px] text-muted-foreground/60">W</span>
        </div>
        
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
        </div>
        
        {/* Direction arrow */}
        <div 
          className="absolute left-1/2 top-2 -translate-x-1/2 w-0 h-0"
          style={{
            borderLeft: '3px solid transparent',
            borderRight: '3px solid transparent',
            borderBottom: '6px solid hsl(var(--primary))',
          }}
        />
      </div>
    </div>
  );
}
