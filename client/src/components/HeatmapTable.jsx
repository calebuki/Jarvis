import clsx from 'clsx';

function intensityClass(value) {
  if (value >= 0.8) return 'bg-emerald-400/35 text-emerald-100';
  if (value >= 0.6) return 'bg-cyan-400/30 text-cyan-100';
  if (value >= 0.4) return 'bg-amber-400/25 text-amber-100';
  return 'bg-slate-700/45 text-slate-200';
}

export default function HeatmapTable({ heatmap }) {
  return (
    <div className="grid max-h-72 grid-cols-1 gap-2 overflow-auto pr-1">
      {heatmap.slice(0, 24).map((row, index) => (
        <div
          key={`${row.age_bucket}-${row.gender}-${row.device_type}-${index}`}
          className={clsx('grid grid-cols-[1fr_auto] items-center rounded-lg px-3 py-2 text-sm', intensityClass(row.avg_engagement_index))}
        >
          <div>
            <p className="font-medium">
              {row.age_bucket} {row.gender} ({row.device_type})
            </p>
            <p className="text-xs opacity-80">{row.location}</p>
          </div>
          <strong>{Number(row.avg_engagement_index).toFixed(2)}</strong>
        </div>
      ))}
      {!heatmap.length && <p className="text-sm text-slate-400">No demographic data yet.</p>}
    </div>
  );
}
