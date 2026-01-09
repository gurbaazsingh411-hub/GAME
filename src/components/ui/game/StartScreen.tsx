import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { VideoIntro } from './VideoIntro';

export function StartScreen() {
  const { isPlaying, startGame } = useGameStore();
  const { resetStory, showDialogue } = useStoryStore();
  const [showInstructions, setShowInstructions] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [showVideoIntro, setShowVideoIntro] = useState(true);
  
  const handleStart = () => {
    setFadeOut(true);
    setTimeout(() => {
      resetStory();
      startGame();
      // Initial companion dialogue after a delay
      setTimeout(() => {
        showDialogue("We need to find supplies. This place looks abandoned... but stay alert.", "Companion");
      }, 3000);
    }, 1000);
  };
  
  // Atmospheric flicker effect
  const [flicker, setFlicker] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.95) {
        setFlicker(true);
        setTimeout(() => setFlicker(false), 50);
      }
    }, 200);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleVideoEnd = () => {
    setShowVideoIntro(false);
  };
  
  if (isPlaying) return null;
  
  if (showVideoIntro) {
    return <VideoIntro onVideoEnd={handleVideoEnd} />;
  }
  
  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-1000 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Background atmospheric elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, hsl(var(--primary)) 0%, transparent 50%)`,
          }}
        />
      </div>
      
      {/* Title */}
      <div className="relative z-10 text-center mb-16">
        <h1 
          className={`text-4xl md:text-6xl font-light tracking-wide text-foreground/90 mb-4 transition-opacity ${
            flicker ? 'opacity-70' : 'opacity-100'
          }`}
        >
          THE LAST
        </h1>
        <h1 
          className={`text-4xl md:text-6xl font-bold tracking-wide text-red-500 mb-8 transition-opacity ${
            flicker ? 'opacity-70' : 'opacity-100'
          }`}
        >
          INFECTION
        </h1>
        
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          A survival horror experience.
          <br />
          Find supplies. Protect your companion.
          <br />
          There is no cure. Only escape.
        </p>
      </div>
      
      {/* Start button */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <Button
          size="lg"
          className="px-12 py-6 text-lg bg-red-600 hover:bg-red-500 text-white border border-red-500/50"
          onClick={handleStart}
        >
          Enter the City
        </Button>
        
        <button 
          className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors mt-4"
          onClick={() => setShowInstructions(!showInstructions)}
        >
          {showInstructions ? 'Hide' : 'Controls'}
        </button>
      </div>
      
      {/* Instructions */}
      {showInstructions && (
        <div className="absolute bottom-16 text-center animate-fade-in">
          <div className="game-panel px-8 py-4 space-y-2">
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground/80">WASD</span> — Move
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground/80">Mouse</span> — Look around
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground/80">Shift</span> — Sprint
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground/80">M</span> — Map
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground/80">ESC</span> — Menu
            </p>
            <p className="text-xs text-red-400/70 mt-4 italic">
              Avoid the infected. Don't get too close.
            </p>
            <p className="text-xs text-muted-foreground/50 mt-2 italic">
              Click to capture mouse
            </p>
          </div>
        </div>
      )}
      
      {/* Vignette */}
      <div className="fixed inset-0 pointer-events-none vignette opacity-50" />
      
      {/* Film grain */}
      <div className="fixed inset-0 pointer-events-none film-grain" />
    </div>
  );
}
