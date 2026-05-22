'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getRoutine } from '@/lib/repo/routines';
import { createWorkout } from '@/lib/repo/workouts';
import { createSet, putSet } from '@/lib/repo/sets';

function FromRoutineInner() {
  const sp = useSearchParams();
  const id = sp?.get('id') ?? '';
  const router = useRouter();

  useEffect(() => {
    (async () => {
      if (!id) {
        router.replace('/routines');
        return;
      }
      const r = await getRoutine(id);
      if (!r) {
        router.replace('/routines');
        return;
      }
      const w = await createWorkout({ title: r.name, routineId: r.id });
      let order = 0;
      for (const re of r.exercises) {
        for (let i = 0; i < re.targetSets; i++) {
          const s = createSet({
            workoutId: w.id,
            exerciseId: re.exerciseId,
            setIndex: i,
            weight: re.targetWeight ?? 0,
            reps: re.targetReps ?? 0,
            completed: false,
            kind: 'working',
          });
          s.performedAt = new Date(Date.now() + order).toISOString();
          await putSet(s);
          order += 1;
        }
      }
      router.replace(`/workout/session?id=${w.id}`);
    })();
  }, [id, router]);

  return <p className="text-ink-muted py-10 text-center">ルーティンからセッションを生成中…</p>;
}

export default function FromRoutinePage() {
  return (
    <Suspense fallback={<p className="text-ink-muted py-10 text-center">読み込み中…</p>}>
      <FromRoutineInner />
    </Suspense>
  );
}
