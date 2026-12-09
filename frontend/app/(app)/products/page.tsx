import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductInfiniteGrid from "@/features/products/ProductInfiniteGrid";
import PageHeader from "@/components/layout/PageHeader";

export default function ProductsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader currentWorkspace="Products" showProductAction />
      <div className="mt-7 flex min-h-0 flex-1 flex-col">
        <div className="mx-auto flex h-full min-h-0 w-full max-w-[1600px] flex-col">
          <div className="flex shrink-0 flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle-foreground">Inventory</p>
              <h1 className="mt-1 text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-foreground sm:text-[36px] sm:leading-[44px] sm:tracking-[-0.5px]">
                Products
              </h1>
            </div>
          </div>
          <div className="mt-3 flex min-h-0 w-full flex-1 flex-col">
            <ProductInfiniteGrid />
          </div>
        </div>
      </div>
    </div>
  );
}
