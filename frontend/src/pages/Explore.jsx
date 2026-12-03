import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listPlans } from '../api/plans.js';
import { errorMessage } from '../api/errors.js';
import PlanCard from '../components/PlanCard.jsx';
import RecommendedStrip from '../components/RecommendedStrip.jsx';
import FormField, { ErrorText } from '../components/FormField.jsx';
import TagPicker from '../components/TagPicker.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PAGE_SIZE = 9;
const EMPTY_FILTERS = { q: '', interest: [], from: '', to: '', openOnly: false };

// Only send filters the User actually filled in.
export function buildParams(filters, page) {
  const params = { page, pageSize: PAGE_SIZE };
  if (filters.q.trim()) params.q = filters.q.trim();
  if (filters.interest.length > 0) params.interest = filters.interest.join(',');
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  if (filters.openOnly) params.openOnly = true;
  return params;
}

// Opens the Travel Assistant with a friendly note about why the person landed there.
function AskAiLink({ className = '' }) {
  return (
    <Link
      to="/assistant"
      state={{ fromExplore: true }}
      className={`rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-sm font-bold text-white shadow ${className}`}
    >
      ✨ Ask AI
    </Link>
  );
}

export default function Explore() {
  const { user } = useAuth();
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    listPlans(buildParams(applied, page))
      .then((result) => !cancelled && (setData(result), setError('')))
      .catch((err) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [applied, page]);

  const change = (e) => {
    const { name, type, checked, value } = e.target;
    setDraft({ ...draft, [name]: type === 'checkbox' ? checked : value });
  };

  function search(e) {
    e.preventDefault();
    setPage(1);
    setApplied(draft);
  }

  const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Explore Feed</h1>
      {user && <RecommendedStrip />}
      <form onSubmit={search} className="mb-6 grid gap-3 panel p-4 sm:grid-cols-4">
        <FormField label="Search" id="q" name="q" value={draft.q} onChange={change} />
        <FormField label="From" id="from" name="from" type="date" value={draft.from} onChange={change} />
        <FormField label="To" id="to" name="to" type="date" value={draft.to} onChange={change} />
        <div className="sm:col-span-4">
          <TagPicker label="Interests" value={draft.interest} onChange={(interest) => setDraft({ ...draft, interest })} />
        </div>
        <div className="flex items-end gap-3">
          <label className="flex items-center gap-1 text-sm">
            <input type="checkbox" name="openOnly" checked={draft.openOnly} onChange={change} />
            Open only
          </label>
          <button type="submit" className="rounded-lg bg-teal-700 px-3 py-2 text-white">Search</button>
        </div>
      </form>
      <ErrorText>{error}</ErrorText>
      {data.items.length === 0 && !error && (
        <div className="panel mb-4 p-6 text-center">
          <p className="text-4xl" aria-hidden="true">🧭</p>
          <p className="mt-1 font-semibold text-slate-700">No Travel Plans match.</p>
          <p className="text-sm text-slate-600">Can't find your trip? Let AI help you pick one!</p>
          <AskAiLink className="mt-3 inline-block" />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
      </div>
      {data.items.length > 0 && user && (
        <p className="mt-6 text-center text-sm text-slate-700">
          Still not feeling it? <AskAiLink />
        </p>
      )}
      <nav className="mt-6 flex items-center justify-center gap-4" aria-label="Pagination">
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Previous</button>
        <span>Page {page} of {lastPage}</span>
        <button type="button" disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1 disabled:opacity-40">Next</button>
      </nav>
    </main>
  );
}
