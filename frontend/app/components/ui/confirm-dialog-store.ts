"use client";

import { create } from "zustand";

interface ConfirmDialogOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}

interface ConfirmDialogStore {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  error: string | null;
  isConfirming: boolean;
  onConfirm: (() => Promise<void>) | null;
  open: (options: ConfirmDialogOptions) => void;
  close: () => void;
  confirm: () => Promise<void>;
}

const initialState = {
  isOpen: false,
  title: "",
  description: "",
  confirmLabel: "Confirm",
  error: null,
  isConfirming: false,
  onConfirm: null,
};

export const useConfirmDialogStore = create<ConfirmDialogStore>((set, get) => ({
  ...initialState,
  open: ({ title, description, confirmLabel, onConfirm }) =>
    set({
      isOpen: true,
      title,
      description,
      confirmLabel: confirmLabel ?? "Confirm",
      error: null,
      isConfirming: false,
      onConfirm,
    }),
  close: () => {
    if (get().isConfirming) return;
    set(initialState);
  },
  confirm: async () => {
    const action = get().onConfirm;
    if (!action || get().isConfirming) return;

    set({ isConfirming: true, error: null });
    try {
      await action();
      set({ isOpen: false, onConfirm: null });
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Could not complete this action.",
      });
    } finally {
      set({ isConfirming: false });
    }
  },
}));
