import { useEffect, useState } from 'react';
import { useGameStore } from '@/stores/gameStore';

export function AttackOverlay() {
  const { isAttacking, lastHitTime } = useGameStore();
  const [showHit, setShowHit] = useState(false);
  
  // Show hit indicator when lastHitTime changes
  useEffect(() => {
    if (lastHitTime > 0) {
      setShowHit(true);
      const timer = setTimeout(() => setShowHit(false), 200);
      return () => clearTimeout(timer);
    }
  }, [lastHitTime]);
  
  return (
    <>
      {/* Knife swing animation */}
      {isAttacking && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="relative w-full h-full">
            {/* Knife slash effect */}
            <div 
              className="absolute bottom-1/4 right-1/4 text-8xl animate-knife-swing origin-bottom-right"
              style={{
                filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))',
              }}
            >
              🔪
            </div>
            {/* Slash trail */}
            <svg 
              className="absolute inset-0 w-full h-full animate-slash-trail"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path
                d="M70 80 Q50 50 30 20"
                stroke="rgba(255, 255, 255, 0.6)"
                strokeWidth="0.5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      )}
      
      {/* Hit indicator */}
      {showHit && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-hit-flash">
            <span className="text-6xl text-red-500 font-bold drop-shadow-lg animate-pulse">
              💥
            </span>
          </div>
          {/* Screen flash */}
          <div className="absolute inset-0 bg-red-500/20 animate-fade-out" />
        </div>
      )}
    </>
  );
}
