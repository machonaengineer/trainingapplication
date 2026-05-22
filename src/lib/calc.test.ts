import { describe, it, expect } from 'vitest';
import {
  estimateOneRm,
  setVolume,
  isCountedForVolume,
  isPRCandidate,
  sumVolume,
  countWorkingSets,
  roundTo,
  maxBestOneRm,
  maxBestWeight,
} from './calc';
import type { WorkoutSet } from '@/types';

const set = (over: Partial<WorkoutSet>): WorkoutSet => ({
  id: 'a',
  workoutId: 'w',
  exerciseId: 'e',
  setIndex: 0,
  kind: 'working',
  weight: 0,
  reps: 0,
  completed: true,
  performedAt: '2026-01-01T00:00:00.000Z',
  ...over,
});

describe('estimateOneRm (Epley)', () => {
  it('returns 0 for non-positive inputs', () => {
    expect(estimateOneRm(0, 5)).toBe(0);
    expect(estimateOneRm(100, 0)).toBe(0);
    expect(estimateOneRm(-1, 5)).toBe(0);
  });
  it('returns weight when reps == 1', () => {
    expect(estimateOneRm(100, 1)).toBe(100);
  });
  it('matches Epley formula', () => {
    expect(estimateOneRm(100, 10)).toBeCloseTo(100 * (1 + 10 / 30), 5);
    expect(estimateOneRm(60, 5)).toBeCloseTo(60 * (1 + 5 / 30), 5);
  });
});

describe('volume helpers', () => {
  it('counts only completed sets for volume', () => {
    expect(setVolume(set({ weight: 60, reps: 10, completed: true }))).toBe(600);
    expect(setVolume(set({ weight: 60, reps: 10, completed: false }))).toBe(0);
  });
  it('excludes warmup from counted volume', () => {
    expect(isCountedForVolume(set({ kind: 'warmup' }))).toBe(false);
    expect(isCountedForVolume(set({ kind: 'working' }))).toBe(true);
  });
  it('PR candidate only for completed working sets', () => {
    expect(isPRCandidate(set({ kind: 'working', completed: true }))).toBe(true);
    expect(isPRCandidate(set({ kind: 'working', completed: false }))).toBe(false);
    expect(isPRCandidate(set({ kind: 'drop', completed: true }))).toBe(false);
  });
  it('sumVolume aggregates only counted', () => {
    const sets = [
      set({ weight: 60, reps: 10, kind: 'warmup' }),
      set({ weight: 80, reps: 5, kind: 'working' }),
      set({ weight: 80, reps: 5, kind: 'working', completed: false }),
    ];
    expect(sumVolume(sets)).toBe(400);
  });
  it('countWorkingSets only PR candidates', () => {
    const sets = [
      set({ kind: 'working', completed: true }),
      set({ kind: 'working', completed: false }),
      set({ kind: 'warmup', completed: true }),
    ];
    expect(countWorkingSets(sets)).toBe(1);
  });
});

describe('roundTo', () => {
  it('rounds to nearest 0.5 by default', () => {
    expect(roundTo(12.3)).toBe(12.5);
    expect(roundTo(12.7)).toBe(12.5);
    expect(roundTo(12.76)).toBe(13);
  });
});

describe('best stats', () => {
  it('maxBestOneRm', () => {
    const sets = [
      set({ weight: 100, reps: 1, kind: 'working' }),
      set({ weight: 80, reps: 10, kind: 'working' }),
    ];
    expect(maxBestOneRm(sets)).toBeCloseTo(80 * (1 + 10 / 30), 5);
  });
  it('maxBestWeight ignores warmup', () => {
    const sets = [
      set({ weight: 200, reps: 1, kind: 'warmup' }),
      set({ weight: 100, reps: 5, kind: 'working' }),
    ];
    expect(maxBestWeight(sets)).toBe(100);
  });
});
