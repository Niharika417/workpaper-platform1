import { create } from 'zustand';
import { SaveChange } from '../types';

// ============================================================
// STATE COLLECTOR — store/stateCollector.ts
// Zustand single source of truth for workpaper state
// ============================================================

interface WorkpaperState {
  // Current workpaper id
  activeWorkpaperId: string | null;

  // Node values keyed by node id
  nodes: Record<string, any>;

  // Table rows keyed by node id
  tables: Record<string, any[]>;

  // Dirty changed nodes (for diff engine)
  changes: Record<string, any>;

  // Actions
  setActiveWorkpaper: (id: string) => void;
  setNodeValue: (id: string, value: any) => void;
  setTableValue: (id: string, rows: any[]) => void;
  resetChanges: () => void;
  clearAll: () => void;
}

export const useWorkpaperStore = create<WorkpaperState>((set) => ({
  activeWorkpaperId: null,
  nodes: {},
  tables: {},
  changes: {},

  setActiveWorkpaper: (id) =>
    set({ activeWorkpaperId: id, nodes: {}, tables: {}, changes: {} }),

  setNodeValue: (id, value) =>
    set((state) => ({
      nodes: { ...state.nodes, [id]: value },
      changes: { ...state.changes, [id]: value },
    })),

  setTableValue: (id, rows) =>
    set((state) => ({
      tables: { ...state.tables, [id]: rows },
      changes: { ...state.changes, [id]: rows },
    })),

  resetChanges: () => set({ changes: {} }),

  clearAll: () => set({ nodes: {}, tables: {}, changes: {} }),
}));

// ============================================================
// DIFF ENGINE — compute minimal save payload
// ============================================================

export function computeDiff(changes: Record<string, any>): SaveChange[] {
  return Object.entries(changes).map(([id, value]) => ({ id, value }));
}
