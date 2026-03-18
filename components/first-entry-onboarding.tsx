import Link from "next/link";

export function FirstEntryOnboarding() {
  return (
    <article className="card space-y-3 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">Start Here</p>
      <h2 className="text-2xl font-bold tracking-tight">Log your first DSA entry in under 30 seconds</h2>
      <p className="text-sm opacity-80">
        Add one solved problem today to kick off streak tracking, unlock progression, and quest scoring.
      </p>

      <ol className="grid gap-2 text-sm">
        <li className="rounded-lg border border-border-color p-2.5">1. Pick a problem title and topic.</li>
        <li className="rounded-lg border border-border-color p-2.5">2. Choose difficulty and mark hint usage honestly.</li>
        <li className="rounded-lg border border-border-color p-2.5">3. Save entry and watch points + streak update instantly.</li>
      </ol>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/add"
          className="btn-gloss px-4 py-2 text-sm font-medium"
        >
          Add First Entry
        </Link>
        <Link
          href="/history"
          className="rounded-full border border-border-color bg-surface/75 px-4 py-2 text-sm backdrop-blur hover:border-accent"
        >
          View History
        </Link>
      </div>
    </article>
  );
}
