export default function ClusterList({ clusters }) {
  return (
    <div className="space-y-3">
      {clusters.slice(0, 8).map((cluster, index) => (
        <article key={`${cluster.creative_type}-${cluster.messaging_cluster}-${index}`} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">
          <header className="flex items-center justify-between gap-3">
            <p className="font-display text-sm text-slate-100">
              {cluster.creative_type} / {cluster.messaging_cluster}
            </p>
            <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-xs text-cyan-200">{cluster.ads_count} ads</span>
          </header>
          <p className="mt-2 text-xs text-slate-400">Avg score {cluster.avg_performance} | CTR {cluster.avg_ctr}%</p>
        </article>
      ))}
      {!clusters.length && <p className="text-sm text-slate-400">No clusters available.</p>}
    </div>
  );
}
