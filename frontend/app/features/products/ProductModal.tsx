"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProductStore } from "@/features/products/product-store";
import { useProductModalStore } from "@/features/products/modal-store";
import { clientApi } from "@/lib/client-api";
import type {
  ApiEnvelope,
  CreateProductInput,
  Product,
  UpdateProductInput,
} from "@/lib/api-types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const isOpen = useProductModalStore((state) => state.isOpen);
  const mode = useProductModalStore((state) => state.mode);
  const selectedProduct = useProductModalStore((state) => state.product);
  const closeModal = useProductModalStore((state) => state.close);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    formRef.current?.reset();
    setError(null);
  }, [isOpen, mode, selectedProduct]);

  const handleClose = () => {
    setError(null);
    closeModal();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const rawPrice = String(formData.get("price") ?? "").trim();
    const price = Number(rawPrice);
    if (!rawPrice || !Number.isFinite(price) || price < 0) {
      setError("Enter a valid product price.");
      setIsSubmitting(false);
      return;
    }

    const title = String(formData.get("title") ?? "").trim();
    const image = String(formData.get("image") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!title) {
      setError("Enter a product name.");
      setIsSubmitting(false);
      return;
    }
    if (mode === "create" && !image) {
      setError("Enter an image URL.");
      setIsSubmitting(false);
      return;
    }

    if (mode === "update" && !selectedProduct) {
      setError("Select a product to update.");
      setIsSubmitting(false);
      return;
    }

    try {
      if (mode === "update" && selectedProduct) {
        const product: UpdateProductInput = {
          title,
          price,
          image: image || null,
          description: description || null,
        };
        await clientApi<ApiEnvelope<Product>>(
          `/api/products/${encodeURIComponent(selectedProduct.sku)}`,
          {
            method: "PUT",
            body: JSON.stringify(product),
          },
        );
      } else {
        const product: CreateProductInput = {
          sku: String(formData.get("sku") ?? "").trim(),
          title,
          price,
          image,
          ...(description ? { description } : {}),
        };
        if (!product.sku) {
          setError("Enter a product SKU.");
          setIsSubmitting(false);
          return;
        }

        await clientApi<ApiEnvelope<Product>>("/api/products", {
          method: "POST",
          body: JSON.stringify(product),
        });
      }

      useProductStore.getState().reset();
      handleClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : `Could not ${mode === "update" ? "update" : "create"} product.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDetail = mode === "detail";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="product-modal-title"
      onClose={handleClose}
      onCancel={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg border-0 bg-transparent p-0 text-foreground backdrop:bg-foreground/50"
    >
      <div className="rounded-2xl border border-border bg-background p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="product-modal-title" className="text-xl font-semibold">
              {mode === "detail"
                ? "Product details"
                : mode === "update"
                  ? "Update product"
                  : "Add product"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "detail"
                ? "Review this product in your inventory catalog."
                : mode === "update"
                  ? "Update the product details in your inventory catalog."
                  : "Add a product to your inventory catalog."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        {isDetail ? (
          selectedProduct ? (
            <div className="mt-5 space-y-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">Product name</dt>
                  <dd className="break-words text-sm font-medium">{selectedProduct.title}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">SKU</dt>
                  <dd className="break-words font-mono text-sm">{selectedProduct.sku}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">Price</dt>
                  <dd className="text-sm font-medium">{currency.format(selectedProduct.price)}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">Stock</dt>
                  <dd className="text-sm font-medium">{selectedProduct.stock}</dd>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">Image URL</dt>
                  <dd className="break-all text-sm">
                    {selectedProduct.image || "No image provided."}
                  </dd>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">Description</dt>
                  <dd className="whitespace-pre-wrap break-words text-sm">
                    {selectedProduct.description || "No description provided."}
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end pt-2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-destructive" role="alert">
              Product details are unavailable.
            </p>
          )
        ) : (
          <form ref={formRef} className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <label className="block space-y-1.5 text-sm font-medium">
              SKU
              <Input
                name="sku"
                defaultValue={selectedProduct?.sku ?? ""}
                required={mode === "create"}
                disabled={mode === "update"}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Product name
              <Input name="title" defaultValue={selectedProduct?.title ?? ""} required />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Price
              <Input
                name="price"
                type="number"
                min="0"
                step="0.01"
                defaultValue={selectedProduct?.price ?? ""}
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Image URL
              <Input
                name="image"
                type="url"
                defaultValue={selectedProduct?.image ?? ""}
                required={mode === "create"}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              Description
              <textarea
                name="description"
                rows={3}
                defaultValue={selectedProduct?.description ?? ""}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Saving…"
                  : mode === "update"
                    ? "Update product"
                    : "Save product"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
