const priorityStyles = {
  1: 'border-coral/60 bg-coral/10 text-red-200',
  2: 'border-amber-300/60 bg-amber-400/10 text-amber-100',
  3: 'border-cyan-300/60 bg-cyan-400/10 text-cyan-100',
};

export default function InsightsList({ insights }) {
  return (
    <div className="space-y-3">
      {insights.slice(0, 6).map((insight) => (
        <article key={insight.id} className="rounded-xl border border-slate-700/70 bg-slate-900/35 p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-sm font-semibold text-slate-100">{insight.title}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] ${priorityStyles[insight.priority] || priorityStyles[3]}`}>
              P{insight.priority}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-300">{insight.message}</p>
          <p className="mt-2 text-xs text-slate-400">{insight.recommendation}</p>
        </article>
      ))}
      {!insights.length && <p className="text-sm text-slate-400">No insights generated yet.</p>}
    </div>
  );
}
