"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { http } from "@/lib/http";
import { useAdjustmentModalStore } from "@/features/adjustments/adjustment-modal-store";
import { useAdjustmentStore } from "@/features/adjustments/adjustment-store";
import type {
  CreateAdjustmentInput,
  PaginatedResponse,
  Product,
  UpdateAdjustmentInput,
} from "@/lib/api-types";

async function fetchProductOptions() {
  const limit = 100;
  const firstPage = await http<PaginatedResponse<Product>>(
    `/api/product?page=1&limit=${limit}`,
  );
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(firstPage.totalPages - 1, 0) }, (_, index) =>
      http<PaginatedResponse<Product>>(
        `/api/product?page=${index + 2}&limit=${limit}`,
      ),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((response) => response.data);
}

interface ProductOptionsResult {
  attempt: number;
  products?: Product[];
  error?: string;
}

export default function AdjustmentModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const isOpen = useAdjustmentModalStore((state) => state.isOpen);
  const mode = useAdjustmentModalStore((state) => state.mode);
  const adjustment = useAdjustmentModalStore((state) => state.adjustment);
  const closeModal = useAdjustmentModalStore((state) => state.close);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [productOptionsResult, setProductOptionsResult] =
    useState<ProductOptionsResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentProductOptions =
    productOptionsResult?.attempt === loadAttempt ? productOptionsResult : null;
  const products = currentProductOptions?.products ?? [];
  const productsError = currentProductOptions?.error ?? null;
  const isLoadingProducts =
    isOpen && mode === "create" && currentProductOptions === null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    formRef.current?.reset();
  }, [adjustment, isOpen, mode]);

  useEffect(() => {
    if (!isOpen || mode !== "create") return;

    let active = true;
    void fetchProductOptions()
      .then((result) => {
        if (active) {
          setProductOptionsResult({ attempt: loadAttempt, products: result });
        }
      })
      .catch((loadError) => {
        if (active) {
          setProductOptionsResult({
            attempt: loadAttempt,
            error: loadError instanceof Error
              ? loadError.message
              : "Could not load products.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen, loadAttempt, mode]);

  const handleClose = () => {
    if (isSubmitting) return;
    setError(null);
    setLoadAttempt(0);
    setProductOptionsResult(null);
    closeModal();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const rawQty = String(formData.get("qty") ?? "").trim();
    const qty = Number(rawQty);
    if (!rawQty || !Number.isInteger(qty)) {
      setError("Enter a whole-number quantity.");
      setIsSubmitting(false);
      return;
    }

    if (mode === "update" && !adjustment) {
      setError("Select an adjustment transaction to update.");
      setIsSubmitting(false);
      return;
    }

    try {
      if (mode === "create") {
        const input: CreateAdjustmentInput = {
          sku: String(formData.get("sku") ?? ""),
          qty,
        };
        if (!input.sku) {
          setError("Select a product SKU.");
          setIsSubmitting(false);
          return;
        }

        await http<{ message: string }>("/api/adjustment/create", {
          method: "POST",
          body: JSON.stringify(input),
        });
      } else if (adjustment) {
        const input: UpdateAdjustmentInput = { qty };
        await http<{ message: string }>(
          `/api/adjustment/${encodeURIComponent(adjustment.sku)}/${adjustment.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(input),
          },
        );
      }

      const store = useAdjustmentStore.getState();
      const pageToFetch =
        mode === "create"
          ? Math.max(1, Math.ceil((store.total + 1) / store.limit))
          : store.page;
      setError(null);
      setLoadAttempt(0);
      setProductOptionsResult(null);
      closeModal();
      void store.fetchPage(pageToFetch);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : `Could not ${mode === "create" ? "create" : "update"} adjustment.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit =
    !isSubmitting &&
    (mode === "update"
      ? adjustment !== null
      : !isLoadingProducts && !productsError && products.length > 0);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="adjustment-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg border-0 bg-transparent p-0 text-foreground backdrop:bg-foreground/50"
    >
      <div className="rounded-2xl border border-border bg-background p-5 shadow-2xl sm:p-6">
        <div>
          <h2 id="adjustment-modal-title" className="text-xl font-semibold">
            {mode === "create" ? "Add adjustment" : "Edit adjustment"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Record a quantity change for a product."
              : "Update the quantity for this transaction."}
          </p>
        </div>

        <form ref={formRef} className="mt-5 space-y-4" onSubmit={handleSubmit}>
          {mode === "create" ? (
            <label className="block space-y-1.5 text-sm font-medium">
              Product SKU
              <select
                name="sku"
                required
                disabled={!canSubmit}
                defaultValue=""
                className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
              >
                <option value="" disabled>
                  {isLoadingProducts ? "Loading products…" : "Select a product"}
                </option>
                {products.map((product) => (
                  <option key={product.sku} value={product.sku}>
                    {product.sku} — {product.title}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="space-y-1.5 text-sm font-medium">
              <p>Product SKU</p>
              <p className="rounded-md border border-input bg-muted/40 px-3 py-2 font-mono text-sm">
                {adjustment?.sku}
              </p>
            </div>
          )}

          <label className="block space-y-1.5 text-sm font-medium">
            Quantity
            <Input
              name="qty"
              type="number"
              step="1"
              defaultValue={adjustment?.qty ?? ""}
              required
            />
          </label>

          {isLoadingProducts && mode === "create" && (
            <p className="text-sm text-muted-foreground" role="status">
              Loading product SKUs…
            </p>
          )}
          {productsError && mode === "create" && (
            <div className="flex items-center justify-between gap-3" role="alert">
              <p className="text-sm text-destructive">{productsError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              >
                Retry
              </Button>
            </div>
          )}
          {!isLoadingProducts &&
            !productsError &&
            products.length === 0 &&
            mode === "create" && (
              <p className="text-sm text-muted-foreground">
                No products are available for adjustment.
              </p>
            )}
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
            <Button type="submit" disabled={!canSubmit}>
              {isSubmitting
                ? "Saving…"
                : mode === "create"
                  ? "Add adjustment"
                  : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
