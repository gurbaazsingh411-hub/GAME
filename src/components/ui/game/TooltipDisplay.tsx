import { useGameStore } from '@/stores/gameStore';
import { useState, useEffect } from 'react';

interface TooltipMessage {
  text: string;
  isLie: boolean;
}

const normalTooltips: string[] = [
  "Press E to interact",
  "Look around with mouse",
  "WASD to move",
  "Hold Shift to run",
  "Press M for map",
  "Press ESC for menu",
];

const lieTooltips: string[] = [
  "Exit ahead",
  "Safe route this way",
  "The way out is close",
  "Almost there",
  "Keep going",
  "You're on the right path",
];

const gaslightTooltips: string[] = [
  "You've been here before.",
  "Why are you running?",
  "They're all watching.",
  "It's peaceful if you stop.",
  "The city knows.",
  "You chose to stay.",
];

export function TooltipDisplay() {
  const { isPlaying, isPaused, obsession, playTime, phase } = useGameStore();
  const [currentTooltip, setCurrentTooltip] = useState<TooltipMessage | null>(null);
  const [visible, setVisible] = useState(false);
  
  // Show tooltips periodically
  useEffect(() => {
    if (!isPlaying || isPaused) return;
    
    // Don't show in acceptance phase
    if (phase === 'acceptance' || phase === 'ending') {
      setVisible(false);
      return;
    }
    
    const showTooltip = () => {
      let tooltips: string[];
      let isLie = false;
      
      // Early game - helpful tooltips
      if (playTime < 60) {
        tooltips = normalTooltips;
      }
      // Medium obsession - start lying
      else if (obsession > 50 && obsession < 75) {
        tooltips = Math.random() > 0.5 ? lieTooltips : normalTooltips;
        isLie = tooltips === lieTooltips;
      }
      // High obsession - gaslighting
      else if (obsession >= 75) {
        tooltips = gaslightTooltips;
        isLie = true;
      }
      // Normal play
      else {
        tooltips = normalTooltips;
      }
      
      setCurrentTooltip({
        text: tooltips[Math.floor(Math.random() * tooltips.length)],
        isLie,
      });
      setVisible(true);
      
      // Hide after a few seconds
      setTimeout(() => {
        setVisible(false);
      }, 3000 + Math.random() * 2000);
    };
    
    // Initial tooltip
    if (playTime < 10) {
      showTooltip();
    }
    
    // Periodic tooltips
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        showTooltip();
      }
    }, 15000);
    
    return () => clearInterval(interval);
  }, [isPlaying, isPaused, obsession, playTime, phase]);
  
  if (!isPlaying || isPaused || !visible || !currentTooltip) return null;
  
  return (
    <div className="fixed bottom-1/3 left-1/2 -translate-x-1/2 pointer-events-none animate-fade-in">
      <div className={`game-panel px-4 py-2 ${currentTooltip.isLie ? 'border-primary/30' : ''}`}>
        <p className={`text-sm ${currentTooltip.isLie ? 'text-primary/80' : 'text-foreground/70'}`}>
          {currentTooltip.text}
        </p>
      </div>
    </div>
  );
}
