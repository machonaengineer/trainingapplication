'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Header } from '@/components/Header';
import { getExercise } from '@/lib/repo/exercises';
import { listSetsByExercise } from '@/lib/repo/sets';
import { listWorkouts } from '@/lib/repo/workouts';
import { estimateOneRm, isPRCandidate, setVolume } from '@/lib/calc';
import { formatWeight, formatDate, isoDateOf } from '@/lib/format';
import {
  BODY_PART_LABEL_JA,
  EQUIPMENT_LABEL_JA,
  type Exercise,
  type Workout,
  type WorkoutSet,
} from '@/types';

function ExerciseDetail() {
  const sp = useSearchParams();
  const id = sp?.get('id') ?? '';
  const router = useRouter();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!id) {
      router.replace('/exercises');
      return;
    }
    (async () => {
      const [e, s, ws] = await Promise.all([
        getExercise(id),
        listSetsByExercise(id),
        listWorkouts(),
      ]);
      if (!e) {
        router.replace('/exercises');
        return;
      }
      setExercise(e);
      setSets(s);
      setWorkouts(ws);
      setLoaded(true);
    })();
  }, [id, router]);

  const stats = useMemo(() => {
    let bestWeight = 0;
    let bestOneRm = 0;
    let bestVolPerWorkout = 0;
    const volByWorkout = new Map<string, number>();
    for (const s of sets) {
      if (!isPRCandidate(s)) continue;
      if (s.weight > bestWeight) bestWeight = s.weight;
      const oneRm = estimateOneRm(s.weight, s.reps);
      if (oneRm > bestOneRm) bestOneRm = oneRm;
      const v = setVolume(s);
      volByWorkout.set(s.workoutId, (volByWorkout.get(s.workoutId) ?? 0) + v);
    }
    for (const v of volByWorkout.values()) {
      if (v > bestVolPerWorkout) bestVolPerWorkout = v;
    }
    return { bestWeight, bestOneRm, bestVolPerWorkout };
  }, [sets]);

  const series = useMemo(() => {
    const byDate = new Map<string, { topOneRm: number }>();
    for (const s of sets) {
      if (!isPRCandidate(s)) continue;
      const d = isoDateOf(s.performedAt);
      const cur = byDate.get(d) ?? { topOneRm: 0 };
      const r = estimateOneRm(s.weight, s.reps);
      if (r > cur.topOneRm) cur.topOneRm = r;
      byDate.set(d, cur);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, v]) => ({ date, topOneRm: Math.round(v.topOneRm) }));
  }, [sets]);

  const history = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>();
    for (const s of sets) {
      const arr = map.get(s.workoutId) ?? [];
      arr.push(s);
      map.set(s.workoutId, arr);
    }
    return Array.from(map.entries())
      .map(([wid, arr]) => {
        const w = workouts.find((x) => x.id === wid);
        return { workout: w, sets: arr.sort((a, b) => a.setIndex - b.setIndex) };
      })
      .filter((x) => x.workout)
      .sort((a, b) => (a.workout!.startedAt < b.workout!.startedAt ? 1 : -1));
  }, [sets, workouts]);

  if (!loaded || !exercise) return <p className="text-ink-muted py-10 text-center">読み込み中…</p>;

  return (
    <div>
      <Header
        title={exercise.name}
        back
        subtitle={`${BODY_PART_LABEL_JA[exercise.bodyPart]} · ${EQUIPMENT_LABEL_JA[exercise.equipment]}`}
      />

      <div className="card !p-3">
        <p className="section-title">自己ベスト</p>
        <div className="grid grid-cols-3 gap-3 mt-2">
          <div>
            <p className="text-xs text-ink-muted">最高重量</p>
            <p className="text-lg font-bold mt-1">{formatWeight(stats.bestWeight)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">推定1RM</p>
            <p className="text-lg font-bold mt-1">{formatWeight(Math.round(stats.bestOneRm))}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">最高Vol</p>
            <p className="text-lg font-bold mt-1">{formatWeight(Math.round(stats.bestVolPerWorkout))}</p>
          </div>
        </div>
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">推移 (推定1RM)</p>
        {series.length === 0 ? (
          <p className="text-ink-muted text-sm py-6 text-center">記録がまだありません</p>
        ) : (
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <LineChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232A33" />
                <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#14181F', border: '1px solid #232A33', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Line type="monotone" dataKey="topOneRm" stroke="#34D399" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="section-title mb-2">履歴</p>
        {history.length === 0 ? (
          <p className="text-ink-muted text-sm py-6 text-center">履歴がありません</p>
        ) : (
          <ul className="divide-y divide-line">
            {history.map(({ workout, sets: arr }) => (
              <li key={workout!.id} className="py-3">
                <p className="text-sm text-ink-muted">{formatDate(workout!.startedAt, 'yyyy/MM/dd (E)')}</p>
                <p className="mt-1 font-mono text-sm">
                  {arr.filter((s) => s.completed).map((s) => `${s.weight}×${s.reps}`).join(' / ') || '(未完了)'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ExerciseDetailPage() {
  return (
    <Suspense fallback={<p className="text-ink-muted py-10 text-center">読み込み中…</p>}>
      <ExerciseDetail />
    </Suspense>
  );
}
