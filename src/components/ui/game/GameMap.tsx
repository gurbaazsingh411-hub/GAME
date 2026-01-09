import { useGameStore } from '@/stores/gameStore';
import { useMemo, useState, useEffect } from 'react';
import { X } from 'lucide-react';

export function GameMap() {
  const { 
    mapOpen, 
    toggleMap, 
    obsession, 
    uiDistortion, 
    playerPosition,
    phase 
  } = useGameStore();
  
  const [roadPaths, setRoadPaths] = useState<string[]>([]);
  const [exitMarkers, setExitMarkers] = useState<{ x: number; y: number }[]>([]);
  const [autoClose, setAutoClose] = useState(false);
  
  // Generate road paths that change with obsession
  useEffect(() => {
    if (!mapOpen) return;
    
    const basePaths = [
      "M 100 200 L 300 200",
      "M 200 100 L 200 300",
      "M 100 150 L 300 150",
      "M 100 250 L 300 250",
      "M 150 100 L 150 300",
      "M 250 100 L 250 300",
    ];
    
    // At high obsession, roads curve and redirect
    if (obsession > 50) {
      const distortedPaths = basePaths.map((path, i) => {
        const distortion = (obsession - 50) * 0.5;
        const curve = Math.sin(i) * distortion;
        return path.replace(/L (\d+) (\d+)/, (_, x, y) => 
          `Q ${parseInt(x) + curve} ${parseInt(y) + curve}, ${parseInt(x)} ${parseInt(y)}`
        );
      });
      setRoadPaths(distortedPaths);
    } else {
      setRoadPaths(basePaths);
    }
    
    // Fake exit markers at high obsession
    if (obsession > 60) {
      const fakeExits = [
        { x: 50 + Math.random() * 50, y: 50 + Math.random() * 50 },
        { x: 300 + Math.random() * 50, y: 250 + Math.random() * 50 },
      ];
      setExitMarkers(fakeExits);
    } else {
      setExitMarkers([]);
    }
  }, [mapOpen, obsession]);
  
  // Auto-close at very high obsession
  useEffect(() => {
    if (mapOpen && obsession > 80) {
      const timeout = setTimeout(() => {
        setAutoClose(true);
        setTimeout(() => {
          toggleMap();
          setAutoClose(false);
        }, 500);
      }, 8000 + Math.random() * 4000);
      
      return () => clearTimeout(timeout);
    }
  }, [mapOpen, obsession, toggleMap]);
  
  // Player marker position (normalized to map coordinates)
  const playerMarker = useMemo(() => {
    const x = 200 + (playerPosition[0] / 100) * 100;
    const y = 200 + (playerPosition[2] / 100) * 100;
    
    // Add drift at high obsession
    const drift = obsession > 50 ? (obsession - 50) * 0.05 : 0;
    
    return {
      x: Math.max(50, Math.min(350, x + (Math.random() - 0.5) * drift * 10)),
      y: Math.max(50, Math.min(350, y + (Math.random() - 0.5) * drift * 10)),
    };
  }, [playerPosition, obsession]);
  
  // Map unavailable in acceptance phase
  if (phase === 'acceptance' || phase === 'ending') {
    return null;
  }
  
  if (!mapOpen) return null;
  
  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background/40 backdrop-blur-sm transition-opacity duration-300 ${
        autoClose ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={toggleMap}
    >
      <div 
        className="game-panel p-6 relative"
        style={{
          transform: `rotate(${uiDistortion.mapRotation}deg)`,
          transition: 'transform 0.5s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button 
          className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground transition-colors"
          onClick={toggleMap}
        >
          <X size={16} />
        </button>
        
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">
          City Map
        </p>
        
        {/* Map SVG */}
        <svg 
          width="300" 
          height="300" 
          viewBox="0 0 400 400"
          className={`${obsession > 70 ? 'ui-wobble' : ''}`}
        >
          {/* Background */}
          <rect 
            x="50" 
            y="50" 
            width="300" 
            height="300" 
            fill="none" 
            stroke="hsl(var(--border))" 
            strokeWidth="1"
            rx="4"
          />
          
          {/* Roads */}
          {roadPaths.map((path, i) => (
            <path 
              key={i}
              d={path}
              stroke="hsl(var(--muted-foreground))"
              strokeWidth="2"
              fill="none"
              opacity={0.5}
            />
          ))}
          
          {/* Fake exit markers (at high obsession) */}
          {exitMarkers.map((marker, i) => (
            <g key={i}>
              <circle 
                cx={marker.x} 
                cy={marker.y} 
                r="8" 
                fill="hsl(var(--primary))" 
                opacity={0.8}
              />
              <text 
                x={marker.x} 
                y={marker.y + 4} 
                textAnchor="middle" 
                fontSize="10"
                fill="hsl(var(--primary-foreground))"
                fontWeight="bold"
              >
                ↗
              </text>
              <text 
                x={marker.x} 
                y={marker.y + 24} 
                textAnchor="middle" 
                fontSize="8"
                fill="hsl(var(--primary))"
              >
                EXIT
              </text>
            </g>
          ))}
          
          {/* Player marker */}
          <circle 
            cx={playerMarker.x} 
            cy={playerMarker.y} 
            r="6" 
            fill="hsl(var(--primary))" 
            className="animate-pulse-subtle"
          />
          <circle 
            cx={playerMarker.x} 
            cy={playerMarker.y} 
            r="10" 
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="1"
            opacity={0.5}
          />
        </svg>
        
        {/* Subtle misleading text at high obsession */}
        {obsession > 50 && (
          <p className="text-xs text-muted-foreground/50 mt-4 text-center italic">
            {obsession > 70 
              ? "The exit is clearly marked."
              : "Roads may have changed."
            }
          </p>
        )}
      </div>
    </div>
  );
}
