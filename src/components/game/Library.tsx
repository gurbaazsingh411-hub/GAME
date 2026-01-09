import { useRef, useState, useMemo, useCallback } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import * as THREE from 'three';

// Library position in the city - near spawn for easy access
export const LIBRARY_POSITION: [number, number, number] = [20, 0, 20];
const LIBRARY_SIZE: [number, number, number] = [30, 18, 24];

interface BookProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  bookIndex: number;
  hasCode: boolean;
  code?: string;
  onInteract: (bookIndex: number, hasCode: boolean, code?: string) => void;
  playerPosition: [number, number, number];
  libraryPos: [number, number, number];
}

function Book({ position, rotation = [0, 0, 0], bookIndex, hasCode, code, onInteract, playerPosition, libraryPos }: BookProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  
  // Calculate world position of the book
  const worldPos: [number, number, number] = [
    libraryPos[0] + position[0],
    libraryPos[1] + position[1],
    libraryPos[2] + position[2]
  ];
  
  const distance = useMemo(() => {
    return Math.sqrt(
      Math.pow(worldPos[0] - playerPosition[0], 2) +
      Math.pow(worldPos[2] - playerPosition[2], 2)
    );
  }, [worldPos, playerPosition]);
  
  const isNear = distance < 4;
  
  // Random book color
  const bookColor = useMemo(() => {
    const colors = ['#8B4513', '#2F4F4F', '#4A4A4A', '#800020', '#1C1C5C', '#355E3B'];
    return colors[bookIndex % colors.length];
  }, [bookIndex]);
  
  const handleClick = useCallback(() => {
    if (isNear) {
      onInteract(bookIndex, hasCode, code);
    }
  }, [isNear, bookIndex, hasCode, code, onInteract]);
  
  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerOver={() => isNear && setIsHighlighted(true)}
      onPointerOut={() => setIsHighlighted(false)}
    >
      <boxGeometry args={[0.4, 0.5, 0.12]} />
      <meshStandardMaterial 
        color={bookColor}
        emissive={isNear ? '#fbbf24' : '#000000'}
        emissiveIntensity={isHighlighted ? 0.4 : isNear ? 0.15 : 0}
      />
    </mesh>
  );
}

interface ChestProps {
  position: [number, number, number];
  isUnlocked: boolean;
  playerPosition: [number, number, number];
  onInteract: () => void;
  libraryPos: [number, number, number];
}

function Chest({ position, isUnlocked, playerPosition, onInteract, libraryPos }: ChestProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  
  // Calculate world position
  const worldPos: [number, number, number] = [
    libraryPos[0] + position[0],
    libraryPos[1] + position[1],
    libraryPos[2] + position[2]
  ];
  
  const distance = useMemo(() => {
    return Math.sqrt(
      Math.pow(worldPos[0] - playerPosition[0], 2) +
      Math.pow(worldPos[2] - playerPosition[2], 2)
    );
  }, [worldPos, playerPosition]);
  
  const isNear = distance < 4;
  
  return (
    <group 
      ref={meshRef} 
      position={position}
      onClick={() => isNear && onInteract()}
      onPointerOver={() => isNear && setIsHighlighted(true)}
      onPointerOut={() => setIsHighlighted(false)}
    >
      {/* Chest base */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.2, 0.8, 0.8]} />
        <meshStandardMaterial 
          color="#5C4033"
          emissive={isNear ? '#fbbf24' : '#000000'}
          emissiveIntensity={isHighlighted ? 0.4 : isNear ? 0.15 : 0}
        />
      </mesh>
      
      {/* Chest lid */}
      <mesh position={[0, 0.85, 0]} rotation={[isUnlocked ? -0.6 : 0, 0, 0]}>
        <boxGeometry args={[1.25, 0.2, 0.85]} />
        <meshStandardMaterial color="#6B4423" />
      </mesh>
      
      {/* Metal bands */}
      <mesh position={[0, 0.4, 0.41]}>
        <boxGeometry args={[1.25, 0.1, 0.02]} />
        <meshStandardMaterial color="#8B7355" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.6, 0.41]}>
        <boxGeometry args={[1.25, 0.1, 0.02]} />
        <meshStandardMaterial color="#8B7355" metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Lock */}
      {!isUnlocked && (
        <mesh position={[0, 0.5, 0.45]}>
          <boxGeometry args={[0.2, 0.25, 0.1]} />
          <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.2} />
        </mesh>
      )}
      
      {/* Glow indicator when near */}
      {isNear && (
        <pointLight position={[0, 1.5, 0]} color="#fbbf24" intensity={3} distance={5} />
      )}
    </group>
  );
}

export function Library() {
  const playerPosition = useGameStore((state) => state.playerPosition);
  const { showDialogue, hideDialogue, addItem, inventory } = useStoryStore();
  
  // Library puzzle state
  const [collectedCodes, setCollectedCodes] = useState<string[]>([]);
  const [readBooks, setReadBooks] = useState<Set<number>>(new Set());
  const [isChestUnlocked, setIsChestUnlocked] = useState(false);
  const [showJumpscare, setShowJumpscare] = useState(false);
  
  // Generate book data - 15 books, 4 have codes (positions relative to library group)
  const books = useMemo(() => {
    const bookData: { position: [number, number, number]; rotation: [number, number, number]; hasCode: boolean; code?: string }[] = [];
    const codes = ['7', '3', '9', '1']; // The 4 codes
    const codeIndices = [2, 5, 9, 13]; // Which books have codes
    
    // Arrange books on shelves - positions relative to library center
    for (let shelf = 0; shelf < 3; shelf++) {
      for (let i = 0; i < 5; i++) {
        const bookIndex = shelf * 5 + i;
        const hasCode = codeIndices.includes(bookIndex);
        bookData.push({
          position: [
            -4 + i * 2, // spread books across shelf
            2 + shelf * 2, // stack on shelves
            -6 // back of library
          ],
          rotation: [0, 0, 0],
          hasCode,
          code: hasCode ? codes[codeIndices.indexOf(bookIndex)] : undefined
        });
      }
    }
    
    return bookData;
  }, []);
  
  const handleBookInteract = useCallback((bookIndex: number, hasCode: boolean, code?: string) => {
    if (readBooks.has(bookIndex)) {
      showDialogue("You've already read this book.", "You");
      setTimeout(() => hideDialogue(), 2000);
      return;
    }
    
    setReadBooks(prev => new Set(prev).add(bookIndex));
    
    if (hasCode && code) {
      // Found a code!
      setCollectedCodes(prev => {
        if (!prev.includes(code)) {
          showDialogue(`Found a code: ${code}! (${prev.length + 1}/4 codes collected)`, "You");
          setTimeout(() => hideDialogue(), 3000);
          return [...prev, code];
        }
        return prev;
      });
    } else {
      // Jumpscare!
      setShowJumpscare(true);
      useGameStore.getState().damagePlayer(10);
      setTimeout(() => setShowJumpscare(false), 800);
    }
  }, [readBooks, showDialogue, hideDialogue]);
  
  const handleChestInteract = useCallback(() => {
    if (isChestUnlocked) {
      showDialogue("The chest is empty now.", "You");
      setTimeout(() => hideDialogue(), 2000);
      return;
    }
    
    if (collectedCodes.length < 4) {
      showDialogue(`You need all 4 codes to unlock this chest. (${collectedCodes.length}/4)`, "You");
      setTimeout(() => hideDialogue(), 3000);
      return;
    }
    
    // Check if puzzle piece already in inventory
    const hasPuzzlePiece = inventory.some(item => item.id === 'puzzle_piece_1');
    if (hasPuzzlePiece) {
      showDialogue("You already have the puzzle piece from this chest.", "You");
      setTimeout(() => hideDialogue(), 2000);
      return;
    }
    
    // Unlock the chest!
    setIsChestUnlocked(true);
    addItem({
      id: 'puzzle_piece_1',
      name: 'Puzzle Piece 1',
      type: 'key',
      description: 'A mysterious puzzle piece found in the library chest.',
      icon: '🧩'
    });
    showDialogue("Chest unlocked! You found Puzzle Piece 1!", "You");
    setTimeout(() => hideDialogue(), 3000);
  }, [isChestUnlocked, collectedCodes, inventory, addItem, showDialogue, hideDialogue]);
  
  // Expose jumpscare state to UI
  (window as any).libraryJumpscare = showJumpscare;
  (window as any).libraryCollectedCodes = collectedCodes;
  
  return (
    <group position={LIBRARY_POSITION}>
      {/* Library floor - polished wood */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[LIBRARY_SIZE[0], LIBRARY_SIZE[2]]} />
        <meshStandardMaterial color="#1C0F0A" roughness={0.3} />
      </mesh>
      
      {/* Ornate carpet in center */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#8B0000" roughness={0.8} />
      </mesh>
      
      {/* Walls - stone texture feel */}
      {/* Back wall */}
      <mesh position={[0, LIBRARY_SIZE[1] / 2, -LIBRARY_SIZE[2] / 2]} castShadow>
        <boxGeometry args={[LIBRARY_SIZE[0], LIBRARY_SIZE[1], 0.8]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      
      {/* Left wall */}
      <mesh position={[-LIBRARY_SIZE[0] / 2, LIBRARY_SIZE[1] / 2, 0]} castShadow>
        <boxGeometry args={[0.8, LIBRARY_SIZE[1], LIBRARY_SIZE[2]]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      
      {/* Right wall */}
      <mesh position={[LIBRARY_SIZE[0] / 2, LIBRARY_SIZE[1] / 2, 0]} castShadow>
        <boxGeometry args={[0.8, LIBRARY_SIZE[1], LIBRARY_SIZE[2]]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      
      {/* Front wall with grand entrance arch */}
      <mesh position={[-10, LIBRARY_SIZE[1] / 2, LIBRARY_SIZE[2] / 2]} castShadow>
        <boxGeometry args={[10, LIBRARY_SIZE[1], 0.8]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      <mesh position={[10, LIBRARY_SIZE[1] / 2, LIBRARY_SIZE[2] / 2]} castShadow>
        <boxGeometry args={[10, LIBRARY_SIZE[1], 0.8]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      {/* Arch top */}
      <mesh position={[0, LIBRARY_SIZE[1] - 3, LIBRARY_SIZE[2] / 2]} castShadow>
        <boxGeometry args={[10, 6, 0.8]} />
        <meshStandardMaterial color="#2D1F1A" roughness={0.95} />
      </mesh>
      
      {/* Decorative columns at entrance */}
      {[-4, 4].map((x, i) => (
        <group key={i} position={[x, 0, LIBRARY_SIZE[2] / 2 - 0.5]}>
          {/* Column base */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.2, 0.8, 1.2]} />
            <meshStandardMaterial color="#4A3728" roughness={0.7} />
          </mesh>
          {/* Column shaft */}
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[0.4, 0.5, 11, 12]} />
            <meshStandardMaterial color="#5C4033" roughness={0.6} />
          </mesh>
          {/* Column capital */}
          <mesh position={[0, 11.8, 0]}>
            <boxGeometry args={[1.4, 0.6, 1.4]} />
            <meshStandardMaterial color="#4A3728" roughness={0.7} />
          </mesh>
        </group>
      ))}
      
      {/* Vaulted ceiling */}
      <mesh position={[0, LIBRARY_SIZE[1], 0]} receiveShadow>
        <boxGeometry args={[LIBRARY_SIZE[0] + 2, 1, LIBRARY_SIZE[2] + 2]} />
        <meshStandardMaterial color="#1A120E" roughness={0.9} />
      </mesh>
      
      {/* Ceiling beams */}
      {[-8, 0, 8].map((z, i) => (
        <mesh key={i} position={[0, LIBRARY_SIZE[1] - 0.5, z]}>
          <boxGeometry args={[LIBRARY_SIZE[0] - 1, 1, 0.5]} />
          <meshStandardMaterial color="#3D2B1F" roughness={0.8} />
        </mesh>
      ))}
      
      {/* Grand chandelier */}
      <group position={[0, LIBRARY_SIZE[1] - 3, 0]}>
        {/* Chain */}
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 3, 8]} />
          <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Main ring */}
        <mesh>
          <torusGeometry args={[1.5, 0.1, 8, 24]} />
          <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Candle holders */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <group key={i} position={[Math.cos(i * Math.PI / 3) * 1.5, 0, Math.sin(i * Math.PI / 3) * 1.5]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.08, 0.3, 8]} />
              <meshStandardMaterial color="#F5DEB3" emissive="#FFD700" emissiveIntensity={0.3} />
            </mesh>
            <pointLight position={[0, 0.3, 0]} color="#ff9500" intensity={2} distance={6} />
          </group>
        ))}
      </group>
      
      {/* Wall sconces - enhanced */}
      {[[-LIBRARY_SIZE[0] / 2 + 0.5, 8, -6], [-LIBRARY_SIZE[0] / 2 + 0.5, 8, 6], 
        [LIBRARY_SIZE[0] / 2 - 0.5, 8, -6], [LIBRARY_SIZE[0] / 2 - 0.5, 8, 6],
        [-LIBRARY_SIZE[0] / 2 + 0.5, 5, 0], [LIBRARY_SIZE[0] / 2 - 0.5, 5, 0]].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh>
            <boxGeometry args={[0.3, 0.5, 0.3]} />
            <meshStandardMaterial color="#B8860B" metalness={0.7} roughness={0.3} />
          </mesh>
          <pointLight position={[0, 0.3, 0.3]} color="#ff8c00" intensity={15} distance={18} />
        </group>
      ))}
      
      {/* Main ambient light - stronger */}
      <pointLight position={[0, 14, 0]} color="#f5deb3" intensity={80} distance={60} />
      
      {/* Additional fill lights for better visibility */}
      <pointLight position={[-8, 6, 0]} color="#ffd699" intensity={25} distance={20} />
      <pointLight position={[8, 6, 0]} color="#ffd699" intensity={25} distance={20} />
      <pointLight position={[0, 4, 6]} color="#ffcc80" intensity={20} distance={15} />
      
      {/* Large bookshelf - back wall */}
      <group position={[0, 0, -LIBRARY_SIZE[2] / 2 + 2]}>
        {/* Shelf frame */}
        <mesh position={[0, 5, 0]}>
          <boxGeometry args={[20, 10, 2]} />
          <meshStandardMaterial color="#3D2314" roughness={0.85} />
        </mesh>
        {/* Shelf dividers */}
        {[-8, -4, 0, 4, 8].map((x, i) => (
          <mesh key={i} position={[x, 5, 1]}>
            <boxGeometry args={[0.3, 9.5, 0.5]} />
            <meshStandardMaterial color="#2A1810" roughness={0.8} />
          </mesh>
        ))}
        {/* Shelf boards */}
        {[1.5, 3.5, 5.5, 7.5, 9.5].map((y, i) => (
          <mesh key={i} position={[0, y, 1]}>
            <boxGeometry args={[19.5, 0.25, 1.8]} />
            <meshStandardMaterial color="#4A3020" roughness={0.7} />
          </mesh>
        ))}
      </group>
      
      {/* Side bookshelves */}
      {[-1, 1].map((side, sideIdx) => (
        <group key={sideIdx} position={[side * (LIBRARY_SIZE[0] / 2 - 2.5), 0, -3]}>
          <mesh position={[0, 4, 0]}>
            <boxGeometry args={[3, 8, 8]} />
            <meshStandardMaterial color="#3D2314" roughness={0.85} />
          </mesh>
          {/* Shelf boards */}
          {[1.5, 3, 4.5, 6, 7.5].map((y, i) => (
            <mesh key={i} position={[side * 0.3, y, 0]}>
              <boxGeometry args={[2.5, 0.2, 7.5]} />
              <meshStandardMaterial color="#4A3020" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      
      {/* Interactive books */}
      {books.map((book, index) => (
        <Book
          key={index}
          position={book.position}
          rotation={book.rotation}
          bookIndex={index}
          hasCode={book.hasCode}
          code={book.code}
          onInteract={handleBookInteract}
          playerPosition={playerPosition}
          libraryPos={LIBRARY_POSITION}
        />
      ))}
      
      {/* Grand reading desk */}
      <group position={[0, 0, 3]}>
        {/* Desk top */}
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[4, 0.15, 2.5]} />
          <meshStandardMaterial color="#2A1810" roughness={0.5} />
        </mesh>
        {/* Desk legs */}
        {[[-1.7, -1], [-1.7, 1], [1.7, -1], [1.7, 1]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.4, z * 0.9]}>
            <boxGeometry args={[0.2, 0.8, 0.2]} />
            <meshStandardMaterial color="#1C0F0A" roughness={0.6} />
          </mesh>
        ))}
        {/* Desk drawer */}
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[2, 0.3, 1.8]} />
          <meshStandardMaterial color="#2A1810" roughness={0.6} />
        </mesh>
        {/* Drawer handles */}
        <mesh position={[0, 0.6, 1]}>
          <boxGeometry args={[0.4, 0.08, 0.08]} />
          <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      
      {/* Candelabra on desk */}
      <group position={[0, 1.1, 3]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.15, 0.2, 0.3, 8]} />
          <meshStandardMaterial color="#B8860B" metalness={0.7} roughness={0.3} />
        </mesh>
        {[-0.2, 0, 0.2].map((x, i) => (
          <group key={i} position={[x, 0.5, 0]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
              <meshStandardMaterial color="#F5DEB3" emissive="#FFD700" emissiveIntensity={0.2} />
            </mesh>
            <pointLight position={[0, 0.3, 0]} color="#ff9500" intensity={3} distance={6} />
          </group>
        ))}
      </group>
      
      {/* Reading chairs */}
      {[-2.5, 2.5].map((x, i) => (
        <group key={i} position={[x, 0, 5]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1, 0.15, 1]} />
            <meshStandardMaterial color="#8B4513" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.7, -0.4]}>
            <boxGeometry args={[1, 0.8, 0.15]} />
            <meshStandardMaterial color="#8B4513" roughness={0.7} />
          </mesh>
          {/* Cushion */}
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.85, 0.1, 0.85]} />
            <meshStandardMaterial color="#4A0000" roughness={0.9} />
          </mesh>
        </group>
      ))}
      
      {/* The chest - more ornate */}
      <Chest
        position={[0, 0, 8]}
        isUnlocked={isChestUnlocked}
        playerPosition={playerPosition}
        onInteract={handleChestInteract}
        libraryPos={LIBRARY_POSITION}
      />
      
      {/* Library sign above entrance */}
      <mesh position={[0, LIBRARY_SIZE[1] - 1, LIBRARY_SIZE[2] / 2 + 0.5]}>
        <boxGeometry args={[8, 1.5, 0.2]} />
        <meshStandardMaterial color="#1A120E" roughness={0.8} />
      </mesh>
      
      {/* Glowing library marker */}
      <mesh position={[0, LIBRARY_SIZE[1] + 4, 0]}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.9} />
      </mesh>
      <pointLight position={[0, LIBRARY_SIZE[1] + 4, 0]} color="#fbbf24" intensity={10} distance={20} />
    </group>
  );
}
