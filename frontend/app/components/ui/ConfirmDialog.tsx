"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useConfirmDialogStore } from "@/components/ui/confirm-dialog-store";

export default function ConfirmDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = useConfirmDialogStore((state) => state.isOpen);
  const title = useConfirmDialogStore((state) => state.title);
  const description = useConfirmDialogStore((state) => state.description);
  const confirmLabel = useConfirmDialogStore((state) => state.confirmLabel);
  const error = useConfirmDialogStore((state) => state.error);
  const isConfirming = useConfirmDialogStore((state) => state.isConfirming);
  const close = useConfirmDialogStore((state) => state.close);
  const confirm = useConfirmDialogStore((state) => state.confirm);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      aria-busy={isConfirming}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md border-0 bg-transparent p-0 text-foreground backdrop:bg-foreground/50"
    >
      <div className="rounded-2xl border border-border bg-background p-5 shadow-2xl sm:p-6">
        <h2 id="confirm-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p
          id="confirm-dialog-description"
          className="mt-2 text-sm text-muted-foreground"
        >
          {description}
        </p>

        {error && (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={isConfirming}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void confirm()}
            disabled={isConfirming}
          >
            {isConfirming ? "Deleting…" : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
