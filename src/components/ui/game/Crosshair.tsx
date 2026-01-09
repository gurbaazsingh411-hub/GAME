import { useGameStore } from '@/stores/gameStore';
import { useMemo } from 'react';

export function Crosshair() {
  const { obsession, isPlaying, isPaused } = useGameStore();
  
  // At high obsession, crosshair drifts slightly
  const drift = useMemo(() => {
    if (obsession < 75) return { x: 0, y: 0 };
    
    const intensity = (obsession - 75) / 25;
    return {
      x: (Math.random() - 0.5) * 4 * intensity,
      y: (Math.random() - 0.5) * 4 * intensity,
    };
  }, [obsession]);
  
  if (!isPlaying || isPaused) return null;
  
  return (
    <div 
      className="crosshair"
      style={{
        transform: `translate(calc(-50% + ${drift.x}px), calc(-50% + ${drift.y}px))`,
      }}
    >
      {/* Horizontal line */}
      <div 
        className="absolute bg-foreground/50"
        style={{
          width: '14px',
          height: '2px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
      
      {/* Vertical line */}
      <div 
        className="absolute bg-foreground/50"
        style={{
          width: '2px',
          height: '14px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
      
      {/* Center dot */}
      <div 
        className="absolute w-1 h-1 rounded-full bg-foreground/70"
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
    </div>
  );
}
