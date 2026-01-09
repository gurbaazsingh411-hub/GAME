import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import { InteractiveHuman } from './InteractiveHuman';
import { Cars } from './Car';
import { Collectibles } from './Collectible';
import { Library } from './Library';
import { SAFE_SPAWN_ZONE } from '@/types/game.types';
import * as THREE from 'three';

// Building style types for variety
type BuildingStyle = 'modern' | 'classic' | 'industrial' | 'residential';

function Building({ 
  position, 
  size, 
  color,
  isInteractable = false,
  locationType
}: { 
  position: [number, number, number]; 
  size: [number, number, number]; 
  color: string;
  isInteractable?: boolean;
  locationType?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Determine building style based on position hash for consistency
  const buildingStyle = useMemo((): BuildingStyle => {
    const hash = Math.abs(position[0] * 7 + position[2] * 13) % 4;
    const styles: BuildingStyle[] = ['modern', 'classic', 'industrial', 'residential'];
    return styles[hash];
  }, [position]);
  
  // Random window pattern with style variations - reduced count for performance
  const windowPattern = useMemo(() => {
    const rows = Math.floor(size[1] / 6);
    const cols = Math.floor(size[0] / 5);
    const windows: { x: number; y: number; lit: boolean; hasAC: boolean; broken: boolean }[] = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const lit = Math.random() > 0.65;
        windows.push({
          x: (col - cols / 2) * 5 + 2.5,
          y: row * 6 + 3,
          lit,
          hasAC: !lit && Math.random() > 0.9,
          broken: Math.random() > 0.95,
        });
      }
    }
    return windows;
  }, [size]);

  // Back windows - reduced count
  const backWindows = useMemo(() => {
    const rows = Math.floor(size[1] / 7);
    const cols = Math.floor(size[0] / 6);
    const windows: { x: number; y: number; lit: boolean }[] = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        windows.push({
          x: (col - cols / 2) * 6 + 3,
          y: row * 7 + 3.5,
          lit: Math.random() > 0.7,
        });
      }
    }
    return windows;
  }, [size]);

  // Side windows - reduced count
  const sideWindows = useMemo(() => {
    const rows = Math.floor(size[1] / 8);
    const cols = Math.floor(size[2] / 6);
    const windows: { z: number; y: number; lit: boolean }[] = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        windows.push({
          z: (col - cols / 2) * 6 + 3,
          y: row * 8 + 4,
          lit: Math.random() > 0.75,
        });
      }
    }
    return windows;
  }, [size]);

  // Roof details
  const roofDetails = useMemo(() => {
    const details: { type: 'ac' | 'vent' | 'tank' | 'antenna'; x: number; z: number }[] = [];
    const numDetails = 2 + Math.floor(Math.random() * 4);
    
    for (let i = 0; i < numDetails; i++) {
      const types: ('ac' | 'vent' | 'tank' | 'antenna')[] = ['ac', 'vent', 'tank', 'antenna'];
      details.push({
        type: types[Math.floor(Math.random() * types.length)],
        x: (Math.random() - 0.5) * (size[0] - 4),
        z: (Math.random() - 0.5) * (size[2] - 4),
      });
    }
    return details;
  }, [size]);

  // Floor ledges for classic/residential buildings
  const ledges = useMemo(() => {
    if (buildingStyle !== 'classic' && buildingStyle !== 'residential') return [];
    const numLedges = Math.floor(size[1] / 8);
    return Array.from({ length: numLedges }, (_, i) => (i + 1) * 8 - size[1] / 2);
  }, [size, buildingStyle]);

  // Special building colors for locations
  const buildingColor = useMemo(() => {
    if (locationType === 'pharmacy') return '#065f46';
    if (locationType === 'hospital') return '#1e3a5f';
    if (locationType === 'apartment') return '#4a4a4a';
    if (locationType === 'safehouse') return '#78350f';
    if (locationType === 'library') return '#3D2B1F';
    return color;
  }, [color, locationType]);

  // Secondary color for trim
  const trimColor = useMemo(() => {
    const baseColor = new THREE.Color(buildingColor);
    return baseColor.offsetHSL(0, -0.1, 0.08).getHexString();
  }, [buildingColor]);

  // Darker base color for bottom section
  const baseColor = useMemo(() => {
    const base = new THREE.Color(buildingColor);
    return base.offsetHSL(0, 0, -0.1).getHexString();
  }, [buildingColor]);

  return (
    <group position={position}>
      {/* Main building body */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial 
          color={buildingColor} 
          roughness={0.85} 
          metalness={0.05}
          emissive={isInteractable ? '#fbbf24' : '#000000'}
          emissiveIntensity={isInteractable ? 0.05 : 0}
        />
      </mesh>

      {/* Building base/foundation - darker section */}
      <mesh position={[0, -size[1] / 2 + 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[size[0] + 0.3, 3, size[2] + 0.3]} />
        <meshStandardMaterial color={`#${baseColor}`} roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Roof edge/parapet */}
      <mesh position={[0, size[1] / 2 + 0.3, 0]} castShadow>
        <boxGeometry args={[size[0] + 0.4, 0.6, size[2] + 0.4]} />
        <meshStandardMaterial color={`#${trimColor}`} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Cornice/decorative top trim for classic buildings */}
      {(buildingStyle === 'classic' || buildingStyle === 'residential') && (
        <mesh position={[0, size[1] / 2 - 0.3, 0]} castShadow>
          <boxGeometry args={[size[0] + 0.6, 0.4, size[2] + 0.6]} />
          <meshStandardMaterial color={`#${trimColor}`} roughness={0.75} metalness={0.08} />
        </mesh>
      )}

      {/* Floor ledges */}
      {ledges.map((y, i) => (
        <mesh key={`ledge-${i}`} position={[0, y, 0]} castShadow>
          <boxGeometry args={[size[0] + 0.25, 0.25, size[2] + 0.25]} />
          <meshStandardMaterial color={`#${trimColor}`} roughness={0.8} metalness={0.05} />
        </mesh>
      ))}

      {/* Vertical columns for classic buildings */}
      {buildingStyle === 'classic' && (
        <>
          <mesh position={[-size[0] / 2 + 0.3, 0, size[2] / 2 + 0.1]} castShadow>
            <boxGeometry args={[0.5, size[1], 0.2]} />
            <meshStandardMaterial color={`#${trimColor}`} roughness={0.8} />
          </mesh>
          <mesh position={[size[0] / 2 - 0.3, 0, size[2] / 2 + 0.1]} castShadow>
            <boxGeometry args={[0.5, size[1], 0.2]} />
            <meshStandardMaterial color={`#${trimColor}`} roughness={0.8} />
          </mesh>
        </>
      )}

      {/* Front Windows with frames and details */}
      {windowPattern.map((window, i) => (
        <group key={`front-win-${i}`} position={[window.x, window.y - size[1] / 2, size[2] / 2]}>
          {/* Window frame */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[1.5, 2.1, 0.08]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          {/* Window glass */}
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[1.3, 1.9]} />
            <meshStandardMaterial 
              color={window.broken ? '#1a1a1a' : (window.lit ? '#f59e0b' : '#1e293b')} 
              transparent
              opacity={window.lit ? 0.85 : 0.5}
              emissive={window.lit ? '#f59e0b' : '#000000'}
              emissiveIntensity={window.lit ? 0.3 : 0}
              roughness={0.3}
              metalness={0.1}
            />
          </mesh>
          {/* Window sill */}
          <mesh position={[0, -1.1, 0.15]}>
            <boxGeometry args={[1.6, 0.15, 0.25]} />
            <meshStandardMaterial color={`#${trimColor}`} roughness={0.85} />
          </mesh>
          {/* AC unit */}
          {window.hasAC && (
            <mesh position={[0, -0.8, 0.4]}>
              <boxGeometry args={[1.2, 0.6, 0.5]} />
              <meshStandardMaterial color="#6b7280" roughness={0.7} metalness={0.3} />
            </mesh>
          )}
        </group>
      ))}

      {/* Back Windows */}
      {backWindows.map((window, i) => (
        <group key={`back-win-${i}`} position={[window.x, window.y - size[1] / 2, -size[2] / 2]}>
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[1.4, 2, 0.06]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, -0.05]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.2, 1.8]} />
            <meshStandardMaterial 
              color={window.lit ? '#f59e0b' : '#1e293b'} 
              transparent
              opacity={window.lit ? 0.8 : 0.4}
              emissive={window.lit ? '#f59e0b' : '#000000'}
              emissiveIntensity={window.lit ? 0.2 : 0}
            />
          </mesh>
        </group>
      ))}

      {/* Side Windows - Left */}
      {sideWindows.map((window, i) => (
        <group key={`left-win-${i}`} position={[-size[0] / 2, window.y - size[1] / 2, window.z]}>
          <mesh position={[-0.02, 0, 0]}>
            <boxGeometry args={[0.06, 1.8, 1.3]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh position={[-0.05, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.1, 1.6]} />
            <meshStandardMaterial 
              color={window.lit ? '#f59e0b' : '#1e293b'} 
              transparent
              opacity={window.lit ? 0.75 : 0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Side Windows - Right */}
      {sideWindows.map((window, i) => (
        <group key={`right-win-${i}`} position={[size[0] / 2, window.y - size[1] / 2, window.z]}>
          <mesh position={[0.02, 0, 0]}>
            <boxGeometry args={[0.06, 1.8, 1.3]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh position={[0.05, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.1, 1.6]} />
            <meshStandardMaterial 
              color={window.lit ? '#f59e0b' : '#1e293b'} 
              transparent
              opacity={window.lit ? 0.75 : 0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Roof details */}
      {roofDetails.map((detail, i) => (
        <group key={`roof-${i}`} position={[detail.x, size[1] / 2 + 0.6, detail.z]}>
          {detail.type === 'ac' && (
            <mesh castShadow>
              <boxGeometry args={[2, 1.2, 1.5]} />
              <meshStandardMaterial color="#4b5563" roughness={0.7} metalness={0.2} />
            </mesh>
          )}
          {detail.type === 'vent' && (
            <mesh castShadow>
              <cylinderGeometry args={[0.4, 0.5, 1.5, 8]} />
              <meshStandardMaterial color="#6b7280" roughness={0.6} metalness={0.3} />
            </mesh>
          )}
          {detail.type === 'tank' && (
            <group>
              <mesh position={[0, 1.5, 0]} castShadow>
                <cylinderGeometry args={[1, 1, 2.5, 12]} />
                <meshStandardMaterial color="#374151" roughness={0.8} metalness={0.1} />
              </mesh>
              {/* Tank legs */}
              {[[-0.6, 0, -0.6], [0.6, 0, -0.6], [-0.6, 0, 0.6], [0.6, 0, 0.6]].map((pos, j) => (
                <mesh key={j} position={pos as [number, number, number]} castShadow>
                  <boxGeometry args={[0.15, 0.8, 0.15]} />
                  <meshStandardMaterial color="#1f2937" roughness={0.9} />
                </mesh>
              ))}
            </group>
          )}
          {detail.type === 'antenna' && (
            <group>
              <mesh castShadow>
                <cylinderGeometry args={[0.05, 0.05, 4, 6]} />
                <meshStandardMaterial color="#6b7280" roughness={0.5} metalness={0.5} />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[1.5, 0.1, 0.05]} />
                <meshStandardMaterial color="#4b5563" roughness={0.6} metalness={0.4} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Entrance door for ground floor */}
      <mesh position={[0, -size[1] / 2 + 1.5, size[2] / 2 + 0.02]}>
        <planeGeometry args={[2.5, 3]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>
      <mesh position={[0, -size[1] / 2 + 1.5, size[2] / 2 + 0.04]}>
        <planeGeometry args={[2.2, 2.7]} />
        <meshStandardMaterial color="#2d3748" roughness={0.6} metalness={0.1} />
      </mesh>

      {/* Door light */}
      <pointLight 
        position={[0, -size[1] / 2 + 3.5, size[2] / 2 + 1]} 
        color="#fbbf24" 
        intensity={2} 
        distance={5}
        decay={2}
      />
      
      {/* Interactable indicator */}
      {isInteractable && (
        <mesh position={[0, size[1] / 2 + 2, 0]}>
          <sphereGeometry args={[0.3, 8, 8]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}

// Streetlight component
function Streetlight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 6, 8]} />
        <meshStandardMaterial color="#374151" roughness={0.8} metalness={0.3} />
      </mesh>
      
      {/* Lamp head */}
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[0.5, 0.3, 0.5]} />
        <meshStandardMaterial color="#4b5563" roughness={0.7} metalness={0.2} />
      </mesh>
      
      {/* Light */}
      <pointLight 
        position={[0, 5.8, 0]} 
        color="#f59e0b" 
        intensity={15} 
        distance={20}
        decay={2}
      />
      
      {/* Light glow plane */}
      <mesh position={[0, 5.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 16]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

// Ground/road component
function Ground() {
  const obsession = useGameStore((state) => state.obsession);
  
  // Darken ground with obsession
  const groundColor = useMemo(() => {
    const base = 0.15;
    const adjusted = base - (obsession * 0.001);
    return new THREE.Color().setHSL(0.6, 0.1, Math.max(0.08, adjusted));
  }, [obsession]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[500, 500]} />
      <meshStandardMaterial color={groundColor} roughness={0.95} />
    </mesh>
  );
}

// Road markings
function Road({ start, end }: { start: [number, number]; end: [number, number] }) {
  const length = Math.sqrt(
    Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2)
  );
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const centerX = (start[0] + end[0]) / 2;
  const centerZ = (start[1] + end[1]) / 2;

  return (
    <group position={[centerX, 0.01, centerZ]} rotation={[0, -angle, 0]}>
      {/* Road surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, 10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.9} />
      </mesh>
      
      {/* Center line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[length - 2, 0.2]} />
        <meshStandardMaterial color="#6b7280" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Static NPC figure (for atmosphere, non-interactive)
function StaticNPC({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);
  const obsession = useGameStore((state) => state.obsession);
  
  // NPCs fade out at high obsession
  const opacity = useMemo(() => {
    if (obsession > 75) return 0.3;
    if (obsession > 50) return 0.6;
    return 1;
  }, [obsession]);

  return (
    <group ref={meshRef} position={position}>
      {/* Body */}
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial 
          color="#374151" 
          roughness={0.8}
          transparent
          opacity={opacity}
        />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial 
          color="#9ca3af" 
          roughness={0.7}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}

// Fog planes for atmosphere
function FogPlanes() {
  const worldState = useGameStore((state) => state.worldState);
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.01;
    }
  });
  
  const fogOpacity = 0.1 + worldState.fogDensity * 3;

  return (
    <group ref={groupRef}>
      {[...Array(8)].map((_, i) => (
        <mesh 
          key={i} 
          position={[
            Math.cos(i * Math.PI / 4) * 80,
            10,
            Math.sin(i * Math.PI / 4) * 80
          ]}
          rotation={[0, i * Math.PI / 4, 0]}
        >
          <planeGeometry args={[60, 40]} />
          <meshBasicMaterial 
            color="#1a2332" 
            transparent 
            opacity={fogOpacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

// Companion NPC that follows player
function Companion() {
  const meshRef = useRef<THREE.Group>(null);
  const { playerPosition, isPlaying, isPaused, isDead } = useGameStore();
  const { companion, currentAct } = useStoryStore();
  const targetPosition = useRef(new THREE.Vector3(2, 0, 2));
  
  useFrame((state, delta) => {
    if (!meshRef.current || !isPlaying || isPaused || isDead || !companion.isAlive) return;
    
    // Follow player at a distance
    const playerPos = new THREE.Vector3(playerPosition[0], 0, playerPosition[2]);
    const followDistance = 3;
    const followSpeed = 4;
    
    // Calculate target position behind player
    const dirToPlayer = playerPos.clone().sub(meshRef.current.position);
    if (dirToPlayer.length() > followDistance) {
      targetPosition.current.copy(playerPos).sub(dirToPlayer.normalize().multiplyScalar(followDistance));
    }
    
    // Move toward target
    const toTarget = targetPosition.current.clone().sub(meshRef.current.position);
    if (toTarget.length() > 0.5) {
      meshRef.current.position.add(toTarget.normalize().multiplyScalar(followSpeed * delta));
    }
    
    // Face player
    meshRef.current.lookAt(playerPos);
    
    // Bobbing
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 4) * 0.02;
  });
  
  if (!companion.isAlive) return null;
  
  // Companion appearance changes with infection
  const bodyColor = companion.infected ? '#7f1d1d' : '#2563eb';
  const healthOpacity = companion.health / 100;
  
  return (
    <group ref={meshRef} position={[2, 0, 2]}>
      {/* Body */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial 
          color={bodyColor}
          roughness={0.8}
          transparent
          opacity={0.7 + healthOpacity * 0.3}
        />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial 
          color={companion.infected ? '#dc2626' : '#60a5fa'}
          roughness={0.7}
        />
      </mesh>
      
      {/* Arms */}
      <mesh position={[0.4, 0.9, 0]} rotation={[0, 0, 0.15]}>
        <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} />
      </mesh>
      <mesh position={[-0.4, 0.9, 0]} rotation={[0, 0, -0.15]}>
        <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} />
      </mesh>
      
      {/* Weapon if has one */}
      {companion.hasWeapon && (
        <mesh position={[0.5, 0.6, 0.3]} rotation={[0.5, 0, 0.2]}>
          <boxGeometry args={[0.08, 0.4, 0.08]} />
          <meshStandardMaterial color="#374151" metalness={0.5} />
        </mesh>
      )}
    </group>
  );
}

export function CityEnvironment() {
  const obsession = useGameStore((state) => state.obsession);
  const worldState = useGameStore((state) => state.worldState);
  const { playTime } = useGameStore();
  const { currentAct, locations } = useStoryStore();
  
  // City layout - buildings placed in city blocks between roads
  // Roads are at x = ±40 and z = ±40, so buildings go in blocks avoiding those corridors
  const buildings = useMemo(() => {
    const buildingData: { position: [number, number, number]; size: [number, number, number]; color: string; isInteractable?: boolean; locationType?: string }[] = [];
    
    const buildingColors = ['#374151', '#4b5563', '#3f4857', '#2d3748', '#454d5a'];
    
    // Helper to check if a building overlaps with existing ones
    const checkCollision = (x: number, z: number, width: number, depth: number): boolean => {
      const buffer = 3; // Extra spacing between buildings
      for (const b of buildingData) {
        const dx = Math.abs(x - b.position[0]);
        const dz = Math.abs(z - b.position[2]);
        const minDistX = (width + b.size[0]) / 2 + buffer;
        const minDistZ = (depth + b.size[2]) / 2 + buffer;
        if (dx < minDistX && dz < minDistZ) {
          return true; // Collision detected
        }
      }
      return false;
    };
    
    // Define city blocks (areas between roads) - reduced for performance
    // Roads are at ±40, so blocks are: center (-35 to 35), outer rings
    const cityBlocks = [
      // Inner blocks (avoiding center spawn area and library at 20,20)
      { minX: -35, maxX: -10, minZ: -35, maxZ: -10 }, // SW inner
      { minX: -35, maxX: -10, minZ: 10, maxZ: 35 },   // NW inner
      { minX: 50, maxX: 80, minZ: -35, maxZ: -10 },   // SE inner (moved to avoid library)
      // Outer blocks (reduced - removed some)
      { minX: -100, maxX: -50, minZ: -100, maxZ: -50 },
      { minX: 50, maxX: 100, minZ: 50, maxZ: 100 },
      { minX: -100, maxX: -50, minZ: 50, maxZ: 100 },
    ];
    
    // Place 1-2 buildings in each block with collision checking
    cityBlocks.forEach(block => {
      const numBuildings = 1 + Math.floor(Math.random() * 2);
      
      for (let i = 0; i < numBuildings; i++) {
        const height = 15 + Math.random() * 30;
        const width = 10 + Math.random() * 12;
        const depth = 10 + Math.random() * 12;
        
        // Try to find a non-overlapping position (max 10 attempts)
        let placed = false;
        for (let attempt = 0; attempt < 10 && !placed; attempt++) {
          const padding = Math.max(width, depth) / 2 + 2;
          const x = block.minX + padding + Math.random() * (block.maxX - block.minX - padding * 2);
          const z = block.minZ + padding + Math.random() * (block.maxZ - block.minZ - padding * 2);
          
          if (!checkCollision(x, z, width, depth)) {
            buildingData.push({
              position: [x, height / 2, z],
              size: [width, height, depth],
              color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
            });
            placed = true;
          }
        }
      }
    });
    
    // Add special location buildings (avoiding roads at ±40)
    locations.forEach(loc => {
      if (loc.type !== 'road' && loc.type !== 'library') {
        const height = loc.type === 'hospital' ? 35 : 20;
        // Adjust position to avoid roads
        let adjX = loc.position[0];
        let adjZ = loc.position[2];
        if (Math.abs(adjX - 40) < 8) adjX = adjX > 40 ? 55 : 25;
        if (Math.abs(adjX + 40) < 8) adjX = adjX > -40 ? -25 : -55;
        if (Math.abs(adjZ - 40) < 8) adjZ = adjZ > 40 ? 55 : 25;
        if (Math.abs(adjZ + 40) < 8) adjZ = adjZ > -40 ? -25 : -55;
        
        // Only add if no collision
        if (!checkCollision(adjX, adjZ, 15, 12)) {
          buildingData.push({
            position: [adjX, height / 2, adjZ],
            size: [15, height, 12],
            color: '#374151',
            isInteractable: loc.interactable,
            locationType: loc.type,
          });
        }
      }
    });
    
    return buildingData;
  }, [locations]);
  
  // Streetlights - placed further from spawn
  const streetlights = useMemo(() => {
    const lights: [number, number, number][] = [];
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const radius = 35 + Math.random() * 35; // Start further out
      lights.push([
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      ]);
    }
    return lights;
  }, []);
  
  // Interactive humans (infected) - spawn away from player start - reduced for performance
  const interactiveHumans = useMemo(() => {
    const humans: { id: string; position: [number, number, number]; isInfected: boolean }[] = [];
    const count = currentAct === 'act6_collapse' ? 8 : 4;
    const safeRadius = SAFE_SPAWN_ZONE.radius + 8;
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      // Ensure minimum distance from spawn
      const radius = safeRadius + 5 + Math.random() * 40;
      humans.push({
        id: `human_${i}`,
        position: [
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius
        ],
        isInfected: currentAct !== 'act1_arrival',
      });
    }
    return humans;
  }, [currentAct]);
  
  // Static NPCs (atmospheric, don't move) - reduced for performance
  const staticNpcs = useMemo(() => {
    const npcPositions: [number, number, number][] = [];
    const count = Math.floor(3 * worldState.crowdDensity);
    const safeRadius = SAFE_SPAWN_ZONE.radius + 15;
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = safeRadius + 20 + Math.random() * 25;
      npcPositions.push([
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      ]);
    }
    return npcPositions;
  }, [worldState.crowdDensity]);

  return (
    <>
      {/* Ambient and directional lighting */}
      <ambientLight intensity={0.3} color="#9ca3af" />
      <directionalLight 
        position={[50, 100, 50]} 
        intensity={0.2} 
        color="#e5e7eb"
        castShadow
      />
      
      {/* Hemisphere light for sky feel */}
      <hemisphereLight 
        args={['#1a2332', '#0f1419', 0.5]}
      />
      
      {/* Fog - less dense initially */}
      <fog attach="fog" args={['#1a2332', 30, 150 - obsession * 0.5]} />
      
      {/* Ground */}
      <Ground />
      
      {/* Roads - main roads positioned away from center spawn */}
      <Road start={[-100, 40]} end={[100, 40]} />
      <Road start={[-100, -40]} end={[100, -40]} />
      <Road start={[40, -100]} end={[40, 100]} />
      <Road start={[-40, -100]} end={[-40, 100]} />
      
      {/* Buildings */}
      {buildings.map((building, i) => (
        <Building key={i} {...building} />
      ))}
      
      {/* Streetlights */}
      {streetlights.map((pos, i) => (
        <Streetlight key={i} position={pos} />
      ))}
      
      {/* Companion */}
      <Companion />
      
      {/* Interactive Humans (infected) */}
      {interactiveHumans.map((human) => (
        <InteractiveHuman 
          key={human.id} 
          id={human.id} 
          initialPosition={human.position}
          isInfected={human.isInfected}
        />
      ))}
      
      {/* Static NPCs (atmospheric) */}
      {staticNpcs.map((pos, i) => (
        <StaticNPC key={`static_${i}`} position={pos} />
      ))}
      
      {/* Cars on roads - away from spawn */}
      <Cars />
      
      {/* Collectible items */}
      <Collectibles />
      
      {/* Library building with puzzle */}
      <Library />
      
      {/* Atmospheric fog planes */}
      <FogPlanes />
    </>
  );
}
