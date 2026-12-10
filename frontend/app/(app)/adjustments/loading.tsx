export default function AdjustmentsLoading() {
  return (
    <div className="mt-7 animate-pulse space-y-6" aria-busy="true">
      <div className="h-10 w-48 rounded-lg bg-subtle" />
      <div className="grid min-h-64 place-items-center rounded-xl border border-border bg-card">
        <div className="size-12 rounded-xl bg-subtle" />
      </div>
      <span className="sr-only">Loading adjustments</span>
    </div>
  );
}
