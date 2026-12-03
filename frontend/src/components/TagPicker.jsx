import { INTERESTS, MAX_INTERESTS } from '../utils/interests.js';

// Pick interests from the fixed list. Nothing can be typed, so every tag means one thing.
export default function TagPicker({ label = 'Interests', value, onChange, max = MAX_INTERESTS }) {
  const full = value.length >= max;
  const toggle = (tag) =>
    onChange(value.includes(tag) ? value.filter((v) => v !== tag) : [...value, tag]);

  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-700">
        {label} <span className="font-normal text-slate-500">(pick up to {max})</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {INTERESTS.map(({ value: tag, label: name, emoji }) => {
          const on = value.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              onClick={() => toggle(tag)}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition disabled:opacity-40 ${
                on
                  ? 'border-teal-700 bg-teal-700 text-white shadow'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-teal-600'
              }`}
            >
              <span aria-hidden="true">{emoji} </span>
              {name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
