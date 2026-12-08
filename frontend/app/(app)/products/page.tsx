import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductInfiniteGrid from "@/features/products/ProductInfiniteGrid";
import PageHeader from "@/components/layout/PageHeader";

export default function ProductsPage() {
  return (
    <>
    <PageHeader currentWorkspace="Products" showProductAction />
    <div className="mt-7">
      <div className="mx-auto max-w-[1600px]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle-foreground">Monday, 8 December</p>
                <h1 className="mt-1 text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-foreground sm:text-[36px] sm:leading-[44px] sm:tracking-[-0.5px]">
                  Good morning, Alya
                </h1>
              </div>
              <Button variant="outline" className="h-9 self-start border-border bg-card px-3 sm:self-auto">
                Last 30 days
                <ChevronDown className="size-4" />
              </Button>
            </div>

            <div className="w-full mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.7fr)]">
              <ProductInfiniteGrid />
            </div>
      </div>
    </div>
    </>
  );
}
