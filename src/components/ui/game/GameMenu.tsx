import { useGameStore } from '@/stores/gameStore';
import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface MenuOption {
  id: string;
  label: string;
  action: () => void;
}

export function GameMenu() {
  const { menuOpen, toggleMenu, resumeGame, obsession, phase } = useGameStore();
  const [options, setOptions] = useState<MenuOption[]>([]);
  const [hoverOffset, setHoverOffset] = useState({ x: 0, y: 0 });
  const [autoClose, setAutoClose] = useState(false);
  
  // Exit label changes with obsession
  const exitLabel = useMemo(() => {
    if (obsession > 75) return "Still Here";
    if (obsession > 50) return "Stop Looking";
    if (obsession > 25) return "Leave";
    return "Exit City";
  }, [obsession]);
  
  // Build menu options
  useEffect(() => {
    const baseOptions: MenuOption[] = [
      { id: 'resume', label: 'Resume', action: resumeGame },
      { id: 'settings', label: 'Settings', action: () => {} },
      { id: 'exit', label: exitLabel, action: handleExitAttempt },
    ];
    
    // At high obsession, shuffle menu order
    if (obsession > 50 && menuOpen) {
      const shuffled = [...baseOptions].sort(() => Math.random() - 0.5);
      setOptions(shuffled);
    } else {
      setOptions(baseOptions);
    }
  }, [obsession, menuOpen, exitLabel, resumeGame]);
  
  // Handle exit attempt - at high obsession, it just resumes
  const handleExitAttempt = () => {
    if (obsession > 70) {
      // "Exit" loops back to resume
      resumeGame();
    } else {
      // Lower obsession - could implement actual exit here
      // For now, just shows a message
      resumeGame();
    }
  };
  
  // Hover offset at medium obsession
  useEffect(() => {
    if (obsession > 40 && obsession < 75) {
      setHoverOffset({
        x: (Math.random() - 0.5) * 10,
        y: (Math.random() - 0.5) * 5,
      });
    } else {
      setHoverOffset({ x: 0, y: 0 });
    }
  }, [obsession, menuOpen]);
  
  // Auto-close at very high obsession
  useEffect(() => {
    if (menuOpen && obsession > 80) {
      const timeout = setTimeout(() => {
        setAutoClose(true);
        setTimeout(() => {
          toggleMenu();
          setAutoClose(false);
        }, 500);
      }, 4000 + Math.random() * 3000);
      
      return () => clearTimeout(timeout);
    }
  }, [menuOpen, obsession, toggleMenu]);
  
  // Menu unavailable in deep acceptance
  if (phase === 'ending') {
    return null;
  }
  
  if (!menuOpen) return null;
  
  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm transition-opacity duration-300 ${
        autoClose ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div 
        className={`game-panel p-8 min-w-64 ${obsession > 70 ? 'ui-wobble' : ''}`}
      >
        <h2 className="text-xl font-semibold text-foreground mb-6 text-center">
          {obsession > 60 ? "Paused" : "Menu"}
        </h2>
        
        <div className="space-y-3">
          {options.map((option, index) => (
            <Button
              key={option.id}
              variant="ghost"
              className="w-full justify-center text-foreground/80 hover:text-foreground hover:bg-secondary/50 transition-all duration-200"
              style={{
                transform: `translate(${hoverOffset.x}px, ${hoverOffset.y}px)`,
                animationDelay: `${index * 100}ms`,
              }}
              onClick={option.action}
            >
              {option.label}
            </Button>
          ))}
        </div>
        
        {/* Subtle unsettling text at medium-high obsession */}
        {obsession > 40 && obsession < 80 && (
          <p className="text-xs text-muted-foreground/30 mt-6 text-center">
            {obsession > 60 
              ? "There's nowhere to go."
              : "Take your time."
            }
          </p>
        )}
      </div>
    </div>
  );
}
