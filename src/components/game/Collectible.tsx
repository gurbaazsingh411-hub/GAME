import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import * as THREE from 'three';
import type { InventoryItem } from '@/types/game.types';

interface CollectibleProps {
  id: string;
  position: [number, number, number];
  type: 'weapon' | 'medicine' | 'key' | 'document';
  item: InventoryItem;
  pickupRadius?: number;
}

export function Collectible({ 
  id, 
  position, 
  type, 
  item,
  pickupRadius = 2.5
}: CollectibleProps) {
  const meshRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [collected, setCollected] = useState(false);
  const { playerPosition, isPlaying, isPaused } = useGameStore();
  const { addItem, inventory, showDialogue, completeObjective } = useStoryStore();
  
  useFrame((state) => {
    if (!meshRef.current || collected || !isPlaying || isPaused) return;
    
    // Floating animation
    meshRef.current.position.y = position[1] + 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    
    // Glow pulse
    if (glowRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
      glowRef.current.scale.set(scale, scale, scale);
    }
    
    // Check distance to player for pickup
    const playerPos = new THREE.Vector3(playerPosition[0], playerPosition[1], playerPosition[2]);
    const itemPos = new THREE.Vector3(position[0], position[1], position[2]);
    const distance = playerPos.distanceTo(itemPos);
    
    if (distance < pickupRadius) {
      // Collect the item
      const alreadyHas = inventory.some(i => i.id === item.id);
      if (!alreadyHas) {
        setCollected(true);
        addItem(item);
        
        // Show pickup message
        showDialogue(`Picked up: ${item.name}`, "You");
        
        // Complete related objectives
        if (item.id === 'knife' || item.id === 'pipe') {
          completeObjective('find_weapon', 'get_weapon');
        }
        if (item.id === 'food_item') {
          completeObjective('search_apartment', 'find_food');
        }
        if (item.id === 'medicine') {
          completeObjective('reach_pharmacy', 'steal_medicine');
        }
        if (item.id === 'firearm') {
          completeObjective('administer_medicine', 'find_firearm');
        }
        if (item.id === 'doctors_letter') {
          completeObjective('reach_hospital', 'find_letter');
        }
        
        // Hide dialogue after a moment
        setTimeout(() => {
          useStoryStore.getState().hideDialogue();
        }, 2000);
      }
    }
  });
  
  if (collected) return null;
  
  // Different appearances based on type
  const getItemVisuals = () => {
    switch (type) {
      case 'weapon':
        if (item.id === 'knife') {
          return {
            geometry: <boxGeometry args={[0.1, 0.5, 0.05]} />,
            color: '#94a3b8',
            emissive: '#3b82f6',
            glowColor: '#60a5fa'
          };
        } else if (item.id === 'pipe') {
          return {
            geometry: <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />,
            color: '#6b7280',
            emissive: '#3b82f6',
            glowColor: '#60a5fa'
          };
        } else if (item.id === 'firearm') {
          return {
            geometry: <boxGeometry args={[0.15, 0.25, 0.4]} />,
            color: '#1f2937',
            emissive: '#dc2626',
            glowColor: '#f87171'
          };
        }
        return {
          geometry: <boxGeometry args={[0.2, 0.4, 0.1]} />,
          color: '#4b5563',
          emissive: '#3b82f6',
          glowColor: '#60a5fa'
        };
        
      case 'medicine':
        return {
          geometry: <boxGeometry args={[0.3, 0.2, 0.15]} />,
          color: '#ffffff',
          emissive: '#22c55e',
          glowColor: '#4ade80'
        };
        
      case 'document':
        return {
          geometry: <boxGeometry args={[0.3, 0.01, 0.4]} />,
          color: '#fef3c7',
          emissive: '#eab308',
          glowColor: '#facc15'
        };
        
      case 'key':
        return {
          geometry: <boxGeometry args={[0.15, 0.05, 0.3]} />,
          color: '#d4af37',
          emissive: '#f59e0b',
          glowColor: '#fbbf24'
        };
        
      default:
        return {
          geometry: <sphereGeometry args={[0.2, 16, 16]} />,
          color: '#6b7280',
          emissive: '#6366f1',
          glowColor: '#818cf8'
        };
    }
  };
  
  const visuals = getItemVisuals();
  
  return (
    <group ref={meshRef} position={[position[0], position[1] + 0.5, position[2]]}>
      {/* Main item mesh */}
      <mesh castShadow>
        {visuals.geometry}
        <meshStandardMaterial 
          color={visuals.color}
          emissive={visuals.emissive}
          emissiveIntensity={0.5}
          metalness={type === 'weapon' ? 0.8 : 0.2}
          roughness={type === 'weapon' ? 0.3 : 0.7}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial 
          color={visuals.glowColor}
          transparent
          opacity={0.15}
        />
      </mesh>
      
      {/* Point light for visibility */}
      <pointLight 
        color={visuals.glowColor}
        intensity={2}
        distance={8}
        decay={2}
      />
      
      {/* Food-specific: add cross for medicine */}
      {type === 'medicine' && (
        <>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[0.15, 0.02, 0.05]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[0.05, 0.02, 0.15]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </>
      )}
      
      {/* Document seal for letter */}
      {item.id === 'doctors_letter' && (
        <mesh position={[0, 0.02, 0.1]}>
          <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
      )}
    </group>
  );
}

// Component to manage all collectibles in the scene
export function Collectibles() {
  const { currentAct, inventory } = useStoryStore();
  
  // Define collectibles based on story progression
  const collectibles: CollectibleProps[] = [];
  
  // Act 1 collectibles - near spawn area
  if (currentAct === 'act1_arrival') {
    // Melee weapons
    if (!inventory.some(i => i.id === 'knife')) {
      collectibles.push({
        id: 'knife_1',
        position: [15, 0, 10],
        type: 'weapon',
        item: {
          id: 'knife',
          name: 'Kitchen Knife',
          type: 'weapon',
          description: 'A rusty but sharp kitchen knife.',
          icon: '🔪'
        }
      });
    }
    
    if (!inventory.some(i => i.id === 'pipe')) {
      collectibles.push({
        id: 'pipe_1',
        position: [-12, 0, 18],
        type: 'weapon',
        item: {
          id: 'pipe',
          name: 'Lead Pipe',
          type: 'weapon',
          description: 'Heavy pipe, good for self-defense.',
          icon: '🔧'
        }
      });
    }
    
    // Food near apartment
    if (!inventory.some(i => i.id === 'food_item')) {
      collectibles.push({
        id: 'food_1',
        position: [32, 0, 22],
        type: 'key', // Using key type for food visual
        item: {
          id: 'food_item',
          name: 'Canned Food',
          type: 'key',
          description: 'A sealed can of beans. Still edible.',
          icon: '🥫'
        }
      });
    }
  }
  
  // Act 2 collectibles - medicine at pharmacy
  if (currentAct === 'act2_infection' || currentAct === 'act1_arrival') {
    if (!inventory.some(i => i.id === 'medicine')) {
      collectibles.push({
        id: 'medicine_1',
        position: [-38, 0, 28],
        type: 'medicine',
        item: {
          id: 'medicine',
          name: 'Antibiotics',
          type: 'medicine',
          description: 'A bottle of antibiotics. Might help with the infection.',
          icon: '💊'
        }
      });
    }
  }
  
  // Act 4 collectibles - firearm
  if (currentAct === 'act4_false_hope' || currentAct === 'act3_flashback' || currentAct === 'act2_infection') {
    if (!inventory.some(i => i.id === 'firearm')) {
      collectibles.push({
        id: 'firearm_1',
        position: [-28, 0, -32],
        type: 'weapon',
        item: {
          id: 'firearm',
          name: 'Pistol',
          type: 'weapon',
          description: 'A handgun with 6 rounds. Use wisely.',
          icon: '🔫'
        }
      });
    }
  }
  
  // Act 5 collectibles - doctor's letter at hospital
  if (currentAct === 'act5_truth' || currentAct === 'act4_false_hope') {
    if (!inventory.some(i => i.id === 'doctors_letter')) {
      collectibles.push({
        id: 'letter_1',
        position: [48, 0, -43],
        type: 'document',
        item: {
          id: 'doctors_letter',
          name: "Doctor's Letter",
          type: 'document',
          description: '"There is no cure. The infection adapts. If you can read this — get away from the city. Do not come back."',
          icon: '📜'
        }
      });
    }
  }
  
  // Bandages scattered around the map for healing
  if (!inventory.some(i => i.id === 'bandages')) {
    collectibles.push({
      id: 'bandages_1',
      position: [25, 0, -15],
      type: 'medicine',
      item: {
        id: 'bandages',
        name: 'Bandages',
        type: 'medicine',
        description: 'Clean bandages for wounds. Heals 20% health.',
        icon: '🩹'
      }
    });
  }
  
  // Add more bandages at different locations
  if (!inventory.some(i => i.id === 'bandages_2')) {
    collectibles.push({
      id: 'bandages_2',
      position: [-20, 0, 25],
      type: 'medicine',
      item: {
        id: 'bandages_2',
        name: 'Bandages',
        type: 'medicine',
        description: 'Clean bandages for wounds. Heals 20% health.',
        icon: '🩹'
      }
    });
  }
  
  if (!inventory.some(i => i.id === 'bandages_3')) {
    collectibles.push({
      id: 'bandages_3',
      position: [40, 0, 35],
      type: 'medicine',
      item: {
        id: 'bandages_3',
        name: 'Bandages',
        type: 'medicine',
        description: 'Clean bandages for wounds. Heals 20% health.',
        icon: '🩹'
      }
    });
  }
  
  return (
    <>
      {collectibles.map(collectible => (
        <Collectible key={collectible.id} {...collectible} />
      ))}
    </>
  );
}
