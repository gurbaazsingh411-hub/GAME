import { useRef, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { useGameStore } from '@/stores/gameStore';
import * as THREE from 'three';

interface FirstPersonControllerProps {
  onBoundaryHit?: () => void;
}

export function FirstPersonController({ onBoundaryHit }: FirstPersonControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const moveState = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  });
  
  const { 
    isPlaying, 
    isPaused, 
    worldState,
    setSprinting,
    triggerObsession,
    setPlayerPosition,
  } = useGameStore();
  
  // Boundary detection removed - open world
  
  // Handle keyboard input
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (isPaused) return;
    
    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        moveState.current.forward = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        moveState.current.backward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        moveState.current.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        moveState.current.right = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        moveState.current.sprint = true;
        setSprinting(true);
        break;
    }
  }, [isPaused, setSprinting]);
  
  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    switch (event.code) {
      case 'KeyW':
      case 'ArrowUp':
        moveState.current.forward = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        moveState.current.backward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        moveState.current.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        moveState.current.right = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        moveState.current.sprint = false;
        setSprinting(false);
        break;
    }
  }, [setSprinting]);
  
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
  
  // Set initial camera position
  useEffect(() => {
    camera.position.set(0, 1.7, 0);
    camera.rotation.set(0, 0, 0);
  }, [camera]);
  
  // Update FOV based on world state
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 75 + worldState.fovAdjustment;
      camera.updateProjectionMatrix();
    }
  }, [camera, worldState.fovAdjustment]);
  
  useFrame((state, delta) => {
    if (!isPlaying || isPaused) return;
    
    const moveSpeed = moveState.current.sprint ? 12 : 6;
    const dampingFactor = 10;
    
    // Calculate movement direction
    direction.current.set(0, 0, 0);
    
    if (moveState.current.forward) direction.current.z -= 1;
    if (moveState.current.backward) direction.current.z += 1;
    if (moveState.current.left) direction.current.x -= 1;
    if (moveState.current.right) direction.current.x += 1;
    
    direction.current.normalize();
    
    // Apply camera rotation to movement direction
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();
    
    const sideDirection = new THREE.Vector3();
    sideDirection.crossVectors(camera.up, cameraDirection).normalize();
    
    const moveVector = new THREE.Vector3();
    moveVector.addScaledVector(cameraDirection, -direction.current.z);
    moveVector.addScaledVector(sideDirection, direction.current.x);
    
    // Apply velocity
    velocity.current.lerp(
      moveVector.multiplyScalar(moveSpeed),
      1 - Math.exp(-dampingFactor * delta)
    );
    
    // Update position
    camera.position.add(velocity.current.clone().multiplyScalar(delta));
    
    // Keep player at eye height
    camera.position.y = 1.7;
    
    // Head bob when moving
    const isMoving = velocity.current.length() > 0.1;
    if (isMoving) {
      const bobAmount = 0.02;
      const bobSpeed = moveState.current.sprint ? 12 : 8;
      camera.position.y += Math.sin(state.clock.elapsedTime * bobSpeed) * bobAmount;
    }
    
    // Update player position in store
    setPlayerPosition([camera.position.x, camera.position.y, camera.position.z]);
    
    // Standing still decreases obsession
    if (velocity.current.length() < 0.1) {
      triggerObsession('standing_still', delta * 0.5);
    } else if (!moveState.current.sprint) {
      triggerObsession('calm_walking', delta * 0.3);
    }
  });
  
  return (
    <PointerLockControls 
      ref={controlsRef}
      makeDefault
    />
  );
}
