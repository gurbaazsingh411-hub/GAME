import { useEffect } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';

export function Hotbar() {
  const { selectedSlot, setSelectedSlot, attackWithWeapon, useBandage, isPlaying, isPaused, playerHealth } = useGameStore();
  const { inventory } = useStoryStore();
  
  // Handle number keys for slot selection and mouse click for attack/use
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isPaused) return;
      
      // Number keys 1-9 for slot selection
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        setSelectedSlot(num - 1);
      }
    };
    
    const handleMouseDown = (e: MouseEvent) => {
      if (!isPlaying || isPaused) return;
      if (e.button === 0) { // Left click
        const selectedItem = inventory[selectedSlot];
        if (selectedItem?.type === 'weapon') {
          attackWithWeapon();
        } else if (selectedItem?.id === 'bandage' || selectedItem?.id === 'bandages') {
          useBandage();
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isPlaying, isPaused, setSelectedSlot, attackWithWeapon, useBandage, inventory, selectedSlot]);
  
  // Create 9 slots
  const slots = Array.from({ length: 9 }, (_, i) => i);
  
  // Health bar color based on health
  const getHealthColor = () => {
    if (playerHealth > 60) return 'from-emerald-500 to-emerald-400';
    if (playerHealth > 30) return 'from-amber-500 to-amber-400';
    return 'from-red-600 to-red-500';
  };
  
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 pointer-events-auto">
      {/* Health bar */}
      <div className="relative w-72">
        <div className="h-2.5 bg-background/60 backdrop-blur-sm rounded-full overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r ${getHealthColor()} transition-all duration-300 rounded-full`}
            style={{ width: `${playerHealth}%` }}
          />
        </div>
        <div className="absolute -right-8 top-1/2 -translate-y-1/2 text-xs text-foreground/70 font-medium">
          {Math.round(playerHealth)}%
        </div>
      </div>
      
      {/* Hotbar slots */}
      <div className="flex gap-1.5 bg-background/40 backdrop-blur-md p-1.5 rounded-xl">
        {slots.map((slotIndex) => {
          const item = inventory[slotIndex];
          const isSelected = selectedSlot === slotIndex;
          
          return (
            <div
              key={slotIndex}
              onClick={() => setSelectedSlot(slotIndex)}
              className={`
                w-12 h-12 rounded-lg flex items-center justify-center cursor-pointer
                transition-all duration-150 relative
                ${isSelected 
                  ? 'bg-primary/30 scale-105 shadow-lg shadow-primary/20' 
                  : 'bg-card/60 hover:bg-card/80'
                }
              `}
            >
              {item ? (
                <span className="text-xl">{item.icon}</span>
              ) : (
                <span className="text-[10px] text-muted-foreground/40 absolute bottom-1 right-1.5">{slotIndex + 1}</span>
              )}
              {isSelected && (
                <div className="absolute inset-0 rounded-lg ring-2 ring-primary/60" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
