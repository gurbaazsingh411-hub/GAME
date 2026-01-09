import { useState, useEffect } from 'react';
import { useStoryStore } from '@/stores/storyStore';

export function FlashbackOverlay() {
  const { endFlashback } = useStoryStore();
  const [currentFrame, setCurrentFrame] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  
  const flashbackFrames = [
    { text: "Your house.", subtext: "Before everything changed." },
    { text: "They were inside.", subtext: "Your family." },
    { text: "The door broke.", subtext: "They came in." },
    { text: "Running.", subtext: "Through the back." },
    { text: "Screaming.", subtext: "You couldn't help them." },
    { text: "You survived.", subtext: "That's what matters now." },
  ];
  
  useEffect(() => {
    const frameInterval = setInterval(() => {
      setCurrentFrame(prev => {
        if (prev >= flashbackFrames.length - 1) {
          setFadeOut(true);
          setTimeout(() => endFlashback(), 1500);
          clearInterval(frameInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);
    
    return () => clearInterval(frameInterval);
  }, [endFlashback]);
  
  const frame = flashbackFrames[currentFrame];
  
  return (
    <div 
      className={`fixed inset-0 z-[100] bg-black flex items-center justify-center transition-opacity duration-1000 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Grainy texture overlay */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")',
        }}
      />
      
      {/* Vignette */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, black 100%)',
        }}
      />
      
      {/* Frame content */}
      <div className="text-center z-10 animate-fade-in" key={currentFrame}>
        <h2 className="text-4xl font-light text-white/90 mb-4 tracking-wide">
          {frame.text}
        </h2>
        <p className="text-lg text-white/50 italic">
          {frame.subtext}
        </p>
      </div>
      
      {/* Polaroid frame effect */}
      <div className="absolute inset-8 border-[20px] border-white/5 pointer-events-none" />
      
      {/* Skip hint */}
      <button 
        onClick={() => {
          setFadeOut(true);
          setTimeout(() => endFlashback(), 500);
        }}
        className="absolute bottom-8 text-white/30 text-sm hover:text-white/50 transition-colors pointer-events-auto"
      >
        Click to skip
      </button>
    </div>
  );
}
