import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import { useMemo, useState, useEffect } from 'react';

export function ObjectiveDisplay() {
  const { isPlaying, isPaused, obsession, playTime } = useGameStore();
  const { activeQuests, currentAct, companion } = useStoryStore();
  const [visible, setVisible] = useState(true);
  const [flickering, setFlickering] = useState(false);
  
  // Get current quest objectives
  const currentObjective = useMemo(() => {
    const actQuests = activeQuests.filter(q => q.act === currentAct);
    if (actQuests.length === 0) return null;
    
    const quest = actQuests[0];
    const incompleteObj = quest.objectives.find(o => !o.completed);
    
    return {
      questTitle: quest.title,
      objective: incompleteObj?.text || 'Continue...',
    };
  }, [activeQuests, currentAct]);
  
  // Companion dialogue hints
  const companionHint = useMemo(() => {
    if (!companion.isAlive) return null;
    
    switch (currentAct) {
      case 'act1_arrival':
        if (playTime < 30) return '"We don\'t have long."';
        if (playTime < 60) return '"Check those buildings."';
        return null;
      case 'act2_infection':
        if (companion.health < 50) return '"I need... medicine..."';
        return '"The pharmacy... somewhere..."';
      case 'act4_false_hope':
        if (companion.health > 60) return '"I feel... better."';
        return null;
      case 'act5_truth':
        return '"What does the letter say?"';
      default:
        return null;
    }
  }, [currentAct, playTime, companion.health, companion.isAlive]);
  
  // Flickering effect at high obsession
  useEffect(() => {
    if (obsession > 60) {
      const interval = setInterval(() => {
        if (Math.random() > 0.9) {
          setFlickering(true);
          setTimeout(() => setFlickering(false), 100);
        }
      }, 500);
      
      return () => clearInterval(interval);
    }
  }, [obsession]);
  
  if (!isPlaying || isPaused || !visible || currentAct === 'act6_collapse') return null;
  
  return (
    <div 
      className={`fixed top-6 left-6 bg-background/50 backdrop-blur-md rounded-xl px-4 py-3 max-w-xs transition-all duration-500 ${
        flickering ? 'opacity-30' : 'opacity-100'
      }`}
    >
      {currentObjective && (
        <>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1 font-medium">
            {currentObjective.questTitle}
          </p>
          <p className={`text-sm text-foreground/90 ${obsession > 70 ? 'text-flicker' : ''}`}>
            {currentObjective.objective}
          </p>
        </>
      )}
      
      {companionHint && (
        <p className="text-xs text-primary/60 italic mt-2 pt-2 border-t border-foreground/5">
          {companionHint}
        </p>
      )}
    </div>
  );
}
