'use client';

import { create } from 'zustand';
import type { ParsedSnapshot } from '@ig-tracker/core';

interface SnapshotStore {
  currentSnapshot: ParsedSnapshot | null;
  // The browser refused to keep the export on screen (storage full or blocked).
  saveFailed: boolean;
  setSnapshot: (s: ParsedSnapshot) => void;
  clearSnapshot: () => void;
}

export const useSnapshotStore = create<SnapshotStore>((set) => ({
  currentSnapshot: null,
  saveFailed: false,
  setSnapshot: (s) => set({ currentSnapshot: s, saveFailed: false }),
  clearSnapshot: () => set({ currentSnapshot: null, saveFailed: false }),
}));
