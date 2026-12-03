import { Link } from 'react-router-dom';
import { formatDateRange, spotsLeftText, STATUS_LABEL } from '../utils/format.js';
import TagList from './TagList.jsx';

const STATUS_STYLE = {
  OPEN: 'bg-emerald-100 text-emerald-800',
  FULL: 'bg-amber-100 text-amber-800',
  CLOSED: 'bg-slate-200 text-slate-700',
};

// The whole card is one link: the title's link stretches over the card (after:absolute), so a
// click anywhere opens the trip while keyboard and screen-reader users still get a single link.
export default function PlanCard({ plan, reason }) {
  return (
    <article className="panel relative p-5 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-semibold">
          <Link to={`/plans/${plan.id}`} className="text-teal-700 after:absolute after:inset-0 after:content-[''] hover:underline">
            {plan.title}
          </Link>
        </h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[plan.status]}`}>
          {STATUS_LABEL[plan.status]}
        </span>
      </div>
      <p className="text-sm text-slate-700">{plan.destination}</p>
      <p className="text-sm text-slate-700">{formatDateRange(plan.startDate, plan.endDate)}</p>
      <div className="mt-2"><TagList tags={plan.interests} limit={3} /></div>
      <p className="mt-2 text-sm font-semibold">{spotsLeftText(plan)}</p>
      <p className="text-xs text-slate-600">Hosted by {plan.host.name}</p>
      {reason && <p className="mt-2 rounded-lg bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800">✨ {reason}</p>}
    </article>
  );
}
