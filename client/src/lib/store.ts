import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Language = 'ru' | 'en';

export interface InventoryItem {
  id: string;
  name: string;
  count: number;
  type: 'resource' | 'tool' | 'weapon' | 'building' | 'consumable';
  weight: number;
  quality?: number;
}

export interface CraftingRecipe {
  name: string;
  resultCount: number;
  ingredients: { name: string; count: number }[];
  type: 'tool' | 'building' | 'weapon' | 'consumable';
  requiredWorkbench?: number;
}

export interface SurvivalStats {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  thirst: number;
  hunger: number;
  temperature: number;
  sanity: number;
  blood: number;
}

export interface RPGAttributes {
  strength: number;
  agility: number;
  endurance: number;
  intelligence: number;
  charisma: number;
  perception: number;
}

export interface Skills {
  melee: number;
  ranged: number;
  crafting: number;
  building: number;
  survival: number;
  medicine: number;
}

export interface PlayerStats {
  level: number;
  experience: number;
  experienceToNext: number;
  attributes: RPGAttributes;
  skills: Skills;
}

export const ITEM_WEIGHTS: Record<string, number> = {
  'Wood': 1,
  'Stone': 2,
  'Iron Ore': 3,
  'Iron Ingot': 2.5,
  'Copper Ore': 2.5,
  'Copper Ingot': 2,
  'Silver Ore': 3,
  'Gold Ore': 4,
  'Coal': 1.5,
  'Fiber': 0.1,
  'Herbs': 0.2,
  'Berries': 0.1,
  'Meat': 0.5,
  'Hide': 0.8,
  'Bone': 0.3,
  'Bread': 0.3,
  'Water Bottle': 1,
  'Bandage': 0.1,
  'Stone Axe': 3,
  'Stone Pickaxe': 3,
  'Iron Axe': 4,
  'Iron Pickaxe': 4,
  'Iron Sword': 3,
  'Wood Wall': 10,
  'Stone Foundation': 15,
  'Wood Chest': 8,
  'Furnace': 20,
  'Workbench': 15,
  'Stone Wall': 12,
  'Wood Floor': 8,
  'Wood Door': 6,
  'Campfire': 5,
};

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  isAuthenticated: boolean;
  user: {
    nickname: string | null;
    email: string | null;
  } | null;
  
  survivalStats: SurvivalStats;
  updateSurvivalStats: (delta: Partial<SurvivalStats>) => void;
  
  playerStats: PlayerStats;
  addExperience: (amount: number) => void;
  upgradeAttribute: (attr: keyof RPGAttributes) => void;
  addSkillExperience: (skill: keyof Skills, amount: number) => void;
  
  stats: {
    health: number;
    stamina: number;
    thirst: number;
    hunger: number;
  };
  updateStats: (delta: Partial<{ health: number; stamina: number; thirst: number; hunger: number }>) => void;
  consumeItem: (itemId: string) => void;

  inventory: InventoryItem[];
  getInventoryWeight: () => number;
  getMaxCarryWeight: () => number;
  isOverencumbered: () => boolean;
  addItem: (name: string, type: 'resource' | 'tool' | 'weapon' | 'building' | 'consumable', amount?: number) => void;
  removeItem: (id: string, amount?: number) => void;
  
  craftItem: (recipe: CraftingRecipe) => void;
  recipes: CraftingRecipe[];
  
  placementMode: string | null;
  setPlacementMode: (itemName: string | null) => void;
  
  containers: Record<string, InventoryItem[]>;
  openContainerId: string | null;
  setOpenContainerId: (id: string | null) => void;
  updateContainer: (id: string, items: InventoryItem[]) => void;

  selectedSlot: number;
  setSelectedSlot: (slot: number) => void;

  login: (email: string) => void;
  setNickname: (nickname: string) => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'ru',
      setLanguage: (lang) => set({ language: lang }),
      
      isAuthenticated: false,
      user: null,

      survivalStats: {
        health: 100,
        maxHealth: 100,
        stamina: 100,
        maxStamina: 100,
        thirst: 100,
        hunger: 100,
        temperature: 37,
        sanity: 100,
        blood: 100,
      },

      updateSurvivalStats: (delta) => set((state) => ({
        survivalStats: {
          ...state.survivalStats,
          health: Math.min(state.survivalStats.maxHealth, Math.max(0, state.survivalStats.health + (delta.health || 0))),
          stamina: Math.min(state.survivalStats.maxStamina, Math.max(0, state.survivalStats.stamina + (delta.stamina || 0))),
          thirst: Math.min(100, Math.max(0, state.survivalStats.thirst + (delta.thirst || 0))),
          hunger: Math.min(100, Math.max(0, state.survivalStats.hunger + (delta.hunger || 0))),
          temperature: Math.min(45, Math.max(30, state.survivalStats.temperature + (delta.temperature || 0))),
          sanity: Math.min(100, Math.max(0, state.survivalStats.sanity + (delta.sanity || 0))),
          blood: Math.min(100, Math.max(0, state.survivalStats.blood + (delta.blood || 0))),
        }
      })),

      playerStats: {
        level: 1,
        experience: 0,
        experienceToNext: 100,
        attributes: {
          strength: 10,
          agility: 10,
          endurance: 10,
          intelligence: 10,
          charisma: 10,
          perception: 10,
        },
        skills: {
          melee: 1,
          ranged: 1,
          crafting: 1,
          building: 1,
          survival: 1,
          medicine: 1,
        },
      },

      addExperience: (amount) => set((state) => {
        let newExp = state.playerStats.experience + amount;
        let newLevel = state.playerStats.level;
        let expToNext = state.playerStats.experienceToNext;
        
        while (newExp >= expToNext) {
          newExp -= expToNext;
          newLevel++;
          expToNext = Math.floor(expToNext * 1.5);
        }
        
        return {
          playerStats: {
            ...state.playerStats,
            level: newLevel,
            experience: newExp,
            experienceToNext: expToNext,
          }
        };
      }),

      upgradeAttribute: (attr) => set((state) => ({
        playerStats: {
          ...state.playerStats,
          attributes: {
            ...state.playerStats.attributes,
            [attr]: state.playerStats.attributes[attr] + 1,
          }
        }
      })),

      addSkillExperience: (skill, amount) => set((state) => {
        const currentSkill = state.playerStats.skills[skill];
        const newSkillValue = Math.min(100, currentSkill + amount * 0.1);
        return {
          playerStats: {
            ...state.playerStats,
            skills: {
              ...state.playerStats.skills,
              [skill]: newSkillValue,
            }
          }
        };
      }),

      stats: {
        health: 100,
        stamina: 100,
        thirst: 100,
        hunger: 100
      },

      updateStats: (delta) => set((state) => ({
        stats: {
          health: Math.min(100, Math.max(0, state.stats.health + (delta.health || 0))),
          stamina: Math.min(100, Math.max(0, state.stats.stamina + (delta.stamina || 0))),
          thirst: Math.min(100, Math.max(0, state.stats.thirst + (delta.thirst || 0))),
          hunger: Math.min(100, Math.max(0, state.stats.hunger + (delta.hunger || 0)))
        }
      })),

      consumeItem: (itemId) => {
        const state = get();
        const item = state.inventory.find(i => i.id === itemId);
        if (!item) return;

        if (item.name === "Bread") {
          state.updateStats({ hunger: 20, health: 5 });
          state.updateSurvivalStats({ hunger: 20, health: 5 });
          state.removeItem(itemId, 1);
        } else if (item.name === "Water Bottle") {
          state.updateStats({ thirst: 30 });
          state.updateSurvivalStats({ thirst: 30 });
          state.removeItem(itemId, 1);
        } else if (item.name === "Berries") {
          state.updateStats({ hunger: 5, thirst: 5 });
          state.updateSurvivalStats({ hunger: 5, thirst: 5 });
          state.removeItem(itemId, 1);
        } else if (item.name === "Meat") {
          state.updateStats({ hunger: 30, health: 10 });
          state.updateSurvivalStats({ hunger: 30, health: 10 });
          state.removeItem(itemId, 1);
        } else if (item.name === "Bandage") {
          state.updateSurvivalStats({ blood: 20, health: 5 });
          state.removeItem(itemId, 1);
        } else if (item.name === "Herbs") {
          state.updateSurvivalStats({ sanity: 10, health: 5 });
          state.removeItem(itemId, 1);
        }
      },
      
      inventory: [
        { id: '1', name: 'Stone Axe', count: 1, type: 'tool', weight: 3 },
        { id: '2', name: 'Bread', count: 2, type: 'consumable', weight: 0.3 }
      ],

      getInventoryWeight: () => {
        const state = get();
        return state.inventory.reduce((total, item) => {
          return total + (item.weight * item.count);
        }, 0);
      },

      getMaxCarryWeight: () => {
        const state = get();
        const baseWeight = 50;
        const strengthBonus = state.playerStats.attributes.strength * 2;
        return baseWeight + strengthBonus;
      },

      isOverencumbered: () => {
        const state = get();
        return state.getInventoryWeight() > state.getMaxCarryWeight();
      },

      recipes: [
        { name: 'Wood Wall', resultCount: 1, ingredients: [{ name: 'Wood', count: 10 }], type: 'building' },
        { name: 'Stone Wall', resultCount: 1, ingredients: [{ name: 'Stone', count: 15 }], type: 'building' },
        { name: 'Stone Foundation', resultCount: 1, ingredients: [{ name: 'Stone', count: 10 }], type: 'building' },
        { name: 'Wood Floor', resultCount: 1, ingredients: [{ name: 'Wood', count: 8 }], type: 'building' },
        { name: 'Wood Door', resultCount: 1, ingredients: [{ name: 'Wood', count: 6 }], type: 'building' },
        { name: 'Wood Chest', resultCount: 1, ingredients: [{ name: 'Wood', count: 15 }], type: 'building' },
        { name: 'Campfire', resultCount: 1, ingredients: [{ name: 'Wood', count: 5 }, { name: 'Stone', count: 3 }], type: 'building' },
        { name: 'Workbench', resultCount: 1, ingredients: [{ name: 'Wood', count: 20 }, { name: 'Stone', count: 5 }], type: 'building' },
        { name: 'Stone Pickaxe', resultCount: 1, ingredients: [{ name: 'Wood', count: 5 }, { name: 'Stone', count: 5 }], type: 'tool' },
        { name: 'Stone Axe', resultCount: 1, ingredients: [{ name: 'Wood', count: 5 }, { name: 'Stone', count: 3 }], type: 'tool' },
        { name: 'Furnace', resultCount: 1, ingredients: [{ name: 'Stone', count: 20 }], type: 'building', requiredWorkbench: 1 },
        { name: 'Iron Pickaxe', resultCount: 1, ingredients: [{ name: 'Wood', count: 5 }, { name: 'Iron Ingot', count: 5 }], type: 'tool', requiredWorkbench: 1 },
        { name: 'Iron Axe', resultCount: 1, ingredients: [{ name: 'Wood', count: 5 }, { name: 'Iron Ingot', count: 5 }], type: 'tool', requiredWorkbench: 1 },
        { name: 'Iron Sword', resultCount: 1, ingredients: [{ name: 'Wood', count: 3 }, { name: 'Iron Ingot', count: 8 }], type: 'weapon', requiredWorkbench: 1 },
        { name: 'Bandage', resultCount: 2, ingredients: [{ name: 'Fiber', count: 5 }], type: 'consumable' },
        { name: 'Copper Sword', resultCount: 1, ingredients: [{ name: 'Wood', count: 3 }, { name: 'Copper Ingot', count: 6 }], type: 'weapon', requiredWorkbench: 1 },
      ],
      
      placementMode: null,
      setPlacementMode: (itemName) => set({ placementMode: itemName }),
      
      containers: {},
      openContainerId: null,
      setOpenContainerId: (id) => set({ openContainerId: id }),
      updateContainer: (id, items) => set((state) => ({
        containers: { ...state.containers, [id]: items }
      })),
      
      selectedSlot: 0,
      setSelectedSlot: (slot) => set({ selectedSlot: slot }),

      addItem: (name, type, amount = 1) => set((state) => {
        const weight = ITEM_WEIGHTS[name] || 1;
        const existing = state.inventory.find(i => i.name === name);
        if (existing) {
          return {
            inventory: state.inventory.map(i => 
              i.id === existing.id ? { ...i, count: i.count + amount } : i
            )
          };
        }
        return {
          inventory: [...state.inventory, { 
            id: Math.random().toString(36).substr(2, 9), 
            name, 
            count: amount,
            type,
            weight
          }]
        };
      }),

      removeItem: (id, amount = 1) => set((state) => ({
        inventory: state.inventory.map(i => 
          i.id === id ? { ...i, count: Math.max(0, i.count - amount) } : i
        ).filter(i => i.count > 0)
      })),

      craftItem: (recipe) => {
        const state = get();
        const canCraft = recipe.ingredients.every(ing => {
          const item = state.inventory.find(i => i.name === ing.name);
          return item && item.count >= ing.count;
        });

        if (!canCraft) return;

        recipe.ingredients.forEach(ing => {
          const item = state.inventory.find(i => i.name === ing.name);
          if (item) {
            state.removeItem(item.id, ing.count);
          }
        });

        state.addItem(recipe.name, recipe.type, recipe.resultCount);
        state.addSkillExperience('crafting', 10);
        state.addExperience(5);
      },
      
      login: (email) => set({ 
        isAuthenticated: true, 
        user: { email, nickname: null } 
      }),
      
      setNickname: (nickname) => set((state) => ({
        user: state.user ? { ...state.user, nickname } : null
      })),
      
      logout: () => set({ isAuthenticated: false, user: null })
    }),
    {
      name: 'settlement-age-storage',
      partialize: (state) => ({ 
        inventory: state.inventory,
        stats: state.stats,
        survivalStats: state.survivalStats,
        playerStats: state.playerStats,
        containers: state.containers,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
);
