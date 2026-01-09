import { useEffect } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { useStoryStore } from '@/stores/storyStore';
import { Crosshair } from './Crosshair';
import { Compass } from './Compass';
import { ObjectiveDisplay } from './ObjectiveDisplay';
import { GameMap } from './GameMap';
import { GameMenu } from './GameMenu';
import { TooltipDisplay } from './TooltipDisplay';
import { DialogueBox } from './DialogueBox';
import { CompanionStatus } from './CompanionStatus';
import { FlashbackOverlay } from './FlashbackOverlay';
import { ActIndicator } from './ActIndicator';
import { Hotbar } from './Hotbar';
import { AttackOverlay } from './AttackOverlay';
import { DamageOverlay } from './DamageOverlay';
import { JumpscareOverlay } from './JumpscareOverlay';
import { LibraryCodeDisplay } from './LibraryCodeDisplay';

export function GameHUD() {
  const { 
    toggleMap, 
    toggleMenu, 
    isPlaying, 
    isPaused,
    updatePlayTime,
    phase,
  } = useGameStore();
  
  const { updatePlayTime: updateStoryTime, showingFlashback } = useStoryStore();
  
  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isPlaying || showingFlashback) return;
      
      switch (event.code) {
        case 'KeyM':
          if (!isPaused) {
            toggleMap();
          }
          break;
        case 'Escape':
          toggleMenu();
          break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isPaused, toggleMap, toggleMenu, showingFlashback]);
  
  // Game timer - updates both game store and story store
  useEffect(() => {
    if (!isPlaying || isPaused) return;
    
    const interval = setInterval(() => {
      updatePlayTime(0.1);
      updateStoryTime(0.1);
    }, 100);
    
    return () => clearInterval(interval);
  }, [isPlaying, isPaused, updatePlayTime, updateStoryTime]);
  
  if (!isPlaying) return null;
  
  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Always-visible HUD elements */}
      <Crosshair />
      <Compass />
      <ObjectiveDisplay />
      <TooltipDisplay />
      <CompanionStatus />
      <ActIndicator />
      
      {/* Combat overlays */}
      <AttackOverlay />
      <DamageOverlay />
      
      {/* Library puzzle UI */}
      <JumpscareOverlay />
      <LibraryCodeDisplay />
      
      {/* Dialogue overlay */}
      <DialogueBox />
      
      {/* Hotbar */}
      <Hotbar />
      
      {/* Modal overlays (pointer-events-auto applied within) */}
      <div className="pointer-events-auto">
        <GameMap />
        <GameMenu />
      </div>
      
      {/* Flashback sequence */}
      {showingFlashback && <FlashbackOverlay />}
    </div>
  );
}
