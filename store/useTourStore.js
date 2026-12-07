'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toggleIdInList } from '@/lib/utils';

// Lightweight Global State Management using Zustand (INT252 Unit VI)
export const useTourStore = create(
  persist(
    (set) => ({
      bookmarkedIds: [],
      visitedIds: [],

      toggleBookmark: (id) =>
        set((state) => ({
          bookmarkedIds: toggleIdInList(state.bookmarkedIds, id),
        })),

      markVisited: (id) =>
        set((state) => {
          if (state.visitedIds.includes(id)) return state;
          return { visitedIds: [...state.visitedIds, id] };
        }),

      clearTour: () => set({ bookmarkedIds: [], visitedIds: [] }),
    }),
    {
      name: 'museum-visitor-tour',
    }
  )
);
