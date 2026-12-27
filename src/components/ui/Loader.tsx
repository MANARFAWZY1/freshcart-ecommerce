export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function ProductGridSkeleton({ items = 8 }: { items?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-3">
          <div className="mb-3 h-40 rounded-xl bg-slate-100" />
          <div className="mb-2 h-3 w-1/2 rounded bg-slate-100" />
          <div className="mb-3 h-3 w-4/5 rounded bg-slate-100" />
          <div className="h-8 rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export default function Loader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-slate-500">
      <Spinner />
      {label}
    </div>
  );
}
