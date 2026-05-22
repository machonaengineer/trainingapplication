'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Play, Plus, Dumbbell, TrendingUp, Flame, Target } from 'lucide-react';
import { Header } from '@/components/Header';
import { Heatmap } from '@/components/Heatmap';
import { listRoutines } from '@/lib/repo/routines';
import { listWorkouts } from '@/lib/repo/workouts';
import { listAllSets } from '@/lib/repo/sets';
import { listExercises } from '@/lib/repo/exercises';
import type { Exercise, Routine, Workout, WorkoutSet } from '@/types';
import {
  buildExerciseSnapshots,
  buildHeatmap,
  computeStreakDays,
  findPrProximity,
  isRestDayToday,
  summarizeWindow,
} from '@/lib/stats';
import { formatDateWithDow, formatVolume, formatWeight } from '@/lib/format';
import { startOfWeek, endOfWeek, parseISO, isWithinInterval } from 'date-fns';

export default function HomePage() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [rs, ws, allSets, ex] = await Promise.all([
        listRoutines(),
        listWorkouts(),
        listAllSets(),
        listExercises(),
      ]);
      setRoutines(rs);
      setWorkouts(ws);
      setSets(allSets);
      setExercises(ex);
      setLoading(false);
    })();
  }, []);

  const weekStats = useMemo(() => {
    const now = new Date();
    const from = startOfWeek(now, { weekStartsOn: 1 });
    const to = endOfWeek(now, { weekStartsOn: 1 });
    const wIds = new Set(
      workouts
        .filter((w) => isWithinInterval(parseISO(w.startedAt), { start: from, end: to }))
        .map((w) => w.id),
    );
    const wsets = sets.filter((s) => wIds.has(s.workoutId));
    return summarizeWindow(wsets);
  }, [sets, workouts]);

  const streak = useMemo(() => computeStreakDays(workouts), [workouts]);
  const restDay = useMemo(() => isRestDayToday(workouts), [workouts]);
  const heatPoints = useMemo(() => buildHeatmap(workouts, sets, 84), [workouts, sets]);
  const snapshots = useMemo(() => buildExerciseSnapshots(exercises, sets), [exercises, sets]);
  const prTargets = useMemo(() => findPrProximity(snapshots, 3), [snapshots]);
  const lastWorkout = workouts[0] ?? null;

  return (
    <div>
      <Header
        title="Liftory"
        subtitle={restDay ? '今日は休息日 — データは自分のもの' : '今日も記録していきましょう'}
        right={
          streak > 0 ? (
            <div className="flex items-center gap-1 text-warn">
              <Flame size={16} />
              <span className="text-sm font-bold">{streak}</span>
            </div>
          ) : null
        }
      />

      <Link href="/workout/today" className="block">
        <div className="rounded-2xl bg-accent text-bg-base p-5 flex items-center gap-3 shadow-lg active:opacity-90">
          <Play size={28} strokeWidth={2.5} />
          <div>
            <p className="text-lg font-bold">今日のトレーニングを開始</p>
            <p className="text-sm opacity-80">
              {restDay ? '今日はまだ記録がありません' : '進行中のセッションに戻る'}
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <p className="section-title">ルーティンから開始</p>
          <Link href="/routines" className="text-xs text-accent">
            すべて見る →
          </Link>
        </div>
        {loading ? (
          <p className="text-ink-muted text-sm">読み込み中…</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {routines.slice(0, 3).map((r) => (
              <Link
                key={r.id}
                href={`/workout/from-routine?id=${r.id}`}
                className="card hover:border-accent/40"
              >
                <p className="font-bold truncate">{r.name}</p>
                <p className="text-xs text-ink-muted mt-1">{r.exercises.length} 種目</p>
              </Link>
            ))}
            <Link
              href="/routines/new"
              className="card flex items-center justify-center text-ink-muted hover:text-accent border-dashed"
            >
              <Plus size={20} />
              <span className="ml-1 text-sm">追加</span>
            </Link>
          </div>
        )}
      </div>

      {prTargets.length > 0 && (
        <div className="mt-6">
          <p className="section-title mb-2 flex items-center gap-2">
            <Target size={14} /> PR が近い種目
          </p>
          <ul className="space-y-2">
            {prTargets.map((p) => (
              <li
                key={p.exercise.id}
                className="card !p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{p.exercise.name}</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    前回 {formatWeight(p.lastTopWeight)} · 自己ベスト {formatWeight(p.bestWeight)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-ink-muted">あと</p>
                  <p className="text-lg font-bold text-warn">
                    {p.gap === 0 ? 'タイ' : `${formatWeight(Math.round(p.gap * 10) / 10)}`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <p className="section-title mb-2">今週のサマリ</p>
        <div className="card grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-ink-muted">本番セット</p>
            <p className="text-2xl font-bold mt-1">{weekStats.workingSets}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">総挙上量</p>
            <p className="text-2xl font-bold mt-1">{formatVolume(weekStats.volume)}</p>
          </div>
          <div className="col-span-2 pt-3 border-t border-line">
            <p className="text-xs text-ink-muted">最終トレーニング</p>
            <p className="mt-1">
              {lastWorkout
                ? `${formatDateWithDow(lastWorkout.startedAt)} ${lastWorkout.title ?? ''}`
                : 'まだ記録がありません'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <p className="section-title mb-2">直近 12 週のアクティビティ</p>
        <div className="card !p-3">
          <Heatmap points={heatPoints} weeks={12} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/exercises" className="card flex items-center gap-2 hover:border-accent/40">
          <Dumbbell size={18} className="text-accent" />
          <span>種目を見る</span>
        </Link>
        <Link href="/progress" className="card flex items-center gap-2 hover:border-accent/40">
          <TrendingUp size={18} className="text-accent" />
          <span>進捗を見る</span>
        </Link>
      </div>
    </div>
  );
}
