"use client";

import { create } from "zustand";
import { clientApi } from "@/lib/client-api";
import type { Adjustment, PaginatedResponse } from "@/lib/api-types";

const PAGE_SIZE = 10;

interface AdjustmentStore {
  adjustments: Adjustment[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  fetchPage: (page: number) => Promise<void>;
}

export const useAdjustmentStore = create<AdjustmentStore>((set, get) => ({
  adjustments: [],
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  isLoading: false,
  error: null,

  fetchPage: async (page) => {
    if (get().isLoading) return;

    set({ isLoading: true, error: null });

    try {
      const result = await clientApi<PaginatedResponse<Adjustment>>(
        `/api/adjustments?page=${page}&limit=${get().limit}`,
      );

      set({
        adjustments: result.data,
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Could not load adjustments.",
      });
    } finally {
      set({ isLoading: false });
    }
  },
}));
