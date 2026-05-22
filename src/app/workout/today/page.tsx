'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createWorkout, listWorkouts } from '@/lib/repo/workouts';
import { todayIsoDate } from '@/lib/format';

export default function TodayRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      const today = todayIsoDate();
      const all = await listWorkouts();
      const active = all.find((w) => !w.endedAt && w.date === today);
      if (active) {
        router.replace(`/workout/session?id=${active.id}`);
        return;
      }
      const w = await createWorkout({ title: undefined });
      router.replace(`/workout/session?id=${w.id}`);
    })();
  }, [router]);
  return <p className="text-ink-muted py-10 text-center">セッションを準備しています…</p>;
}
