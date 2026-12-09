"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/features/products/ProductCard";
import ProductGridSkeleton from "@/features/products/ProductGridSkeleton";
import { useProductStore } from "@/features/products/product-store";

export default function ProductInfiniteGrid() {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const products = useProductStore((state) => state.products);
  const page = useProductStore((state) => state.page);
  const total = useProductStore((state) => state.total);
  const totalPages = useProductStore((state) => state.totalPages);
  const isLoading = useProductStore((state) => state.isLoading);
  const error = useProductStore((state) => state.error);
  const fetchNextPage = useProductStore((state) => state.fetchNextPage);
  const hasMore = page === 0 || page < totalPages;

  useEffect(() => {
    if (page === 0) void fetchNextPage();
  }, [fetchNextPage, page]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = scrollContainerRef.current;
    if (!sentinel || !hasMore || error || isLoading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { root, rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, fetchNextPage, hasMore, isLoading]);

  return (
    <section className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex min-h-16 shrink-0 items-center justify-between border-b border-border px-5 py-3">
        <div>
          <h2 className="text-[16px] font-semibold text-foreground">Products</h2>
          <p className="mt-0.5 text-[12px] text-subtle-foreground">
            {total > 0 ? `${products.length} of ${total} products` : "Inventory catalog"}
          </p>
        </div>
      </div>

      <div ref={scrollContainerRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {products.length > 0 && (
          <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.sku} product={product} />
            ))}
          </div>
        )}

        {products.length === 0 && !isLoading && !error && (
          <p className="py-12 text-center text-[13px] text-subtle-foreground">
            No products found.
          </p>
        )}

        {isLoading && (
          <ProductGridSkeleton />
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 py-6" role="alert">
            <p className="text-center text-[13px] text-destructive-strong">{error}</p>
            <Button variant="outline" onClick={() => void fetchNextPage()}>
              Try again
            </Button>
          </div>
        )}

        {hasMore && !error && (
          <div className="flex flex-col items-center gap-2 pt-4">
            <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
            <Button
              variant="outline"
              onClick={() => void fetchNextPage()}
              disabled={isLoading}
            >
              Load more
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
