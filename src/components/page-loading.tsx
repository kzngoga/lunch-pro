export function PageLoading() {
  return (
    <div data-loading role="status" aria-label="Loading" className="mx-auto flex w-full max-w-5xl animate-pulse flex-col gap-4 px-4 py-6">
      <div className="h-9 w-48 rounded-lg bg-border" />
      <div className="h-5 w-64 max-w-full rounded-lg bg-muted" />
      <div className="h-32 rounded-2xl bg-muted" />
      <div className="h-16 rounded-2xl bg-muted" />
      <div className="h-16 rounded-2xl bg-muted" />
    </div>
  );
}
