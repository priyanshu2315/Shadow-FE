export function Skeleton({ className = "h-4 w-full" }) {
  return <div className={`animate-pulse rounded-[var(--radius-sm)] bg-border ${className}`} aria-hidden />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
