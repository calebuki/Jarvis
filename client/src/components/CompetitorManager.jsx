import { useMemo, useState } from 'react';

const initialForm = {
  name: '',
  facebookPageId: '',
  industry: '',
};

export default function CompetitorManager({ competitors, onCreate, busy }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const canSubmit = useMemo(() => form.name.trim().length >= 2 && !busy, [form.name, busy]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    try {
      setError('');
      await onCreate(form);
      setForm(initialForm);
    } catch (submissionError) {
      setError(submissionError?.response?.data?.error || submissionError.message || 'Failed to create competitor');
    }
  }

  return (
    <div className="glass rounded-2xl p-4 md:p-5">
      <div className="grid gap-4 xl:grid-cols-[1.2fr_2fr]">
        <form className="space-y-3" onSubmit={handleSubmit}>
          <h2 className="font-display text-lg font-semibold text-slate-100">Track Competitors</h2>
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-900/65 px-3 py-2 text-sm text-slate-100"
            placeholder="Brand name"
            value={form.name}
            onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))}
          />
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-900/65 px-3 py-2 text-sm text-slate-100"
            placeholder="Facebook page id (optional)"
            value={form.facebookPageId}
            onChange={(event) => setForm((state) => ({ ...state, facebookPageId: event.target.value }))}
          />
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-900/65 px-3 py-2 text-sm text-slate-100"
            placeholder="Industry"
            value={form.industry}
            onChange={(event) => setForm((state) => ({ ...state, industry: event.target.value }))}
          />
          {error ? <p className="text-xs text-red-300">{error}</p> : null}
          <button
            disabled={!canSubmit}
            className="rounded-lg bg-emerald-400/85 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-55"
            type="submit"
          >
            Add Competitor
          </button>
        </form>

        <div>
          <p className="mb-2 text-sm text-slate-400">Active monitoring list ({competitors.length})</p>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {competitors.map((competitor) => (
              <article key={competitor.id} className="rounded-lg border border-slate-700/70 bg-slate-900/40 p-3 text-sm text-slate-200">
                <p className="font-medium text-slate-100">{competitor.name}</p>
                <p className="mt-1 text-xs text-slate-400">{competitor.industry || 'Industry not set'}</p>
              </article>
            ))}
            {!competitors.length && <p className="text-sm text-slate-500">No competitors configured.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
