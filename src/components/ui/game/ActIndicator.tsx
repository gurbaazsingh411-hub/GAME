import { useState, useEffect } from 'react';
import { useStoryStore } from '@/stores/storyStore';
import type { StoryAct } from '@/types/game.types';

const ACT_TITLES: Record<StoryAct, { title: string; subtitle: string }> = {
  'act1_arrival': { title: 'ACT I', subtitle: 'ARRIVAL' },
  'act2_infection': { title: 'ACT II', subtitle: 'THE INFECTION' },
  'act3_flashback': { title: 'ACT III', subtitle: 'MEMORIES' },
  'act4_false_hope': { title: 'ACT IV', subtitle: 'FALSE HOPE' },
  'act5_truth': { title: 'ACT V', subtitle: 'THE TRUTH' },
  'act6_collapse': { title: 'ACT VI', subtitle: 'COLLAPSE' },
};

export function ActIndicator() {
  const { currentAct } = useStoryStore();
  const [visible, setVisible] = useState(false);
  const [lastAct, setLastAct] = useState<StoryAct>(currentAct);
  
  useEffect(() => {
    if (currentAct !== lastAct) {
      setVisible(true);
      setLastAct(currentAct);
      
      const timeout = setTimeout(() => {
        setVisible(false);
      }, 4000);
      
      return () => clearTimeout(timeout);
    }
  }, [currentAct, lastAct]);
  
  // Show on initial load for Act 1
  useEffect(() => {
    if (currentAct === 'act1_arrival') {
      const timeout = setTimeout(() => {
        setVisible(true);
        setTimeout(() => setVisible(false), 4000);
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, []);
  
  if (!visible) return null;
  
  const actInfo = ACT_TITLES[currentAct];
  
  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
      <div className="text-center animate-fade-in">
        <h1 className="text-xl font-light text-muted-foreground tracking-[0.4em] mb-1">
          {actInfo.title}
        </h1>
        <h2 className="text-3xl font-semibold text-foreground/90 tracking-widest">
          {actInfo.subtitle}
        </h2>
      </div>
    </div>
  );
}
