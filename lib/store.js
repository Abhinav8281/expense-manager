"use client";

import { create } from "zustand";

export const useAppStore = create((set) => ({
  user: null,
  totalExpenses: 0,
  setUser: (user) => set({ user }),
  setTotalExpenses: (totalExpenses) => set({ totalExpenses }),
  clear: () => set({ user: null, totalExpenses: 0 })
}));
