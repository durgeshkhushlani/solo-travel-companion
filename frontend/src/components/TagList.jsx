import { interestEmoji, interestLabel } from '../utils/interests.js';

// Read-only interest chips. `limit` keeps cards tidy; the rest become "+n".
export default function TagList({ tags = [], limit, empty }) {
  if (tags.length === 0) return empty ? <p className="text-sm text-slate-500">{empty}</p> : null;
  const shown = limit ? tags.slice(0, limit) : tags;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Interests">
      {shown.map((tag) => (
        <li key={tag} className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
          <span aria-hidden="true">{interestEmoji(tag)} </span>
          {interestLabel(tag)}
        </li>
      ))}
      {shown.length < tags.length && (
        <li className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
          +{tags.length - shown.length}
        </li>
      )}
    </ul>
  );
}
