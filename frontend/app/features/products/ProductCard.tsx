"use client";

import Image from "next/image";
import { useState } from "react";
import { Eye, Package, Pencil, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirmDialogStore } from "@/components/ui/confirm-dialog-store";
import { useProductModalStore } from "@/features/products/modal-store";
import { useProductStore } from "@/features/products/product-store";
import type { Product } from "@/lib/api-types";
import { http } from "@/lib/http";
import { currency } from "@/lib/utils";

function ProductImage({ product }: { product: Product }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-muted">
      {product.image && !hasError ? (
        <Image
          src={product.image}
          alt={product.title}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="grid h-full place-items-center text-muted-foreground" aria-hidden="true">
          <Package className="size-8" />
        </div>
      )}
    </div>
  );
}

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
        await http<{ message: string }>(
          `/api/product/${encodeURIComponent(sku)}`,
          { method: "DELETE" },
        );
        useProductStore.getState().reset();
      },
    });
  };

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-3">
      <div className="group/image relative">
        <ProductImage key={product.image ?? "no-image"} product={product} />
        <div className="absolute right-2 top-2 flex gap-1">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`View ${product.title} details`}
            onClick={() => openProductDetails(product)}
            className="bg-card/90 text-subtle-foreground shadow-sm hover:bg-card hover:text-primary-hover"
          >
            <Eye className="size-4" />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Edit ${product.title}`}
            onClick={() => openProductModal(product)}
            className="bg-card/90 text-subtle-foreground shadow-sm hover:bg-card hover:text-primary-hover"
          >
            <Pencil className="size-4" />
          </Button>
        </div>
      </div>

      <p className="mt-3 truncate font-mono text-[11px] text-subtle-foreground">
        {product.sku}
      </p>
      <h3 className="mt-1 truncate text-[14px] font-semibold text-foreground">
        {product.title}
      </h3>
      <p className="mt-1 min-h-10 line-clamp-2 text-[12px] text-muted-foreground">
        {product.description || "No description available."}
      </p>

      <div className="mt-auto flex items-center justify-between pt-3 text-[11px]">
        <span className="text-subtle-foreground">Stock</span>
        <span className="font-mono font-medium tabular-nums text-foreground">
          {product.stock}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-3">
        <div
          className="grid size-7 shrink-0 place-items-center rounded-full bg-product-icon text-product-icon-foreground"
          aria-hidden="true"
        >
          <Package className="size-3.5" />
        </div>
        <span className="sr-only">Price</span>
        <span className="ml-auto font-mono text-[12px] font-medium tabular-nums text-foreground">
          {currency.format(product.price)}
        </span>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={`Delete ${product.title}`}
          onClick={() => deleteProduct(product.sku)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash className="size-4" />
        </Button>
      </div>
    </article>
  );
}
