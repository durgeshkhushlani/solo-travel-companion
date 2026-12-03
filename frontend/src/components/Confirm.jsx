import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ConfirmContext = createContext(null);

// `const confirm = useConfirm(); if (!(await confirm({ title, message, confirmLabel }))) return;`
// Anything risky asks first, says what will happen, and focuses the safe button.
export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm needs a ConfirmProvider');
  return confirm;
}

export function ConfirmProvider({ children }) {
  const [ask, setAsk] = useState(null);
  const cancelButton = useRef(null);

  const confirm = useCallback(
    (options) => new Promise((resolve) => setAsk({ ...options, resolve })),
    []
  );
  const close = (answer) => {
    ask.resolve(answer);
    setAsk(null);
  };

  useEffect(() => {
    if (!ask) return undefined;
    cancelButton.current?.focus();
    const onKey = (e) => e.key === 'Escape' && close(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {ask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="panel w-full max-w-sm p-6">
            <p className="text-3xl" aria-hidden="true">{ask.danger === false ? '🤔' : '⚠️'}</p>
            <h2 id="confirm-title" className="mt-2 text-lg font-bold">{ask.title}</h2>
            <p className="mt-1 text-sm text-slate-700">{ask.message}</p>
            {ask.warning && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{ask.warning}</p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                ref={cancelButton}
                type="button"
                onClick={() => close(false)}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold"
              >
                {ask.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => close(true)}
                className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${
                  ask.danger === false ? 'bg-teal-700' : 'bg-red-700'
                }`}
              >
                {ask.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
