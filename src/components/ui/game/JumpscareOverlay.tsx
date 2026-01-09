import { useEffect, useState } from 'react';

export function JumpscareOverlay() {
  const [showJumpscare, setShowJumpscare] = useState(false);
  
  useEffect(() => {
    const checkJumpscare = () => {
      const jumpscareActive = (window as any).libraryJumpscare;
      setShowJumpscare(!!jumpscareActive);
    };
    
    const interval = setInterval(checkJumpscare, 50);
    return () => clearInterval(interval);
  }, []);
  
  if (!showJumpscare) return null;
  
  return (
    <div className="fixed inset-0 z-[100] pointer-events-none animate-jumpscare">
      {/* Dark red flash */}
      <div className="absolute inset-0 bg-destructive/90 animate-flash" />
      
      {/* Scary face */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-[200px] animate-shake">
          👹
        </div>
      </div>
      
      {/* Scratch marks */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-1/2 h-2 bg-destructive rotate-45 animate-scratch" />
        <div className="absolute top-1/3 left-1/3 w-1/2 h-2 bg-destructive -rotate-12 animate-scratch-delay" />
        <div className="absolute top-1/2 left-1/5 w-1/2 h-2 bg-destructive rotate-30 animate-scratch" />
      </div>
      
      {/* Glitch effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-destructive/20 to-transparent animate-glitch-line" />
    </div>
  );
}
