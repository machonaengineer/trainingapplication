import { describe, it, expect } from 'vitest';
import { computeStreakDays, buildHeatmap, heatLevel } from './stats';
import type { Workout, WorkoutSet } from '@/types';

const workout = (date: string, id = date): Workout => ({
  id,
  date,
  startedAt: `${date}T08:00:00.000Z`,
});

const set = (workoutId: string, exerciseId = 'e'): WorkoutSet => ({
  id: workoutId + ':s',
  workoutId,
  exerciseId,
  setIndex: 0,
  kind: 'working',
  weight: 80,
  reps: 5,
  completed: true,
  performedAt: `${workoutId}T08:00:00.000Z`,
});

describe('computeStreakDays', () => {
  it('returns 0 when no workouts', () => {
    expect(computeStreakDays([], '2026-05-22')).toBe(0);
  });
  it('counts consecutive days from today', () => {
    const ws = [workout('2026-05-22'), workout('2026-05-21'), workout('2026-05-20')];
    expect(computeStreakDays(ws, '2026-05-22')).toBe(3);
  });
  it('allows 1-day rest (counts from yesterday if today missing)', () => {
    const ws = [workout('2026-05-21'), workout('2026-05-20')];
    expect(computeStreakDays(ws, '2026-05-22')).toBe(2);
  });
  it('breaks when gap larger than 1', () => {
    const ws = [workout('2026-05-19'), workout('2026-05-18')];
    expect(computeStreakDays(ws, '2026-05-22')).toBe(0);
  });
});

describe('buildHeatmap', () => {
  it('builds an N-day window with counts', () => {
    const ws = [workout('2026-05-22'), workout('2026-05-20')];
    const ss = [set('2026-05-22'), set('2026-05-22'), set('2026-05-20')];
    const hm = buildHeatmap(ws, ss, 7, '2026-05-22');
    expect(hm.length).toBe(7);
    expect(hm[hm.length - 1].date).toBe('2026-05-22');
    expect(hm[hm.length - 1].count).toBe(2);
    expect(hm[hm.length - 3].count).toBe(1);
  });
});

describe('heatLevel', () => {
  it('returns 0 when count is 0', () => {
    expect(heatLevel(0, 8)).toBe(0);
  });
  it('grows with count', () => {
    expect(heatLevel(1, 8)).toBe(1);
    expect(heatLevel(3, 8)).toBe(2);
    expect(heatLevel(5, 8)).toBe(3);
    expect(heatLevel(8, 8)).toBe(4);
  });
});
