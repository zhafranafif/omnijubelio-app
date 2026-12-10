export default function ProductGridSkeleton() {
  return (
    <div
      className="grid w-full min-w-0 grid-cols-1 gap-3 mt-2 sm:grid-cols-2 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-xl border border-border bg-muted"
        />
      ))}
    </div>
  );
}
