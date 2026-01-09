import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import * as THREE from 'three';
import { SAFE_SPAWN_ZONE } from '@/types/game.types';

interface InteractiveHumanProps {
  id: string;
  initialPosition: [number, number, number];
  isInfected?: boolean;
}

export function InteractiveHuman({ id, initialPosition, isInfected = false }: InteractiveHumanProps) {
  const meshRef = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(...initialPosition));
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const velocity = useRef(new THREE.Vector3());
  const idleTime = useRef(0);
  const health = useRef(4); // Dies after 4 knife hits
  const isDead = useRef(false);
  
  const lastAttackTime = useRef(0);
  const isAggressive = useRef(false);
  
  const { 
    playerPosition, 
    hostileNPCs, 
    aggressiveNPCs,
    makeNPCHostile, 
    makeNPCAggressive,
    damagePlayer,
    removeHostileNPC,
    isPlaying,
    isPaused,
    isDead: playerDead,
    playTime
  } = useGameStore();
  
  const { currentAct } = useStoryStore();
  
  const isHostile = hostileNPCs.has(id);
  const isAggressiveState = aggressiveNPCs.has(id);
  const catchDistance = 1.5;
  const touchDistance = isInfected ? 4 : 2;
  const aggroDistance = isInfected ? 8 : 5; // Distance to become aggressive
  const baseChaseSpeed = isInfected ? 5 : 4;
  const aggressiveChaseSpeed = isInfected ? 8 : 6; // Faster when aggressive
  const walkSpeed = 1.2;
  const spawnProtectionTime = 8;
  const attackCooldown = 1.5; // Seconds between attacks
  
  // Set random walk target periodically
  useEffect(() => {
    if (isHostile) return;
    
    const setNewTarget = () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 3 + Math.random() * 10;
      
      const newTarget = new THREE.Vector3(
        position.current.x + Math.cos(angle) * distance,
        0,
        position.current.z + Math.sin(angle) * distance
      );
      
      const distFromCenter = newTarget.length();
      if (distFromCenter < SAFE_SPAWN_ZONE.radius && playTime < 60) {
        newTarget.normalize().multiplyScalar(SAFE_SPAWN_ZONE.radius + 5);
      }
      
      const maxDist = 65;
      if (distFromCenter > maxDist) {
        newTarget.normalize().multiplyScalar(maxDist - 5);
      }
      
      walkTarget.current = newTarget;
    };
    
    setNewTarget();
    const interval = setInterval(setNewTarget, 4000 + Math.random() * 6000);
    return () => clearInterval(interval);
  }, [isHostile, playTime]);
  
  // Expose method to take damage
  const takeDamage = () => {
    health.current -= 1;
    if (health.current <= 0) {
      isDead.current = true;
      removeHostileNPC(id);
    }
  };
  
  // Store takeDamage in a ref accessible globally
  useEffect(() => {
    (window as any)[`npc_${id}_damage`] = takeDamage;
    return () => {
      delete (window as any)[`npc_${id}_damage`];
    };
  }, [id]);
  
  useFrame((state, delta) => {
    if (!meshRef.current || !isPlaying || isPaused || playerDead || isDead.current) return;
    
    const playerPos = new THREE.Vector3(playerPosition[0], 0, playerPosition[2]);
    const myPos = new THREE.Vector3(position.current.x, 0, position.current.z);
    const distanceToPlayer = myPos.distanceTo(playerPos);
    
    // Check if player is close enough to trigger aggression
    if (!isHostile && !isAggressiveState && playTime > spawnProtectionTime) {
      const triggerDistance = currentAct === 'act1_arrival' ? aggroDistance * 0.5 : aggroDistance;
      if (distanceToPlayer < triggerDistance) {
        makeNPCAggressive(id);
        isAggressive.current = true;
      }
    }
    
    // Check if aggressive NPC should become hostile (closer range)
    if (isAggressiveState && !isHostile && playTime > spawnProtectionTime) {
      const hostileTrigger = currentAct === 'act1_arrival' ? touchDistance * 0.5 : touchDistance;
      if (distanceToPlayer < hostileTrigger) {
        makeNPCHostile(id);
      }
    }
    
    // Chase logic - use faster speed when aggressive/hostile
    const currentChaseSpeed = isAggressiveState || isHostile ? aggressiveChaseSpeed : baseChaseSpeed;
    
    if (isHostile || isAggressiveState) {
      const direction = playerPos.clone().sub(myPos).normalize();
      velocity.current.lerp(direction.multiplyScalar(currentChaseSpeed), 0.15);
      
      // Attack player when close enough (25% damage)
      if (distanceToPlayer < catchDistance) {
        const now = state.clock.elapsedTime;
        if (now - lastAttackTime.current > attackCooldown) {
          damagePlayer(25);
          lastAttackTime.current = now;
        }
      }
    } else if (walkTarget.current) {
      const toTarget = walkTarget.current.clone().sub(myPos);
      const distToTarget = toTarget.length();
      
      if (distToTarget > 1.5) {
        idleTime.current = 0;
        const direction = toTarget.normalize();
        velocity.current.lerp(direction.multiplyScalar(walkSpeed), 0.08);
      } else {
        idleTime.current += delta;
        velocity.current.lerp(new THREE.Vector3(0, 0, 0), 0.15);
      }
    }
    
    // Apply velocity
    const newPos = position.current.clone().add(velocity.current.clone().multiplyScalar(delta));
    
    const maxDistance = 70;
    if (newPos.length() < maxDistance) {
      position.current.copy(newPos);
    } else {
      const toCenter = new THREE.Vector3(-newPos.x, 0, -newPos.z).normalize();
      velocity.current.lerp(toCenter.multiplyScalar(walkSpeed), 0.1);
    }
    
    meshRef.current.position.set(position.current.x, 0, position.current.z);
    
    if (velocity.current.length() > 0.3) {
      const targetAngle = Math.atan2(velocity.current.x, velocity.current.z);
      const currentAngle = meshRef.current.rotation.y;
      const angleDiff = targetAngle - currentAngle;
      meshRef.current.rotation.y += angleDiff * 0.1;
    }
    
    const bobSpeed = isHostile ? 14 : 6;
    const bobAmount = isHostile ? 0.08 : 0.02;
    const isMoving = velocity.current.length() > 0.2;
    
    if (isMoving) {
      meshRef.current.position.y = Math.abs(Math.sin(state.clock.elapsedTime * bobSpeed)) * bobAmount;
    } else {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.01;
    }
  });
  
  if (isDead.current) return null;
  
  // Determine colors based on state
  const bodyColor = isHostile ? '#ef4444' : (isInfected ? '#6b7280' : '#374151');
  const headColor = isHostile ? '#dc2626' : (isInfected ? '#9ca3af' : '#9ca3af');
  const emissive = isHostile ? '#7f1d1d' : '#000000';
  const emissiveIntensity = isHostile ? 0.5 : 0;
  
  return (
    <group ref={meshRef} position={initialPosition}>
      {/* Body */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial 
          color={bodyColor} 
          roughness={0.8}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial 
          color={headColor} 
          roughness={0.7}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      
      {/* Arms for hostile (raised aggressively) */}
      {isHostile && (
        <>
          <mesh position={[0.4, 1.2, 0.3]} rotation={[0.8, 0, 0.3]}>
            <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#7f1d1d" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[-0.4, 1.2, 0.3]} rotation={[0.8, 0, -0.3]}>
            <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#7f1d1d" emissiveIntensity={0.5} />
          </mesh>
        </>
      )}
      
      {/* Normal arms when not hostile */}
      {!isHostile && (
        <>
          <mesh position={[0.4, 0.9, 0]} rotation={[0, 0, 0.15]}>
            <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
            <meshStandardMaterial color={bodyColor} roughness={0.8} />
          </mesh>
          <mesh position={[-0.4, 0.9, 0]} rotation={[0, 0, -0.15]}>
            <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
            <meshStandardMaterial color={bodyColor} roughness={0.8} />
          </mesh>
        </>
      )}
    </group>
  );
}
