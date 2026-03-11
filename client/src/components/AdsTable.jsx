import dayjs from 'dayjs';
import { formatFloat, formatInt, formatPct } from '../lib/format';

export default function AdsTable({ ads }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
        <thead>
          <tr className="text-xs uppercase tracking-wider text-slate-400">
            <th className="px-3 py-1">Competitor</th>
            <th className="px-3 py-1">Creative</th>
            <th className="px-3 py-1">Copy</th>
            <th className="px-3 py-1">Runtime</th>
            <th className="px-3 py-1">CTR</th>
            <th className="px-3 py-1">Conversions</th>
            <th className="px-3 py-1">Engagement</th>
            <th className="px-3 py-1">Score</th>
          </tr>
        </thead>
        <tbody>
          {ads.slice(0, 50).map((ad) => (
            <tr key={ad.id} className="rounded-xl bg-slate-900/40 text-slate-200">
              <td className="rounded-l-xl px-3 py-2 font-medium text-slate-100">{ad.competitor_name}</td>
              <td className="px-3 py-2 capitalize">{ad.creative_type}</td>
              <td className="max-w-sm px-3 py-2 text-slate-300">{ad.ad_copy?.slice(0, 78) || 'N/A'}</td>
              <td className="px-3 py-2">
                {formatFloat(ad.runtime_days, 1)}d
                <p className="text-xs text-slate-500">Seen {dayjs(ad.last_seen_at).format('MMM D')}</p>
              </td>
              <td className="px-3 py-2">{formatPct(ad.ctr)}</td>
              <td className="px-3 py-2">{formatInt(ad.conversions)}</td>
              <td className="px-3 py-2">{formatInt(ad.engagement_total)}</td>
              <td className="rounded-r-xl px-3 py-2 font-semibold text-cyan-200">{formatFloat(ad.performance_score, 1)}</td>
            </tr>
          ))}
          {!ads.length && (
            <tr>
              <td className="px-3 py-4 text-slate-400" colSpan={8}>
                No ads found for selected filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
