'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BottomNav } from './BottomNav';
import { Toaster } from './Toast';
import { seedIfNeeded } from '@/lib/seed';
import { registerServiceWorker } from '@/lib/pwa';
import { RestTimerBanner } from './RestTimerBanner';

export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [bootError, setBootError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const pathname = usePathname() ?? '/';

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await seedIfNeeded();
        if (mounted) setReady(true);
      } catch (e) {
        if (mounted) {
          setBootError(e instanceof Error ? e.message : String(e));
          setReady(true);
        }
      }
    })();
    registerServiceWorker();
    return () => {
      mounted = false;
    };
  }, []);

  const isWorkoutSession = pathname.startsWith('/workout/session');
  const hideBottom = isWorkoutSession;

  return (
    <div className="min-h-dvh flex flex-col">
      <RestTimerBanner />
      <main
        className="flex-1 mx-auto w-full max-w-screen-sm px-4"
        style={{
          paddingBottom: hideBottom ? '5rem' : '5.5rem',
          paddingTop: '0.5rem',
        }}
      >
        {bootError ? (
          <div className="card my-4">
            <p className="text-danger font-bold">初期化に失敗しました</p>
            <p className="text-ink-muted text-sm mt-2">{bootError}</p>
            <p className="text-ink-muted text-sm mt-2">
              プライベートブラウジングでは IndexedDB が無効化されることがあります。通常モードでお試しください。
            </p>
          </div>
        ) : ready ? (
          children
        ) : (
          <div className="flex items-center justify-center py-20 text-ink-muted">読み込み中…</div>
        )}
      </main>
      {!hideBottom && <BottomNav />}
      <Toaster />
    </div>
  );
};
