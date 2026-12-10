"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  Boxes,
  Menu,
  X,
} from "lucide-react";
import SidebarNav from "@/components/layout/SidebarNav";

function SidebarContent({
  onNavigate,
  userMenu,
}: {
  onNavigate?: () => void;
  userMenu: ReactNode;
}) {
  return (
    <>
      <div className="flex h-11 items-center gap-3 px-2">
        <div className="grid size-9 place-items-center rounded-lg border border-sidebar-border bg-sidebar-accent">
          <Boxes className="size-5 text-sidebar-ring" />
        </div>
        <div>
          <p className="font-heading text-[17px] font-semibold leading-5">OmniJubelio</p>
          <p className="mt-0.5 text-[11px] text-sidebar-muted">Operations</p>
        </div>
      </div>

      <div className="mt-8">
        <SidebarNav onNavigate={onNavigate} />
      </div>
      {userMenu}
    </>
  );
}

export default function Sidebar({ userMenu }: { userMenu: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements =
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-sidebar px-4 py-5 text-sidebar-foreground md:flex">
        <SidebarContent userMenu={userMenu} />
      </aside>

      <button
        ref={triggerRef}
        type="button"
        aria-label="Open navigation menu"
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-3 z-40 grid size-10 place-items-center rounded-lg border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-md transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring md:hidden"
      >
        <Menu className="size-5" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-foreground/55 backdrop-blur-[2px]"
          />
          <div
            ref={panelRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Main navigation"
            className="relative z-10 flex h-full w-[min(85vw,18rem)] flex-col bg-sidebar px-4 py-5 text-sidebar-foreground shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-end">
              <button
                ref={closeRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsOpen(false)}
                className="grid size-9 place-items-center rounded-lg text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring"
              >
                <X className="size-5" />
              </button>
            </div>
            <SidebarContent onNavigate={() => setIsOpen(false)} userMenu={userMenu} />
          </div>
        </div>
      )}
    </>
  );
}
