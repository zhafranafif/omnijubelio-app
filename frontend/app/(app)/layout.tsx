
import type { ReactNode } from "react";
import { Suspense } from "react";
import Sidebar from "@/components/layout/Sidebar";
import UserMenu from "@/components/layout/UserMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ProductModal from "@/features/products/ProductModal";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex h-dvh overflow-hidden bg-sidebar">
        <Sidebar
          userMenu={
            <Suspense
              fallback={
                <div
                  className="mt-auto flex items-center gap-3 border-t border-sidebar-border px-2 pt-4"
                  aria-hidden="true"
                >
                  <div className="size-9 shrink-0 rounded-full bg-sidebar-accent" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3 w-24 animate-pulse rounded bg-sidebar-accent" />
                    <div className="h-2.5 w-32 animate-pulse rounded bg-sidebar-accent" />
                  </div>
                  <div className="size-9 shrink-0" />
                </div>
              }
            >
              <UserMenu />
            </Suspense>
          }
        />
        <div className="h-full min-h-0 min-w-0 flex-1 overflow-hidden p-3 pt-14 md:pt-3">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl bg-card">
            <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background px-4 pb-8 pt-4 sm:px-6 lg:px-8">
              {children}
            </main>
          </div>
        </div>
      </div>
      <ProductModal />
      <ConfirmDialog />
    </>
  );
}