import { useEffect, useState } from 'react';

export function LibraryCodeDisplay() {
  const [codes, setCodes] = useState<string[]>([]);
  
  useEffect(() => {
    const checkCodes = () => {
      const collectedCodes = (window as any).libraryCollectedCodes;
      if (collectedCodes && Array.isArray(collectedCodes)) {
        setCodes(collectedCodes);
      }
    };
    
    const interval = setInterval(checkCodes, 100);
    return () => clearInterval(interval);
  }, []);
  
  if (codes.length === 0) return null;
  
  return (
    <div className="fixed top-24 left-4 z-40 pointer-events-none">
      <div className="bg-card/90 backdrop-blur-md rounded-lg p-3">
        <div className="text-primary text-xs font-bold mb-2 flex items-center gap-2">
          <span>📚</span>
          <span>Library Codes</span>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i}
              className={`w-7 h-9 rounded flex items-center justify-center text-base font-bold transition-all
                ${codes[i] 
                  ? 'bg-primary/20 text-primary' 
                  : 'bg-muted/50 text-muted-foreground'
                }`}
            >
              {codes[i] || '?'}
            </div>
          ))}
        </div>
        <div className="text-muted-foreground text-[10px] mt-1.5 text-center">
          {codes.length}/4 found
        </div>
      </div>
    </div>
  );
}
