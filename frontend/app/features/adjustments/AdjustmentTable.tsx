"use client";

import { useEffect } from "react";
import { LoaderCircle, Pencil, Plus, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirmDialogStore } from "@/components/ui/confirm-dialog-store";
import AdjustmentModal from "@/features/adjustments/AdjustmentModal";
import { useAdjustmentModalStore } from "@/features/adjustments/adjustment-modal-store";
import { useAdjustmentStore } from "@/features/adjustments/adjustment-store";
import { useProductStore } from "@/features/products/product-store";
import { http } from "@/lib/http";
import type { Adjustment } from "@/lib/api-types";
import { currency, dateFormatter } from "@/lib/utils";

export default function AdjustmentTable() {
  const adjustments = useAdjustmentStore((state) => state.adjustments);
  const page = useAdjustmentStore((state) => state.page);
  const limit = useAdjustmentStore((state) => state.limit);
  const total = useAdjustmentStore((state) => state.total);
  const totalPages = useAdjustmentStore((state) => state.totalPages);
  const isLoading = useAdjustmentStore((state) => state.isLoading);
  const error = useAdjustmentStore((state) => state.error);
  const fetchPage = useAdjustmentStore((state) => state.fetchPage);
  const openForCreate = useAdjustmentModalStore((state) => state.openForCreate);
  const openForUpdate = useAdjustmentModalStore((state) => state.openForUpdate);
  const openConfirmDialog = useConfirmDialogStore((state) => state.open);

  useEffect(() => {
    void fetchPage(1);
  }, [fetchPage]);

  const handleDelete = (adjustment: Adjustment) => {
    openConfirmDialog({
      title: "Delete adjustment transaction?",
      description: `Delete transaction #${adjustment.id} for SKU ${adjustment.sku}? This cannot be undone.`,
      confirmLabel: "Delete transaction",
      onConfirm: async () => {
        await http<{ message: string }>(
          `/api/adjustment/${encodeURIComponent(adjustment.sku)}/${adjustment.id}`,
          { method: "DELETE" },
        );
        useProductStore.getState().reset();
        const store = useAdjustmentStore.getState();
        const pageToFetch =
          store.adjustments.length === 1 && store.page > 1
            ? store.page - 1
            : store.page;
        void store.fetchPage(pageToFetch);
      },
    });
  };

  return (
    <>
      <section className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">
              Adjustment transactions
            </h2>
            <p className="mt-0.5 text-[12px] text-subtle-foreground">
              {total} {total === 1 ? "transaction" : "transactions"}
            </p>
          </div>
          <Button
            onClick={openForCreate}
            disabled={isLoading}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            Add adjustment
          </Button>
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-3 p-8" role="alert">
            <p className="text-sm text-destructive-strong">{error}</p>
            <Button
              variant="outline"
              disabled={isLoading}
              onClick={() => void fetchPage(page)}
            >
              Try again
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="h-10 text-[11px] font-medium uppercase tracking-[0.08em] text-subtle-foreground">
                  <th className="px-5">Transaction</th>
                  <th className="px-4">SKU</th>
                  <th className="px-4">Quantity</th>
                  <th className="px-5">Created</th>
                  <th className="px-5">Amount</th>
                  <th className="px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adjustments.map((adjustment) => (
                  <tr
                    key={adjustment.id}
                    className="h-14 border-t border-border-subtle text-[13px]"
                  >
                    <td className="px-5 font-mono text-[12px]">#{adjustment.id}</td>
                    <td className="px-4 font-mono text-[12px]">{adjustment.sku}</td>
                    <td className="px-4 font-mono text-[12px] tabular-nums">
                      {adjustment.qty > 0 ? `+${adjustment.qty}` : adjustment.qty}
                    </td>
                    <td className="px-5 text-muted-foreground">
                      {dateFormatter.format(new Date(adjustment.created_at))}
                    </td>
                    <td className="px-5 font-mono text-[12px]">{currency.format(adjustment.amount)}</td>
                    <td className="px-5">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit adjustment ${adjustment.id}`}
                          disabled={isLoading}
                          onClick={() => openForUpdate(adjustment)}
                          className="size-8 text-subtle-foreground hover:text-primary-hover"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete adjustment ${adjustment.id}`}
                          disabled={isLoading}
                          onClick={() => handleDelete(adjustment)}
                          className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!isLoading && adjustments.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-32 text-center text-[13px] text-subtle-foreground"
                    >
                      No adjustment transactions found.
                    </td>
                  </tr>
                )}
                {isLoading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-32 border-t border-border-subtle"
                    >
                      <div
                        className="flex items-center justify-center gap-2 text-sm text-subtle-foreground"
                        role="status"
                        aria-live="polite"
                      >
                        <LoaderCircle className="size-4 animate-spin" />
                        Loading transactions…
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border px-5 py-3">
          <p className="text-[12px] text-subtle-foreground">
            Page {page} of {Math.max(totalPages, 1)}
            <span className="hidden sm:inline"> · {limit} per page</span>
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={isLoading || page <= 1}
              onClick={() => void fetchPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isLoading || totalPages === 0 || page >= totalPages}
              onClick={() => void fetchPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </section>
      <AdjustmentModal />
    </>
  );
}
