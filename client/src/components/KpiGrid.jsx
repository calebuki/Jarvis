import { formatFloat, formatInt, formatPct } from '../lib/format';

const kpis = [
  { id: 'total_ads', label: 'Total Ads', format: formatInt },
  { id: 'active_ads', label: 'Running Now', format: formatInt },
  { id: 'competitors_tracked', label: 'Competitors', format: formatInt },
  { id: 'avg_performance', label: 'Avg Performance', format: (v) => formatFloat(v, 1) },
  { id: 'avg_ctr', label: 'Avg CTR', format: formatPct },
  { id: 'total_conversions', label: 'Conversions', format: formatInt },
];

export default function KpiGrid({ summary }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
      {kpis.map((item, index) => (
        <article
          key={item.id}
          className="glass rounded-xl p-4"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          <p className="kpi-title">{item.label}</p>
          <p className="kpi-value">{item.format(summary?.[item.id])}</p>
        </article>
      ))}
    </div>
  );
}
