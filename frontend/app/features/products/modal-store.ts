"use client";

import { create } from "zustand";
import type { Product } from "@/lib/api-types";

interface ProductModalStore {
  isOpen: boolean;
  mode: "create" | "update" | "detail";
  product: Product | null;
  open: () => void;
  openForUpdate: (product: Product) => void;
  openForDetails: (product: Product) => void;
  close: () => void;
}

export const useProductModalStore = create<ProductModalStore>((set) => ({
  isOpen: false,
  mode: "create",
  product: null,
  open: () => set({ isOpen: true, mode: "create", product: null }),
  openForUpdate: (product) =>
    set({ isOpen: true, mode: "update", product }),
  openForDetails: (product) =>
    set({ isOpen: true, mode: "detail", product }),
  close: () => set({ isOpen: false, mode: "create", product: null }),
}));
