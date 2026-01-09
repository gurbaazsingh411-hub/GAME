import { Vector3 } from 'three';

// Story Acts
export type StoryAct = 
  | 'act1_arrival'
  | 'act2_infection'
  | 'act3_flashback'
  | 'act4_false_hope'
  | 'act5_truth'
  | 'act6_collapse';

// Quest types
export interface Quest {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  act: StoryAct;
  objectives: QuestObjective[];
}

export interface QuestObjective {
  id: string;
  text: string;
  completed: boolean;
  type: 'interact' | 'reach' | 'collect' | 'avoid' | 'kill';
  targetId?: string;
  targetPosition?: [number, number, number];
}

// Companion state
export interface CompanionState {
  health: number;
  infected: boolean;
  infectionProgress: number;
  hasWeapon: boolean;
  isAlive: boolean;
  mood: 'hopeful' | 'worried' | 'desperate' | 'hostile';
}

// Inventory items
export interface InventoryItem {
  id: string;
  name: string;
  type: 'weapon' | 'medicine' | 'key' | 'document' | 'puzzle';
  description: string;
  icon: string;
}

// Location types
export interface GameLocation {
  id: string;
  name: string;
  position: [number, number, number];
  radius: number;
  type: 'apartment' | 'pharmacy' | 'hospital' | 'safehouse' | 'road' | 'library';
  discovered: boolean;
  interactable: boolean;
}

// Infected types
export type InfectedState = 'passive' | 'alerted' | 'aggressive' | 'armed';

export interface InfectedNPC {
  id: string;
  position: Vector3;
  state: InfectedState;
  health: number;
  hasWeapon: boolean;
  isChasing: boolean;
}

// World state for atmosphere
export interface WorldState {
  fogDensity: number;
  fovAdjustment: number;
  crowdDensity: number;
  echoLevel: number;
  colorSaturation: number;
  timeOfDay: 'dawn' | 'day' | 'dusk' | 'night';
  chaosLevel: number; // 0-100, increases in Act 6
}

// UI state
export interface UIDistortion {
  mapRotation: number;
  compassDrift: number;
  menuShuffle: boolean;
  tooltipLies: boolean;
  objectivesVisible: boolean;
}

// Game phases (legacy compatibility)
export type GamePhase = 
  | 'arrival'
  | 'first_suspicion'
  | 'confusion'
  | 'denial'
  | 'obsession_peak'
  | 'city_pushback'
  | 'fracture'
  | 'recognition'
  | 'acceptance'
  | 'ending';

// Obsession triggers (legacy)
export type ObsessionTrigger = 
  | 'boundary_attempt'
  | 'map_open'
  | 'sprint_to_boundary'
  | 'route_retrace'
  | 'find_exit_dialogue'
  | 'standing_still'
  | 'calm_walking'
  | 'map_avoidance'
  | 'accept_statement'
  | 'explore_new';

// NPC and dialogue types
export interface NPCState {
  id: string;
  position: Vector3;
  dialoguePhase: 'neutral' | 'defensive' | 'knowing';
  hasSpoken: boolean;
  obsessionThreshold: number;
}

export interface DialogueLine {
  text: string;
  phase: 'neutral' | 'defensive' | 'knowing';
}

export interface NPCDialogue {
  [npcId: string]: {
    neutral: string[];
    defensive: string[];
    knowing: string[];
  };
}

// Safe zone for spawning
export const SAFE_SPAWN_ZONE = {
  center: [0, 0, 0] as [number, number, number],
  radius: 15, // No enemies or cars within this radius initially
};

// Road positions that cars use
export const ROAD_POSITIONS = {
  mainRoads: [0, 40, -40],
  safeGap: 20, // Cars don't spawn within this distance of center
};
