import PageHeader from "@/components/layout/PageHeader";
import AdjustmentTable from "@/features/adjustments/AdjustmentTable";

export default function AdjustmentsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader currentWorkspace="Adjustments" />
      <div className="mt-7 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle-foreground">
            Inventory
          </p>
          <h1 className="mt-1 text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-foreground sm:text-[36px] sm:leading-[44px] sm:tracking-[-0.5px]">
            Adjustments
          </h1>
        </div>
        <AdjustmentTable />
      </div>
    </div>
  );
}
