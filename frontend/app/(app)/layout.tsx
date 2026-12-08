
import type { ReactNode } from "react";
import Sidebar from "@/components/layout/Sidebar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ProductModal from "@/features/products/ProductModal";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex min-h-screen bg-sidebar">
        <Sidebar />
        <div className="min-w-0 flex-1 p-3 pt-14 md:pt-3">
          <div className="flex min-h-[calc(100vh-4.25rem)] flex-col overflow-hidden rounded-3xl bg-card md:min-h-[calc(100vh-24px)]">
            <main className="min-w-0 flex-1 bg-background px-4 pb-8 pt-4 sm:px-6 lg:px-8">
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