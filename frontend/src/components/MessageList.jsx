import { useEffect, useRef } from 'react';

// Shared by Chat and the Travel Assistant: `mine(m)` says which side a message is on, `time(m)`
// (optional) gives the small timestamp under it.
export default function MessageList({ messages, mine, text, time }) {
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'end' });
  }, [messages.length]);

  return (
    <ul className="flex flex-1 flex-col gap-2 overflow-y-auto p-3" aria-label="Messages">
      {messages.map((m, i) => {
        const when = time?.(m);
        return (
          <li
            key={m.id ?? i}
            className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
              mine(m) ? 'self-end bg-teal-700 text-white' : 'self-start bg-white shadow'
            }`}
          >
            {text(m)}
            {when && (
              <span className={`mt-0.5 block text-right text-[11px] ${mine(m) ? 'text-teal-100' : 'text-slate-500'}`}>
                {when}
              </span>
            )}
          </li>
        );
      })}
      <li ref={end} aria-hidden="true" />
    </ul>
  );
}
