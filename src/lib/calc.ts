import type { WorkoutSet } from '@/types';

export const estimateOneRm = (weight: number, reps: number): number => {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
};

export const setVolume = (set: WorkoutSet): number =>
  set.completed ? set.weight * set.reps : 0;

export const isCountedForVolume = (set: WorkoutSet): boolean =>
  set.completed && set.kind !== 'warmup';

export const isPRCandidate = (set: WorkoutSet): boolean =>
  set.completed && set.kind === 'working';

export const sumVolume = (sets: WorkoutSet[]): number =>
  sets.filter(isCountedForVolume).reduce((acc, s) => acc + setVolume(s), 0);

export const countWorkingSets = (sets: WorkoutSet[]): number =>
  sets.filter(isPRCandidate).length;

export const roundTo = (n: number, step = 0.5): number => {
  return Math.round(n / step) * step;
};

export const maxBestOneRm = (sets: WorkoutSet[]): number => {
  let best = 0;
  for (const s of sets) {
    if (!isPRCandidate(s)) continue;
    const v = estimateOneRm(s.weight, s.reps);
    if (v > best) best = v;
  }
  return best;
};

export const maxBestWeight = (sets: WorkoutSet[]): number => {
  let best = 0;
  for (const s of sets) {
    if (!isPRCandidate(s)) continue;
    if (s.weight > best) best = s.weight;
  }
  return best;
};
