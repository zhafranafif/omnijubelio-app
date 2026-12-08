"use client";

import { create } from "zustand";
import type { Adjustment } from "@/lib/api-types";

interface AdjustmentModalStore {
  isOpen: boolean;
  mode: "create" | "update";
  adjustment: Adjustment | null;
  openForCreate: () => void;
  openForUpdate: (adjustment: Adjustment) => void;
  close: () => void;
}

export const useAdjustmentModalStore = create<AdjustmentModalStore>((set) => ({
  isOpen: false,
  mode: "create",
  adjustment: null,
  openForCreate: () =>
    set({ isOpen: true, mode: "create", adjustment: null }),
  openForUpdate: (adjustment) =>
    set({ isOpen: true, mode: "update", adjustment }),
  close: () => set({ isOpen: false, mode: "create", adjustment: null }),
}));
