import { Link } from 'react-router-dom';
import { formatDateRange, spotsLeftText, STATUS_LABEL } from '../utils/format.js';

// A compact list of Travel Plans, used for "Trips hosted" and "Trips joined".
export default function TripList({ plans, empty }) {
  if (plans.length === 0) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="space-y-2">
      {plans.map((plan) => (
        <li key={plan.id} className="panel flex items-center justify-between gap-3 p-3">
          <div>
            <Link to={`/plans/${plan.id}`} className="font-semibold text-teal-700 hover:underline">{plan.title}</Link>
            <p className="text-sm text-slate-600">
              {plan.destination} · {formatDateRange(plan.startDate, plan.endDate)} · {spotsLeftText(plan)}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{STATUS_LABEL[plan.status]}</span>
        </li>
      ))}
    </ul>
  );
}
