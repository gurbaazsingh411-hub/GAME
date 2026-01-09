import { useEffect, useState } from 'react';
import { useGameStore } from '@/stores/gameStore';

export function DamageOverlay() {
  const { lastDamageTime } = useGameStore();
  const [showDamage, setShowDamage] = useState(false);
  
  useEffect(() => {
    if (lastDamageTime > 0) {
      setShowDamage(true);
      const timer = setTimeout(() => setShowDamage(false), 400);
      return () => clearTimeout(timer);
    }
  }, [lastDamageTime]);
  
  if (!showDamage) return null;
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Red vignette damage effect */}
      <div 
        className="absolute inset-0 animate-damage-flash"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(220, 38, 38, 0.6) 100%)',
        }}
      />
      {/* Blood splatter corners */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-red-600/50 to-transparent" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-600/50 to-transparent" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-red-600/50 to-transparent" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-red-600/50 to-transparent" />
    </div>
  );
}
