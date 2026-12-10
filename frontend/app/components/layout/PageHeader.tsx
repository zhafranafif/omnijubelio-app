"use client";

import { useState } from "react";
import { Bell, Import, LoaderCircle, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProductModalStore } from "@/features/products/modal-store";
import { useProductStore } from "@/features/products/product-store";
import { http } from "@/lib/http";
import type { ApiEnvelope } from "@/lib/api-types";

interface ProductImportResult {
  fetched: number;
  inserted: number;
  skipped: number;
}

export default function PageHeader({
  currentWorkspace,
  showProductAction = false,
}: {
  currentWorkspace: string;
  showProductAction?: boolean;
}) {
  const openProductModal = useProductModalStore((state) => state.open);
  const [isImporting, setIsImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const importProduct = async () => {
    if (isImporting) return;

    setIsImporting(true);
    setImportFeedback(null);
    try {
      const result = await http<ApiEnvelope<ProductImportResult>>(
        "/api/product/import",
        { method: "POST" },
      );
      useProductStore.getState().reset();
      setImportFeedback({
        message: `${result.data.inserted} new products imported; ${result.data.skipped} already existed.`,
        isError: false,
      });
    } catch (error) {
      setImportFeedback({
        message: error instanceof Error ? error.message : "Could not import products.",
        isError: true,
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <header className="flex min-h-14 items-center justify-between border-b border-border-subtle px-4 py-1 sm:px-6 lg:px-8">
      <p className="hidden text-[13px] text-subtle-foreground sm:block">
        Workspace <span className="mx-2 text-border">/</span> {currentWorkspace}
      </p>
      <div className="ml-auto flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <label className="hidden h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-subtle-foreground md:flex">
            <Search className="size-4" />
            <span className="w-40 text-[13px]">Search workspace</span>
            <kbd className="rounded border border-kbd-border bg-kbd px-1.5 py-0.5 text-[10px]">
              Ctrl K
            </kbd>
          </label>
          <Button
            size="icon"
            variant="outline"
            aria-label="Notifications"
            className="size-9 border-border bg-card"
          >
            <Bell className="size-4" />
          </Button>
          {showProductAction && (
            <>
              <Button
                type="button"
                onClick={() => openProductModal()}
                className="h-9 gap-2 bg-primary px-3 text-primary-foreground hover:bg-primary-hover"
              >
                <Plus className="size-4" />
                <span className="hidden sm:inline">Add product</span>
              </Button>
              <Button
                type="button"
                onClick={() => void importProduct()}
                disabled={isImporting}
                aria-label={isImporting ? "Importing products" : "Import products"}
                variant="outline"
                className="h-9 gap-2 border-border bg-card px-3 text-foreground hover:bg-muted"
              >
                {isImporting ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Import className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {isImporting ? "Importing..." : "Import Product"}
                </span>
              </Button>
            </>
          )}
        </div>
        {importFeedback && (
          <p
            title={importFeedback.message}
            className={`max-w-28 truncate text-right text-[10px] sm:max-w-xs sm:text-xs ${importFeedback.isError ? "text-destructive" : "text-muted-foreground"}`}
            role={importFeedback.isError ? "alert" : "status"}
          >
            {importFeedback.message}
          </p>
        )}
      </div>
    </header>
  );
}
