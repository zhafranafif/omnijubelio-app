"use client";

import { create } from "zustand";
import { clientApi } from "@/lib/client-api";
import type { PaginatedResponse, Product } from "@/lib/api-types";

const PAGE_SIZE = 8;
let requestGeneration = 0;

interface ProductStore {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  fetchNextPage: () => Promise<void>;
  reset: () => void;
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  page: 0,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  isLoading: false,
  error: null,

  fetchNextPage: async () => {
    const state = get();
    if (state.isLoading || (state.totalPages > 0 && state.page >= state.totalPages)) {
      return;
    }

    const nextPage = state.page + 1;
    const generation = requestGeneration;
    set({ isLoading: true, error: null });

    try {
      const result = await clientApi<PaginatedResponse<Product>>(
        `/api/products?page=${nextPage}&limit=${state.limit}`,
      );
      if (generation !== requestGeneration) return;

      set((current) => {
        const existingSkus = new Set(current.products.map((product) => product.sku));
        const newProducts = result.data.filter((product) => !existingSkus.has(product.sku));

        return {
          products: nextPage === 1 ? result.data : [...current.products, ...newProducts],
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
          error: null,
        };
      });
    } catch (error) {
      if (generation !== requestGeneration) return;
      set({
        error: error instanceof Error ? error.message : "Could not load products.",
      });
    } finally {
      if (generation === requestGeneration) set({ isLoading: false });
    }
  },

  reset: () => {
    requestGeneration += 1;
    set({
      products: [],
      page: 0,
      total: 0,
      totalPages: 0,
      isLoading: false,
      error: null,
    });
    void get().fetchNextPage();
  },
}));
