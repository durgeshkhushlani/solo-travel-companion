import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as adminApi from '../../api/admin.js';
import { errorMessage } from '../../api/errors.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ErrorText } from '../../components/FormField.jsx';
import { useConfirm } from '../../components/Confirm.jsx';

const STAT_LABELS = { users: 'Users', plans: 'Travel Plans', requests: 'Join Requests', messages: 'Messages' };

export default function AdminDashboard() {
  const { user: me } = useAuth();
  const confirm = useConfirm();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, u, p] = await Promise.all([adminApi.getStats(), adminApi.listUsers(), adminApi.listAdminPlans()]);
      setStats(s);
      setUsers(u.items);
      setPlans(p.items);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = (fn) => async () => {
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const toggleActive = async (u) => {
    if (u.active) {
      const sure = await confirm({
        title: `Deactivate ${u.name}?`,
        message: `${u.name} will not be able to log in. Their data is kept, and you can reactivate them later.`,
        confirmLabel: 'Deactivate',
      });
      if (!sure) return;
    }
    await act(() => adminApi.setUserActive(u.id, !u.active))();
  };

  const deleteForever = async (p) => {
    const sure = await confirm({
      title: 'Delete this trip permanently?',
      message: `"${p.title}", its Companions and its Join Requests will be erased from the database.`,
      warning: 'This is permanent and cannot be reversed. If you only want it off the site for now, use Hide instead.',
      confirmLabel: 'Delete permanently',
    });
    if (sure) await act(() => adminApi.deleteAdminPlan(p.id))();
  };

  const hide = async (p) => {
    const sure = await confirm({
      title: 'Hide this trip?',
      message: `"${p.title}" will disappear for everyone, including its Host. You can restore it any time.`,
      confirmLabel: 'Hide trip',
      danger: false,
    });
    if (sure) await act(() => adminApi.hideAdminPlan(p.id))();
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <h1 className="text-2xl font-semibold">Admin Panel</h1>
      <ErrorText>{error}</ErrorText>

      <section aria-label="Platform Stats">
        <h2 className="mb-2 text-lg font-semibold">Platform Stats</h2>
        {stats && (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(STAT_LABELS).map(([key, label]) => (
              <div key={key} className="panel p-3">
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="text-xl font-semibold">{stats[key]}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Users</h2>
        <ul className="panel divide-y">
          {users.map((u) => (
            <li key={u.id} className="flex items-center justify-between gap-2 p-3">
              <span>
                <Link to={`/profile/${u.id}`} className="text-teal-700 hover:underline">{u.name}</Link>
                <span className="ml-2 text-xs text-slate-500">{u.role}{u.active ? '' : ' - deactivated'}</span>
              </span>
              <button
                type="button"
                disabled={u.id === me?.id}
                onClick={() => toggleActive(u)}
                aria-label={`${u.active ? 'Deactivate' : 'Reactivate'} ${u.name}`}
                className="rounded-lg border px-3 py-1 disabled:opacity-40"
              >
                {u.active ? 'Deactivate' : 'Reactivate'}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Travel Plans</h2>
        <ul className="panel divide-y">
          {plans.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <span>
                <Link to={`/plans/${p.id}`} className="text-teal-700 hover:underline">{p.title}</Link>
                {p.hidden && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold">Hidden</span>}
              </span>
              <span className="flex gap-2">
                {p.hidden ? (
                  <button type="button" aria-label={`Restore ${p.title}`} onClick={act(() => adminApi.restoreAdminPlan(p.id))} className="rounded-full border border-teal-700 px-3 py-1 text-sm font-semibold text-teal-700">
                    Restore
                  </button>
                ) : (
                  <button type="button" aria-label={`Hide ${p.title}`} onClick={() => hide(p)} className="rounded-full border border-slate-400 px-3 py-1 text-sm font-semibold">
                    Hide
                  </button>
                )}
                <button type="button" aria-label={`Delete ${p.title} permanently`} onClick={() => deleteForever(p)} className="rounded-full border border-red-700 px-3 py-1 text-sm font-semibold text-red-700">
                  Delete permanently
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
