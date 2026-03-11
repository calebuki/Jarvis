const lookbackOptions = [7, 14, 30, 60, 90];

export default function HeaderControls({
  competitors,
  filters,
  onChange,
  onSync,
  onRefreshInsights,
  exportUrl,
  busy,
}) {
  return (
    <div className="glass rounded-2xl p-4 md:p-5">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <label className="text-sm text-slate-300">
          Competitor
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-slate-100"
            value={filters.competitorId}
            onChange={(event) => onChange({ competitorId: event.target.value })}
          >
            <option value="">All competitors</option>
            {competitors.map((competitor) => (
              <option key={competitor.id} value={competitor.id}>
                {competitor.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-300">
          Creative Type
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-slate-100"
            value={filters.creativeType}
            onChange={(event) => onChange({ creativeType: event.target.value })}
          >
            <option value="">All types</option>
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="carousel">Carousel</option>
          </select>
        </label>

        <label className="text-sm text-slate-300">
          Lookback
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-slate-100"
            value={filters.lookbackDays}
            onChange={(event) => onChange({ lookbackDays: Number(event.target.value) })}
          >
            {lookbackOptions.map((days) => (
              <option key={days} value={days}>
                {days} days
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-300">
          Sort Ads By
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-slate-100"
            value={filters.sortBy}
            onChange={(event) => onChange({ sortBy: event.target.value })}
          >
            <option value="performance">Performance</option>
            <option value="engagement">Engagement</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </label>

        <div className="flex flex-wrap items-end gap-2">
          <button
            onClick={onSync}
            disabled={busy}
            className="rounded-lg bg-cyan-400/85 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
          >
            {busy ? 'Syncing...' : 'Sync Now'}
          </button>
          <button
            onClick={onRefreshInsights}
            disabled={busy}
            className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-100 transition hover:border-slate-400"
            type="button"
          >
            Regenerate
          </button>
          <a
            href={exportUrl}
            className="rounded-lg border border-emerald-300/50 px-3 py-2 text-sm text-emerald-200 transition hover:border-emerald-200"
          >
            Export CSV
          </a>
        </div>
      </div>
    </div>
  );
}
