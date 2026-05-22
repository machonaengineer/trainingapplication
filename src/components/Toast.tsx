'use client';

import { useUI, type ToastTone } from '@/stores/uiStore';

const toneClass: Record<ToastTone, string> = {
  info: 'bg-bg-elev border-line text-ink',
  success: 'bg-accent/15 border-accent/40 text-accent',
  warn: 'bg-warn/15 border-warn/40 text-warn',
  danger: 'bg-danger/15 border-danger/40 text-danger',
};

export const Toaster = () => {
  const toasts = useUI((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed left-0 right-0 z-50 flex flex-col items-center gap-2"
      style={{ bottom: 'calc(env(safe-area-inset-bottom) + 5rem)' }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl border px-4 py-2 text-sm shadow-lg ${toneClass[t.tone]}`}
          role="status"
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};
