import dayjs from 'dayjs';

export default function SyncTimeline({ syncRuns }) {
  return (
    <ul className="space-y-2 text-sm">
      {syncRuns.slice(0, 6).map((run) => (
        <li key={run.id} className="rounded-lg border border-slate-700/70 bg-slate-900/35 px-3 py-2">
          <p className="font-medium text-slate-200">{run.message}</p>
          <p className="text-xs text-slate-500">
            {run.source} · {run.status} · {dayjs(run.created_at).format('MMM D, h:mm A')}
          </p>
        </li>
      ))}
      {!syncRuns.length && <li className="text-slate-400">No sync runs yet.</li>}
    </ul>
  );
}
