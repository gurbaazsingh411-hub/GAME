import { create } from 'zustand';
import type { GamePhase, ObsessionTrigger, UIDistortion, WorldState } from '@/types/game.types';

interface GameStore {
  // Game State
  isPlaying: boolean;
  isPaused: boolean;
  isDead: boolean;
  deathCause: string | null;
  playTime: number;
  phase: GamePhase;
  hasReachedEnding: boolean;
  
  // UI State
  mapOpen: boolean;
  menuOpen: boolean;
  lastMapOpen: number;
  
  // Obsession State (hidden from player)
  obsession: number;
  acceptanceTimer: number;
  actionHistory: string[];
  
  // Player State
  playerPosition: [number, number, number];
  playerHealth: number;
  isSprinting: boolean;
  
  // Combat State
  isAttacking: boolean;
  lastHitTime: number;
  lastDamageTime: number;
  
  // Hostile NPCs
  hostileNPCs: Set<string>;
  aggressiveNPCs: Set<string>;
  
  // Selected hotbar slot
  selectedSlot: number;
  
  // World State
  worldState: WorldState;
  uiDistortion: UIDistortion;
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  killPlayer: (cause: string) => void;
  updatePlayTime: (delta: number) => void;
  
  toggleMap: () => void;
  toggleMenu: () => void;
  
  triggerObsession: (trigger: ObsessionTrigger, intensity?: number) => void;
  updateObsession: (delta: number) => void;
  
  setPlayerPosition: (pos: [number, number, number]) => void;
  setSprinting: (sprinting: boolean) => void;
  makeNPCHostile: (id: string) => void;
  makeNPCAggressive: (id: string) => void;
  removeHostileNPC: (id: string) => void;
  setSelectedSlot: (slot: number) => void;
  attackWithWeapon: () => void;
  damagePlayer: (amount: number) => void;
  healPlayer: (amount: number) => void;
  useBandage: () => void;
  
  calculateWorldState: () => void;
  calculateUIDistortion: () => void;
  calculatePhase: () => void;
}

const getPhaseFromPlayTime = (playTime: number, obsession: number): GamePhase => {
  if (playTime < 90) return 'arrival';
  if (playTime < 180) return 'first_suspicion';
  if (playTime < 300) return 'confusion';
  if (playTime < 450) return 'denial';
  if (obsession > 70 || playTime < 600) return 'obsession_peak';
  if (playTime < 750) return 'city_pushback';
  if (playTime < 870) return 'fracture';
  if (obsession < 30) return 'recognition';
  if (obsession < 20) return 'acceptance';
  return 'ending';
};

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial State
  isPlaying: false,
  isPaused: false,
  isDead: false,
  deathCause: null,
  playTime: 0,
  phase: 'arrival',
  hasReachedEnding: false,
  
  mapOpen: false,
  menuOpen: false,
  lastMapOpen: 0,
  
  obsession: 0,
  acceptanceTimer: 0,
  actionHistory: [],
  
  playerPosition: [0, 0, 0],
  playerHealth: 100,
  isSprinting: false,
  
  // Combat State
  isAttacking: false,
  lastHitTime: 0,
  lastDamageTime: 0,
  
  hostileNPCs: new Set<string>(),
  aggressiveNPCs: new Set<string>(),
  
  selectedSlot: 0,
  
  worldState: {
    fogDensity: 0.015,
    fovAdjustment: 0,
    crowdDensity: 1,
    echoLevel: 0,
    colorSaturation: 1,
    timeOfDay: 'dusk',
    chaosLevel: 0,
  },
  
  uiDistortion: {
    mapRotation: 0,
    compassDrift: 0,
    menuShuffle: false,
    tooltipLies: false,
    objectivesVisible: true,
  },
  
  // Actions
  startGame: () => set({ 
    isPlaying: true, 
    isPaused: false, 
    isDead: false,
    deathCause: null,
    playTime: 0, 
    obsession: 0,
    playerHealth: 100,
    hostileNPCs: new Set<string>(),
    aggressiveNPCs: new Set<string>(),
    isAttacking: false,
    lastHitTime: 0,
    lastDamageTime: 0,
  }),
  
  restartGame: () => set({
    isPlaying: true,
    isPaused: false,
    isDead: false,
    deathCause: null,
    playTime: 0,
    obsession: 0,
    playerHealth: 100,
    playerPosition: [0, 1.7, 0],
    hostileNPCs: new Set<string>(),
    aggressiveNPCs: new Set<string>(),
    isAttacking: false,
    lastHitTime: 0,
    lastDamageTime: 0,
  }),
  
  killPlayer: (cause) => set({ 
    isDead: true, 
    deathCause: cause,
    isPaused: true 
  }),
  
  pauseGame: () => set({ isPaused: true }),
  
  resumeGame: () => set({ isPaused: false, menuOpen: false }),
  
  updatePlayTime: (delta) => {
    const state = get();
    if (!state.isPlaying || state.isPaused) return;
    
    const newPlayTime = state.playTime + delta;
    set({ playTime: newPlayTime });
    
    // Update phase based on time and obsession
    get().calculatePhase();
    get().calculateWorldState();
    get().calculateUIDistortion();
    
    // Natural obsession decay when calm
    if (!state.isSprinting && !state.mapOpen) {
      get().updateObsession(-0.5 * delta);
    }
    
    // Acceptance timer
    if (state.obsession < 20) {
      const newTimer = state.acceptanceTimer + delta;
      if (newTimer >= 90) {
        set({ phase: 'ending', hasReachedEnding: true });
      }
      set({ acceptanceTimer: newTimer });
    } else {
      set({ acceptanceTimer: 0 });
    }
  },
  
  toggleMap: () => {
    const state = get();
    const now = Date.now();
    
    if (!state.mapOpen) {
      // Opening map
      const timeSinceLastOpen = (now - state.lastMapOpen) / 1000;
      if (timeSinceLastOpen < 30) {
        get().triggerObsession('map_open', 5);
      }
      set({ mapOpen: true, lastMapOpen: now });
    } else {
      set({ mapOpen: false });
    }
  },
  
  toggleMenu: () => set((state) => ({ 
    menuOpen: !state.menuOpen, 
    isPaused: !state.menuOpen 
  })),
  
  triggerObsession: (trigger, intensity = 1) => {
    const state = get();
    let change = 0;
    
    switch (trigger) {
      case 'boundary_attempt':
        change = 15 * intensity;
        break;
      case 'map_open':
        change = 5 * intensity;
        break;
      case 'sprint_to_boundary':
        change = 3 * intensity;
        break;
      case 'route_retrace':
        change = 10 * intensity;
        break;
      case 'find_exit_dialogue':
        change = 8 * intensity;
        break;
      case 'standing_still':
        change = -2 * intensity;
        break;
      case 'calm_walking':
        change = -1 * intensity;
        break;
      case 'map_avoidance':
        change = -15 * intensity;
        break;
      case 'accept_statement':
        change = -5 * intensity;
        break;
      case 'explore_new':
        change = -3 * intensity;
        break;
    }
    
    const newObsession = Math.max(0, Math.min(100, state.obsession + change));
    set({ 
      obsession: newObsession,
      actionHistory: [...state.actionHistory.slice(-20), trigger]
    });
    
    get().calculateWorldState();
    get().calculateUIDistortion();
  },
  
  updateObsession: (delta) => {
    const state = get();
    const newObsession = Math.max(0, Math.min(100, state.obsession + delta));
    set({ obsession: newObsession });
  },
  
  setPlayerPosition: (pos) => set({ playerPosition: pos }),
  
  setSprinting: (sprinting) => set({ isSprinting: sprinting }),
  
  makeNPCHostile: (id) => {
    const state = get();
    const newHostile = new Set(state.hostileNPCs);
    newHostile.add(id);
    set({ hostileNPCs: newHostile });
  },
  
  makeNPCAggressive: (id) => {
    const state = get();
    const newAggressive = new Set(state.aggressiveNPCs);
    newAggressive.add(id);
    set({ aggressiveNPCs: newAggressive });
  },
  
  removeHostileNPC: (id) => {
    const state = get();
    const newHostile = new Set(state.hostileNPCs);
    newHostile.delete(id);
    const newAggressive = new Set(state.aggressiveNPCs);
    newAggressive.delete(id);
    set({ hostileNPCs: newHostile, aggressiveNPCs: newAggressive });
  },
  
  setSelectedSlot: (slot) => set({ selectedSlot: slot }),
  
  attackWithWeapon: () => {
    const state = get();
    const { inventory } = require('@/stores/storyStore').useStoryStore.getState();
    const selectedItem = inventory[state.selectedSlot];
    
    if (!selectedItem || selectedItem.type !== 'weapon') return;
    
    // Trigger attack animation
    set({ isAttacking: true });
    setTimeout(() => set({ isAttacking: false }), 300);
    
    // Find nearby hostile NPCs and damage them
    let hitSomething = false;
    state.hostileNPCs.forEach((npcId) => {
      const damageFunc = (window as any)[`npc_${npcId}_damage`];
      if (damageFunc) {
        damageFunc();
        hitSomething = true;
      }
    });
    
    // Trigger hit indicator if we hit something
    if (hitSomething) {
      set({ lastHitTime: Date.now() });
    }
  },
  
  damagePlayer: (amount) => {
    const state = get();
    const newHealth = Math.max(0, state.playerHealth - amount);
    set({ playerHealth: newHealth, lastDamageTime: Date.now() });
    
    if (newHealth <= 0) {
      get().killPlayer('Killed by the infected');
    }
  },
  
  healPlayer: (amount) => {
    const state = get();
    const newHealth = Math.min(100, state.playerHealth + amount);
    set({ playerHealth: newHealth });
  },
  
  useBandage: () => {
    const state = get();
    const { inventory, removeItem, showDialogue, hideDialogue } = require('@/stores/storyStore').useStoryStore.getState();
    const selectedItem = inventory[state.selectedSlot];
    
    // Check for bandages (any variant)
    if (!selectedItem || !selectedItem.id.includes('bandage')) return;
    
    // Heal 20% health
    get().healPlayer(20);
    removeItem(selectedItem.id);
    
    // Show feedback
    showDialogue('Used bandages. Health restored.', 'You');
    setTimeout(() => hideDialogue(), 2000);
  },
  
  calculateWorldState: () => {
    const { obsession } = get();
    
    // Fog increases with obsession
    const fogDensity = 0.015 + (obsession * 0.0005);
    
    // FOV decreases with obsession
    const fovAdjustment = -(obsession * 0.05);
    
    // Crowds thin out
    const crowdDensity = Math.max(0.2, 1 - (obsession * 0.008));
    
    // Echo increases
    const echoLevel = obsession * 0.01;
    
    // Color desaturates
    const colorSaturation = Math.max(0.5, 1 - (obsession * 0.005));
    
    set({
      worldState: {
        fogDensity,
        fovAdjustment,
        crowdDensity,
        echoLevel,
        colorSaturation,
        timeOfDay: 'dusk',
        chaosLevel: obsession > 80 ? obsession - 80 : 0,
      }
    });
  },
  
  calculateUIDistortion: () => {
    const { obsession, phase } = get();
    
    // Map rotation (subtle at first)
    const mapRotation = obsession > 25 ? (obsession - 25) * 0.15 : 0;
    
    // Compass drift
    const compassDrift = obsession > 25 ? (obsession - 25) * 0.1 : 0;
    
    // Menu shuffle at 50%+
    const menuShuffle = obsession > 50;
    
    // Tooltips lie at 50%+
    const tooltipLies = obsession > 50;
    
    // Objectives disappear in acceptance
    const objectivesVisible = phase !== 'acceptance' && phase !== 'ending';
    
    set({
      uiDistortion: {
        mapRotation,
        compassDrift,
        menuShuffle,
        tooltipLies,
        objectivesVisible,
      }
    });
  },
  
  calculatePhase: () => {
    const { playTime, obsession, acceptanceTimer } = get();
    
    if (acceptanceTimer >= 90) {
      set({ phase: 'ending' });
      return;
    }
    
    const newPhase = getPhaseFromPlayTime(playTime, obsession);
    set({ phase: newPhase });
  },
}));
