import { create } from 'zustand';
import type { StoryAct, Quest, CompanionState, InventoryItem, GameLocation } from '@/types/game.types';

interface StoryStore {
  // Story state
  currentAct: StoryAct;
  playTime: number;
  showingFlashback: boolean;
  
  // Companion
  companion: CompanionState;
  
  // Quests
  activeQuests: Quest[];
  completedQuests: Quest[];
  
  // Inventory
  inventory: InventoryItem[];
  hasWeapon: boolean;
  hasFirearm: boolean;
  hasMedicine: boolean;
  
  // Locations
  locations: GameLocation[];
  
  // Dialogue state
  currentDialogue: string | null;
  dialogueSpeaker: string | null;
  
  // Actions
  setAct: (act: StoryAct) => void;
  updatePlayTime: (delta: number) => void;
  advanceStory: () => void;
  
  // Quest actions
  addQuest: (quest: Quest) => void;
  completeObjective: (questId: string, objectiveId: string) => void;
  completeQuest: (questId: string) => void;
  
  // Companion actions
  updateCompanionHealth: (delta: number) => void;
  setCompanionInfected: (infected: boolean) => void;
  giveCompanionWeapon: () => void;
  killCompanion: () => void;
  
  // Inventory actions
  addItem: (item: InventoryItem) => void;
  removeItem: (itemId: string) => void;
  useItem: (itemId: string) => void;
  
  // Location actions
  discoverLocation: (locationId: string) => void;
  
  // Dialogue actions
  showDialogue: (text: string, speaker?: string) => void;
  hideDialogue: () => void;
  
  // Flashback
  triggerFlashback: () => void;
  endFlashback: () => void;
  
  // Reset
  resetStory: () => void;
}

// Initial quests for Act 1
const ACT1_QUESTS: Quest[] = [
  {
    id: 'search_apartment',
    title: 'Search for Supplies',
    description: 'Search the abandoned apartment for food and supplies.',
    completed: false,
    act: 'act1_arrival',
    objectives: [
      { id: 'find_apartment', text: 'Find an abandoned apartment', completed: false, type: 'reach', targetId: 'apartment_1' },
      { id: 'find_food', text: 'Find food', completed: false, type: 'collect', targetId: 'food_item' },
    ]
  },
  {
    id: 'find_weapon',
    title: 'Arm Yourself',
    description: 'Find a melee weapon for protection.',
    completed: false,
    act: 'act1_arrival',
    objectives: [
      { id: 'get_weapon', text: 'Find a knife or pipe', completed: false, type: 'collect', targetId: 'melee_weapon' },
    ]
  }
];

// Game locations
const INITIAL_LOCATIONS: GameLocation[] = [
  { id: 'spawn_area', name: 'City Entrance', position: [0, 0, 0], radius: 15, type: 'road', discovered: true, interactable: false },
  { id: 'apartment_1', name: 'Abandoned Apartment', position: [35, 0, 25], radius: 10, type: 'apartment', discovered: false, interactable: true },
  { id: 'pharmacy', name: 'Pharmacy', position: [-40, 0, 30], radius: 8, type: 'pharmacy', discovered: false, interactable: true },
  { id: 'hospital', name: 'Medical Facility', position: [50, 0, -45], radius: 15, type: 'hospital', discovered: false, interactable: true },
  { id: 'safehouse', name: 'Safehouse', position: [-30, 0, -35], radius: 10, type: 'safehouse', discovered: false, interactable: true },
  { id: 'library', name: 'Old Library', position: [-60, 0, -60], radius: 15, type: 'library', discovered: false, interactable: true },
];

export const useStoryStore = create<StoryStore>((set, get) => ({
  // Initial state
  currentAct: 'act1_arrival',
  playTime: 0,
  showingFlashback: false,
  
  companion: {
    health: 100,
    infected: false,
    infectionProgress: 0,
    hasWeapon: false,
    isAlive: true,
    mood: 'worried',
  },
  
  activeQuests: [...ACT1_QUESTS],
  completedQuests: [],
  
  inventory: [],
  hasWeapon: false,
  hasFirearm: false,
  hasMedicine: false,
  
  locations: [...INITIAL_LOCATIONS],
  
  currentDialogue: null,
  dialogueSpeaker: null,
  
  // Actions
  setAct: (act) => {
    set({ currentAct: act });
    // Add quests for the new act
    const state = get();
    let newQuests: Quest[] = [];
    
    switch (act) {
      case 'act2_infection':
        newQuests = [
          {
            id: 'reach_pharmacy',
            title: 'Find Medicine',
            description: 'Your companion needs medicine. Find the pharmacy.',
            completed: false,
            act: 'act2_infection',
            objectives: [
              { id: 'locate_pharmacy', text: 'Locate the pharmacy', completed: false, type: 'reach', targetId: 'pharmacy' },
              { id: 'steal_medicine', text: 'Steal medicine from behind barricades', completed: false, type: 'collect', targetId: 'medicine' },
            ]
          }
        ];
        set({ 
          companion: { ...state.companion, mood: 'worried', infectionProgress: 10 }
        });
        break;
        
      case 'act3_flashback':
        // Triggered by collecting medicine
        break;
        
      case 'act4_false_hope':
        newQuests = [
          {
            id: 'administer_medicine',
            title: 'Help Your Companion',
            description: 'Give the medicine to your companion.',
            completed: false,
            act: 'act4_false_hope',
            objectives: [
              { id: 'give_medicine', text: 'Administer the medicine', completed: false, type: 'interact', targetId: 'companion' },
              { id: 'find_firearm', text: 'Find a firearm', completed: false, type: 'collect', targetId: 'firearm' },
            ]
          }
        ];
        set({
          companion: { ...state.companion, mood: 'hopeful', health: 70 }
        });
        break;
        
      case 'act5_truth':
        newQuests = [
          {
            id: 'reach_hospital',
            title: 'Find Answers',
            description: 'The medical facility might have answers.',
            completed: false,
            act: 'act5_truth',
            objectives: [
              { id: 'enter_hospital', text: 'Reach the medical facility', completed: false, type: 'reach', targetId: 'hospital' },
              { id: 'find_letter', text: 'Retrieve the doctor\'s letter', completed: false, type: 'collect', targetId: 'doctors_letter' },
            ]
          }
        ];
        set({
          companion: { ...state.companion, mood: 'desperate' }
        });
        break;
        
      case 'act6_collapse':
        newQuests = [
          {
            id: 'escape',
            title: 'ESCAPE',
            description: 'Everything is falling apart. RUN.',
            completed: false,
            act: 'act6_collapse',
            objectives: [
              { id: 'survive', text: 'Survive', completed: false, type: 'avoid' },
            ]
          }
        ];
        set({
          companion: { ...state.companion, mood: 'hostile', infected: true }
        });
        break;
    }
    
    if (newQuests.length > 0) {
      set({ activeQuests: [...state.activeQuests, ...newQuests] });
    }
  },
  
  updatePlayTime: (delta) => {
    const state = get();
    const newTime = state.playTime + delta;
    set({ playTime: newTime });
    
    // Auto-advance acts based on time
    if (newTime >= 240 && state.currentAct === 'act1_arrival') {
      get().setAct('act2_infection');
    } else if (newTime >= 480 && state.currentAct === 'act2_infection') {
      // Act 3 triggered by item pickup
    } else if (newTime >= 600 && state.currentAct === 'act3_flashback') {
      get().setAct('act4_false_hope');
    } else if (newTime >= 780 && state.currentAct === 'act4_false_hope') {
      get().setAct('act5_truth');
    } else if (newTime >= 960 && state.currentAct === 'act5_truth') {
      get().setAct('act6_collapse');
    }
    
    // Companion condition worsens over time if not treated
    if (state.currentAct === 'act2_infection' && !state.hasMedicine) {
      set({
        companion: {
          ...state.companion,
          infectionProgress: Math.min(100, state.companion.infectionProgress + delta * 0.05),
          health: Math.max(10, state.companion.health - delta * 0.02)
        }
      });
    }
  },
  
  advanceStory: () => {
    const state = get();
    const acts: StoryAct[] = ['act1_arrival', 'act2_infection', 'act3_flashback', 'act4_false_hope', 'act5_truth', 'act6_collapse'];
    const currentIndex = acts.indexOf(state.currentAct);
    if (currentIndex < acts.length - 1) {
      get().setAct(acts[currentIndex + 1]);
    }
  },
  
  // Quest actions
  addQuest: (quest) => {
    const state = get();
    set({ activeQuests: [...state.activeQuests, quest] });
  },
  
  completeObjective: (questId, objectiveId) => {
    const state = get();
    const updatedQuests = state.activeQuests.map(quest => {
      if (quest.id === questId) {
        const updatedObjectives = quest.objectives.map(obj => 
          obj.id === objectiveId ? { ...obj, completed: true } : obj
        );
        return { ...quest, objectives: updatedObjectives };
      }
      return quest;
    });
    set({ activeQuests: updatedQuests });
  },
  
  completeQuest: (questId) => {
    const state = get();
    const quest = state.activeQuests.find(q => q.id === questId);
    if (quest) {
      set({
        activeQuests: state.activeQuests.filter(q => q.id !== questId),
        completedQuests: [...state.completedQuests, { ...quest, completed: true }]
      });
    }
  },
  
  // Companion actions
  updateCompanionHealth: (delta) => {
    const state = get();
    set({
      companion: {
        ...state.companion,
        health: Math.max(0, Math.min(100, state.companion.health + delta))
      }
    });
  },
  
  setCompanionInfected: (infected) => {
    const state = get();
    set({
      companion: { ...state.companion, infected, mood: infected ? 'desperate' : state.companion.mood }
    });
  },
  
  giveCompanionWeapon: () => {
    const state = get();
    set({
      companion: { ...state.companion, hasWeapon: true }
    });
  },
  
  killCompanion: () => {
    const state = get();
    set({
      companion: { ...state.companion, isAlive: false, health: 0 }
    });
  },
  
  // Inventory actions
  addItem: (item) => {
    const state = get();
    set({ 
      inventory: [...state.inventory, item],
      hasWeapon: item.type === 'weapon' ? true : state.hasWeapon,
      hasMedicine: item.id === 'medicine' ? true : state.hasMedicine,
      hasFirearm: item.id === 'firearm' ? true : state.hasFirearm,
    });
    
    // Trigger flashback when picking up medicine
    if (item.id === 'medicine' && state.currentAct === 'act2_infection') {
      get().triggerFlashback();
    }
  },
  
  removeItem: (itemId) => {
    const state = get();
    set({ inventory: state.inventory.filter(item => item.id !== itemId) });
  },
  
  useItem: (itemId) => {
    const state = get();
    const item = state.inventory.find(i => i.id === itemId);
    if (!item) return;
    
    if (item.id === 'medicine') {
      get().updateCompanionHealth(30);
      get().removeItem(itemId);
      get().showDialogue("The medicine seems to be working... for now.", "You");
    }
  },
  
  // Location actions
  discoverLocation: (locationId) => {
    const state = get();
    const updatedLocations = state.locations.map(loc =>
      loc.id === locationId ? { ...loc, discovered: true } : loc
    );
    set({ locations: updatedLocations });
  },
  
  // Dialogue actions
  showDialogue: (text, speaker) => {
    set({ currentDialogue: text, dialogueSpeaker: speaker || null });
  },
  
  hideDialogue: () => {
    set({ currentDialogue: null, dialogueSpeaker: null });
  },
  
  // Flashback
  triggerFlashback: () => {
    set({ showingFlashback: true });
    // Auto-end after viewing
    setTimeout(() => {
      get().endFlashback();
    }, 15000);
  },
  
  endFlashback: () => {
    const state = get();
    set({ showingFlashback: false });
    if (state.currentAct === 'act2_infection') {
      get().setAct('act3_flashback');
      setTimeout(() => get().setAct('act4_false_hope'), 3000);
    }
  },
  
  // Reset
  resetStory: () => {
    set({
      currentAct: 'act1_arrival',
      playTime: 0,
      showingFlashback: false,
      companion: {
        health: 100,
        infected: false,
        infectionProgress: 0,
        hasWeapon: false,
        isAlive: true,
        mood: 'worried',
      },
      activeQuests: [...ACT1_QUESTS],
      completedQuests: [],
      inventory: [],
      hasWeapon: false,
      hasFirearm: false,
      hasMedicine: false,
      locations: [...INITIAL_LOCATIONS],
      currentDialogue: null,
      dialogueSpeaker: null,
    });
  },
}));
