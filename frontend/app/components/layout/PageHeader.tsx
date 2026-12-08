"use client";

import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProductModalStore } from "@/features/products/modal-store";

export default function PageHeader({
  currentWorkspace,
  showProductAction = false,
}: {
  currentWorkspace: string;
  showProductAction?: boolean;
}) {
  const openProductModal = useProductModalStore((state) => state.open);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border-subtle px-4 sm:px-6 lg:px-8">
      <p className="hidden text-[13px] text-subtle-foreground sm:block">
        Workspace <span className="mx-2 text-border">/</span> {currentWorkspace}
      </p>
      <div className="ml-auto flex items-center gap-2">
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
          <Button
            onClick={() => openProductModal()}
            className="h-9 gap-2 bg-primary px-3 text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add product</span>
          </Button>
        )}
      </div>
    </header>
  );
}
