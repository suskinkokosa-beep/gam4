import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Language = 'ru' | 'en';

export interface InventoryItem {
  id: string;
  name: string;
  count: number;
  type: 'resource' | 'tool' | 'weapon' | 'building';
}

export interface CraftingRecipe {
  name: string;
  resultCount: number;
  ingredients: { name: string; count: number }[];
  type: 'tool' | 'building';
}

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  isAuthenticated: boolean;
  user: {
    nickname: string | null;
    email: string | null;
  } | null;
  
  // Stats
  stats: {
    health: number;
    stamina: number;
    thirst: number;
    hunger: number;
  };
  updateStats: (delta: Partial<{ health: number; stamina: number; thirst: number; hunger: number }>) => void;
  consumeItem: (itemId: string) => void;

  // Inventory State
  inventory: InventoryItem[];
  addItem: (name: string, type: 'resource' | 'tool' | 'weapon' | 'building', amount?: number) => void;
  removeItem: (id: string, amount?: number) => void;
  
  // Crafting
  craftItem: (recipe: CraftingRecipe) => void;
  recipes: CraftingRecipe[];
  
  // Building
  placementMode: string | null; // Name of the item being placed
  setPlacementMode: (itemName: string | null) => void;
  
  // Containers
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
      language: 'ru', // Default to Russian as requested
      setLanguage: (lang) => set({ language: lang }),
      
      isAuthenticated: false,
      user: null,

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

        // Simple consumption logic
        if (item.name === "Bread") {
          state.updateStats({ hunger: 20, health: 5 });
          state.removeItem(itemId, 1);
        }
      },
      
      inventory: [
        { id: '1', name: 'Stone Axe', count: 1, type: 'tool' },
        { id: '2', name: 'Bread', count: 2, type: 'resource' }
      ],

      recipes: [
        { 
          name: 'Wood Wall', 
          resultCount: 1, 
          ingredients: [{ name: 'Wood', count: 10 }], 
          type: 'building' 
        },
        { 
          name: 'Stone Foundation', 
          resultCount: 1, 
          ingredients: [{ name: 'Stone', count: 10 }], 
          type: 'building' 
        },
        { 
          name: 'Wood Chest', 
          resultCount: 1, 
          ingredients: [{ name: 'Wood', count: 15 }], 
          type: 'building' 
        },
        { 
          name: 'Stone Pickaxe', 
          resultCount: 1, 
          ingredients: [{ name: 'Wood', count: 5 }, { name: 'Stone', count: 5 }], 
          type: 'tool' 
        },
        {
          name: 'Furnace',
          resultCount: 1,
          ingredients: [{ name: 'Stone', count: 20 }],
          type: 'building'
        },
        {
          name: 'Iron Pickaxe',
          resultCount: 1,
          ingredients: [{ name: 'Wood', count: 5 }, { name: 'Iron Ingot', count: 5 }],
          type: 'tool'
        },
        {
          name: 'Iron Axe',
          resultCount: 1,
          ingredients: [{ name: 'Wood', count: 5 }, { name: 'Iron Ingot', count: 5 }],
          type: 'tool'
        }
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
            type 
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
        // Check ingredients
        const canCraft = recipe.ingredients.every(ing => {
          const item = state.inventory.find(i => i.name === ing.name);
          return item && item.count >= ing.count;
        });

        if (!canCraft) return;

        // Consume ingredients
        recipe.ingredients.forEach(ing => {
          const item = state.inventory.find(i => i.name === ing.name);
          if (item) {
            state.removeItem(item.id, ing.count);
          }
        });

        // Add result
        state.addItem(recipe.name, recipe.type, recipe.resultCount);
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
        containers: state.containers,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
);
