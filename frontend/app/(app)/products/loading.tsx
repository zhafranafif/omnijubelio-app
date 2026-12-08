import ProductGridSkeleton from "@/features/products/ProductGridSkeleton";

export default function ProductsLoading() {
  return (
    <div className="mt-7 space-y-6" aria-busy="true">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-subtle" />
      <div className="rounded-xl border border-border bg-card p-4">
        <ProductGridSkeleton />
      </div>
      <span className="sr-only">Loading products</span>
    </div>
  );
}
