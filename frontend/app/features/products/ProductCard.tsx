"use client";

import { Eye, Package, Pencil, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirmDialogStore } from "@/components/ui/confirm-dialog-store";
import { useProductModalStore } from "@/features/products/modal-store";
import { useProductStore } from "@/features/products/product-store";
import type { Product } from "@/lib/api-types";
import { clientApi } from "@/lib/client-api";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductCard({ product }: { product: Product }) {
  const openProductModal = useProductModalStore((state) => state.openForUpdate);
  const openProductDetails = useProductModalStore((state) => state.openForDetails);
  const openConfirmDialog = useConfirmDialogStore((state) => state.open);

  const deleteProduct = (sku: string) => {
    openConfirmDialog({
      title: "Delete product?",
      description: `Delete "${product.title}" from your catalog? This cannot be undone.`,
      confirmLabel: "Delete product",
      onConfirm: async () => {
        await clientApi<{ message: string }>(
          `/api/products/${encodeURIComponent(sku)}`,
          { method: "DELETE" },
        );
        useProductStore.getState().reset();
      },
    });
  };

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-product-icon text-product-icon-foreground">
          <Package className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14px] font-semibold text-foreground">
            {product.title}
          </h3>
          <p className="mt-1 truncate font-mono text-[11px] text-subtle-foreground">
            {product.sku}
          </p>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`View ${product.title} details`}
          onClick={() => openProductDetails(product)}
          className="size-8 shrink-0 text-subtle-foreground hover:text-primary-hover"
        >
          <Eye className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`Edit ${product.title}`}
          onClick={() => openProductModal(product)}
          className="size-8 shrink-0 text-subtle-foreground hover:text-primary-hover"
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`Delete ${product.title}`}
          onClick={() => deleteProduct(product.sku)}
          className="size-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash className="size-4"/>
        </Button>

      </div>
      {product.description ? (
        <p className="mt-3 min-h-10 line-clamp-2 text-[12px] text-muted-foreground">
          {product.description}
        </p>
      ) : (
        <div className="mt-3 min-h-10" aria-hidden="true" />
      )}
      <div className="mt-auto flex items-end justify-between border-t border-border-subtle pt-3">
        <div>
          <p className="text-[11px] text-subtle-foreground">Price</p>
          <p className="mt-0.5 text-[13px] font-semibold text-foreground tabular-nums">
            {currency.format(product.price)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-subtle-foreground">Stock</p>
          <p className="mt-0.5 text-[13px] font-semibold text-foreground tabular-nums">
            {product.stock}
          </p>
        </div>
      </div>
    </article>
  );
}
