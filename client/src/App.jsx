import { useCallback, useEffect, useMemo, useState } from 'react';
import { createCompetitor, fetchCompetitors, fetchDashboard, regenerateInsights, reportExportUrl, runSyncAll } from './api/dashboard';
import AdsTable from './components/AdsTable';
import AdTypeChart from './components/AdTypeChart';
import ClusterList from './components/ClusterList';
import CompetitorChart from './components/CompetitorChart';
import CompetitorManager from './components/CompetitorManager';
import HeaderControls from './components/HeaderControls';
import HeatmapTable from './components/HeatmapTable';
import InsightsList from './components/InsightsList';
import KpiGrid from './components/KpiGrid';
import Panel from './components/Panel';
import SyncTimeline from './components/SyncTimeline';
import TrendChart from './components/TrendChart';

const emptyDashboard = {
  summary: {},
  comparison: [],
  trends: [],
  clusters: [],
  heatmap: [],
  adTypes: [],
  insights: [],
  ads: [],
  syncRuns: [],
};

export default function App() {
  const [filters, setFilters] = useState({
    competitorId: '',
    creativeType: '',
    lookbackDays: 30,
    sortBy: 'performance',
  });
  const [competitors, setCompetitors] = useState([]);
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      try {
        setError('');
        const [competitorRows, dashboardRows] = await Promise.all([fetchCompetitors(), fetchDashboard(filters)]);
        setCompetitors(competitorRows);
        setDashboard(dashboardRows);
      } catch (loadError) {
        setError(loadError?.response?.data?.error || loadError.message || 'Failed to load dashboard data.');
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      loadData({ silent: true });
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [loadData]);

  async function handleCreateCompetitor(payload) {
    setBusy(true);
    try {
      await createCompetitor(payload);
      await loadData({ silent: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleSync() {
    setBusy(true);
    try {
      await runSyncAll();
      await loadData({ silent: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleRegenerateInsights() {
    setBusy(true);
    try {
      await regenerateInsights();
      await loadData({ silent: true });
    } finally {
      setBusy(false);
    }
  }

  const exportUrl = useMemo(() => reportExportUrl(filters), [filters]);

  return (
    <main className="relative mx-auto flex min-h-screen max-w-[1540px] flex-col gap-5 px-4 py-6 md:px-6 md:py-8">
      <div className="liquid-orb left-[-80px] top-[120px] h-56 w-56 bg-cyan-400/60 animate-float" />
      <div className="liquid-orb right-[3%] top-[50px] h-52 w-52 bg-emerald-300/45 animate-float" style={{ animationDelay: '1.4s' }} />

      <header className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/45 p-5 md:p-7">
        <p className="text-xs uppercase tracking-[0.28em] text-cyan-200">Jarvis Intelligence Console</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-100 md:text-4xl">Facebook Ad Market Intelligence</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-300 md:text-base">
          Monitor competitors in real time, detect top-performing creative clusters, and convert demographic context into immediate campaign actions.
        </p>
      </header>

      <CompetitorManager competitors={competitors} onCreate={handleCreateCompetitor} busy={busy} />

      <HeaderControls
        competitors={competitors}
        filters={filters}
        onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
        onSync={handleSync}
        onRefreshInsights={handleRegenerateInsights}
        exportUrl={exportUrl}
        busy={busy}
      />

      {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}

      {loading ? (
        <div className="glass rounded-2xl p-8 text-center text-slate-300">Loading intelligence feed...</div>
      ) : (
        <>
          <KpiGrid summary={dashboard.summary} />

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Competitive Landscape" subtitle="Ad volume and performance trend over time">
              <TrendChart trends={dashboard.trends} />
            </Panel>
            <Panel title="Competitor Comparison" subtitle="Who is running the most ads and scoring highest">
              <CompetitorChart competitors={dashboard.comparison} />
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Panel title="Creative Mix" subtitle="Ad format distribution across monitored accounts">
              <AdTypeChart breakdown={dashboard.adTypes} />
            </Panel>
            <Panel title="Demographic Heatmap" subtitle="Top interacting segments by age, gender, device" className="xl:col-span-2">
              <HeatmapTable heatmap={dashboard.heatmap} />
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Panel title="Ad Clusters" subtitle="Pattern discovery by creative and messaging angle">
              <ClusterList clusters={dashboard.clusters} />
            </Panel>
            <Panel title="Actionable Insights" subtitle="Priority-ranked recommendations" className="xl:col-span-2">
              <InsightsList insights={dashboard.insights} />
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Panel title="Real-time Ad Stream" subtitle="Latest running creatives with performance indicators" className="xl:col-span-2">
              <AdsTable ads={dashboard.ads} />
            </Panel>
            <Panel title="Sync Activity" subtitle="Recent ingestion and monitoring events">
              <SyncTimeline syncRuns={dashboard.syncRuns} />
            </Panel>
          </div>
        </>
      )}
    </main>
  );
}
