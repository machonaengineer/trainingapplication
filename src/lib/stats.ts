import { isoDateOf } from '@/lib/format';
import type { Workout, WorkoutSet, Exercise } from '@/types';
import { isPRCandidate, estimateOneRm, sumVolume, countWorkingSets } from '@/lib/calc';
import { differenceInCalendarDays } from 'date-fns';

export const computeStreakDays = (workouts: Workout[], todayIso?: string): number => {
  if (workouts.length === 0) return 0;
  const today = todayIso ?? isoDateOf(new Date().toISOString());
  const dates = new Set(workouts.map((w) => w.date));
  let cursor = today;
  let count = 0;
  // If today not present, allow yesterday to still count as a streak (rest day)
  if (!dates.has(cursor)) {
    cursor = isoDateOf(new Date(new Date(cursor).getTime() - 86400_000).toISOString());
  }
  while (dates.has(cursor)) {
    count += 1;
    const t = new Date(cursor).getTime() - 86400_000;
    cursor = isoDateOf(new Date(t).toISOString());
  }
  return count;
};

export interface HeatPoint {
  date: string;
  count: number;
}

export const buildHeatmap = (
  workouts: Workout[],
  sets: WorkoutSet[],
  days = 84,
  todayIso?: string,
): HeatPoint[] => {
  const today = todayIso ?? isoDateOf(new Date().toISOString());
  const counts = new Map<string, number>();
  const workoutById = new Map(workouts.map((w) => [w.id, w]));
  for (const s of sets) {
    if (!isPRCandidate(s)) continue;
    const w = workoutById.get(s.workoutId);
    if (!w) continue;
    counts.set(w.date, (counts.get(w.date) ?? 0) + 1);
  }
  const out: HeatPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = isoDateOf(new Date(new Date(today).getTime() - i * 86400_000).toISOString());
    out.push({ date: d, count: counts.get(d) ?? 0 });
  }
  return out;
};

export const heatLevel = (count: number, max: number): 0 | 1 | 2 | 3 | 4 => {
  if (count <= 0) return 0;
  const ratio = count / Math.max(max, 4);
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.85) return 3;
  return 4;
};

export interface ExerciseSnapshot {
  exercise: Exercise;
  bestWeight: number;
  bestOneRm: number;
  lastTopWeight: number;
  lastTopReps: number;
}

export const buildExerciseSnapshots = (
  exercises: Exercise[],
  sets: WorkoutSet[],
): Map<string, ExerciseSnapshot> => {
  const out = new Map<string, ExerciseSnapshot>();
  for (const ex of exercises) {
    out.set(ex.id, {
      exercise: ex,
      bestWeight: 0,
      bestOneRm: 0,
      lastTopWeight: 0,
      lastTopReps: 0,
    });
  }
  const byEx = new Map<string, WorkoutSet[]>();
  for (const s of sets) {
    const arr = byEx.get(s.exerciseId) ?? [];
    arr.push(s);
    byEx.set(s.exerciseId, arr);
  }
  for (const [exId, arr] of byEx.entries()) {
    const snap = out.get(exId);
    if (!snap) continue;
    let bestWeight = 0;
    let bestOneRm = 0;
    let lastTime = '';
    let lastTopWeight = 0;
    let lastTopReps = 0;
    for (const s of arr) {
      if (!isPRCandidate(s)) continue;
      if (s.weight > bestWeight) bestWeight = s.weight;
      const oneRm = estimateOneRm(s.weight, s.reps);
      if (oneRm > bestOneRm) bestOneRm = oneRm;
      if (s.performedAt > lastTime) {
        lastTime = s.performedAt;
        lastTopWeight = s.weight;
        lastTopReps = s.reps;
      }
    }
    snap.bestWeight = bestWeight;
    snap.bestOneRm = bestOneRm;
    snap.lastTopWeight = lastTopWeight;
    snap.lastTopReps = lastTopReps;
  }
  return out;
};

export interface PrProximityItem {
  exercise: Exercise;
  bestWeight: number;
  lastTopWeight: number;
  gap: number;
}

export const findPrProximity = (
  snapshots: Map<string, ExerciseSnapshot>,
  limit = 3,
): PrProximityItem[] => {
  const candidates: PrProximityItem[] = [];
  for (const snap of snapshots.values()) {
    if (snap.bestWeight <= 0 || snap.lastTopWeight <= 0) continue;
    const gap = snap.bestWeight - snap.lastTopWeight;
    if (gap < 0) continue;
    if (gap > snap.bestWeight * 0.15) continue;
    candidates.push({
      exercise: snap.exercise,
      bestWeight: snap.bestWeight,
      lastTopWeight: snap.lastTopWeight,
      gap,
    });
  }
  return candidates.sort((a, b) => a.gap - b.gap).slice(0, limit);
};

export const isRestDayToday = (workouts: Workout[], todayIso?: string): boolean => {
  const today = todayIso ?? isoDateOf(new Date().toISOString());
  return !workouts.some((w) => w.date === today);
};

export const summarizeWindow = (sets: WorkoutSet[]) => ({
  workingSets: countWorkingSets(sets),
  volume: sumVolume(sets),
});

export const daysSince = (iso: string): number =>
  Math.max(0, differenceInCalendarDays(new Date(), new Date(iso)));
