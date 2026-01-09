import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/stores/gameStore';
import * as THREE from 'three';
import { SAFE_SPAWN_ZONE } from '@/types/game.types';

interface CarProps {
  id: string;
  roadAxis: 'x' | 'z';
  roadPosition: number;
  startPosition: number;
  direction: 1 | -1;
  color: string;
  speed: number;
}

export function Car({ id, roadAxis, roadPosition, startPosition, direction, color, speed }: CarProps) {
  const meshRef = useRef<THREE.Group>(null);
  const positionOnRoad = useRef(startPosition);
  const wheelRotation = useRef(0);
  
  const { 
    playerPosition, 
    killPlayer,
    isPlaying,
    isPaused,
    isDead,
    playTime
  } = useGameStore();
  
  const killDistance = 1.8;
  const roadLength = 160;
  const spawnProtectionTime = 5;
  
  useFrame((_, delta) => {
    if (!meshRef.current || !isPlaying || isPaused || isDead) return;
    
    // Move car along road using ref (no re-render)
    positionOnRoad.current += direction * speed * delta;
    
    // Wrap around when reaching end
    if (positionOnRoad.current > roadLength / 2) positionOnRoad.current = -roadLength / 2;
    if (positionOnRoad.current < -roadLength / 2) positionOnRoad.current = roadLength / 2;
    
    // Calculate world position
    const worldX = roadAxis === 'x' ? positionOnRoad.current : roadPosition;
    const worldZ = roadAxis === 'z' ? positionOnRoad.current : roadPosition;
    
    meshRef.current.position.set(worldX, 0.5, worldZ);
    meshRef.current.rotation.y = roadAxis === 'x' 
      ? (direction > 0 ? 0 : Math.PI) 
      : (direction > 0 ? Math.PI / 2 : -Math.PI / 2);
    
    // Update wheel rotation
    wheelRotation.current += speed * delta * 2;
    
    // Check collision with player (only after spawn protection)
    if (playTime > spawnProtectionTime) {
      const playerPos = new THREE.Vector3(playerPosition[0], 0, playerPosition[2]);
      const carPos = new THREE.Vector3(worldX, 0, worldZ);
      const distance = playerPos.distanceTo(carPos);
      
      if (distance < killDistance) {
        killPlayer('Hit by a car');
      }
    }
  });
  
  return (
    <group ref={meshRef}>
      {/* Car body */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[4, 0.8, 2]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.4} />
      </mesh>
      
      {/* Car top */}
      <mesh position={[0.3, 0.9, 0]} castShadow>
        <boxGeometry args={[2, 0.6, 1.8]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.4} />
      </mesh>
      
      {/* Windows */}
      <mesh position={[0.3, 0.9, 0.91]}>
        <boxGeometry args={[1.8, 0.4, 0.02]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0.3, 0.9, -0.91]}>
        <boxGeometry args={[1.8, 0.4, 0.02]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.3} metalness={0.8} />
      </mesh>
      
      {/* Headlights */}
      <mesh position={[2, 0.3, 0.6]}>
        <boxGeometry args={[0.1, 0.2, 0.3]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <mesh position={[2, 0.3, -0.6]}>
        <boxGeometry args={[0.1, 0.2, 0.3]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      
      {/* Taillights */}
      <mesh position={[-2, 0.3, 0.6]}>
        <boxGeometry args={[0.1, 0.2, 0.3]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh position={[-2, 0.3, -0.6]}>
        <boxGeometry args={[0.1, 0.2, 0.3]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      
      {/* Wheels */}
      {[
        [1.3, -0.1, 1.1],
        [1.3, -0.1, -1.1],
        [-1.3, -0.1, 1.1],
        [-1.3, -0.1, -1.1],
      ].map((pos, i) => (
        <mesh 
          key={i} 
          position={pos as [number, number, number]}
          rotation={[wheelRotation.current, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
          <meshStandardMaterial color="#1f2937" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// Generate multiple cars for roads - avoiding spawn area
export function Cars() {
  const cars = useMemo(() => {
    const carColors = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04', '#7c3aed', '#0891b2', '#1f2937', '#f8fafc'];
    const carData: CarProps[] = [];
    const safeRadius = SAFE_SPAWN_ZONE.radius + 10; // Extra buffer
    
    // Roads at Z = 40, Z = -40 (skip center road for safety)
    // X roads at positions away from spawn
    const roads = [
      { axis: 'x' as const, position: 40 },
      { axis: 'x' as const, position: -40 },
      { axis: 'z' as const, position: 40 },
      { axis: 'z' as const, position: -40 },
    ];
    
    roads.forEach((road, roadIndex) => {
      // 2-3 cars per road
      const numCars = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < numCars; i++) {
        // Start cars away from center
        let startPos = -60 + Math.random() * 120;
        
        // Ensure cars don't start near spawn area
        if (Math.abs(startPos) < safeRadius) {
          startPos = startPos > 0 ? safeRadius + 10 : -safeRadius - 10;
        }
        
        carData.push({
          id: `car_${roadIndex}_${i}`,
          roadAxis: road.axis,
          roadPosition: road.position,
          startPosition: startPos,
          direction: Math.random() > 0.5 ? 1 : -1,
          color: carColors[Math.floor(Math.random() * carColors.length)],
          speed: 6 + Math.random() * 8, // Slightly slower, more realistic speeds
        });
      }
    });
    
    return carData;
  }, []);
  
  return (
    <>
      {cars.map((car) => (
        <Car key={car.id} {...car} />
      ))}
    </>
  );
}
