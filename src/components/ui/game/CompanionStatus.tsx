import { useStoryStore } from '@/stores/storyStore';
import { Heart, AlertTriangle } from 'lucide-react';

export function CompanionStatus() {
  const { companion, currentAct } = useStoryStore();
  
  // Don't show in collapse act or if companion is dead
  if (currentAct === 'act6_collapse' || !companion.isAlive) return null;
  
  const healthPercent = companion.health;
  const infectionPercent = companion.infectionProgress;
  
  const getHealthColor = () => {
    if (healthPercent > 60) return 'from-emerald-500 to-emerald-400';
    if (healthPercent > 30) return 'from-amber-500 to-amber-400';
    return 'from-red-600 to-red-500';
  };
  
  const getMoodText = () => {
    switch (companion.mood) {
      case 'hopeful': return 'Stable';
      case 'worried': return 'Concerned';
      case 'desperate': return 'Critical';
      case 'hostile': return '???';
      default: return 'Unknown';
    }
  };
  
  return (
    <div className="fixed top-6 right-6 bg-background/50 backdrop-blur-md rounded-xl px-4 py-3 min-w-[130px]">
      <div className="flex items-center gap-2 mb-2">
        <Heart size={12} className={companion.infected ? 'text-destructive' : 'text-primary'} />
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
          Companion
        </span>
      </div>
      
      {/* Health bar */}
      <div className="mb-2">
        <div className="flex justify-between text-[10px] mb-1">
          <span className="text-muted-foreground/70">Health</span>
          <span className="text-foreground/80">{Math.round(healthPercent)}%</span>
        </div>
        <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 bg-gradient-to-r ${getHealthColor()} rounded-full`}
            style={{ width: `${healthPercent}%` }}
          />
        </div>
      </div>
      
      {/* Infection indicator (only if infected) */}
      {companion.infectionProgress > 0 && (
        <div className="mb-2">
          <div className="flex justify-between text-[10px] mb-1">
            <span className="text-destructive/80 flex items-center gap-1">
              <AlertTriangle size={9} />
              Infection
            </span>
            <span className="text-destructive/80">{Math.round(infectionPercent)}%</span>
          </div>
          <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-300 rounded-full"
              style={{ width: `${infectionPercent}%` }}
            />
          </div>
        </div>
      )}
      
      {/* Mood */}
      <p className={`text-[10px] ${companion.mood === 'hopeful' ? 'text-emerald-400/80' : companion.mood === 'desperate' ? 'text-destructive/80' : 'text-muted-foreground/60'}`}>
        {getMoodText()}
      </p>
    </div>
  );
}
