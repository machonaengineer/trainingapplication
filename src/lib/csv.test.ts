import { describe, it, expect } from 'vitest';
import { buildSetsCsv } from './csv';
import type { Exercise, Workout, WorkoutSet } from '@/types';

const ex: Exercise = {
  id: 'e1',
  name: 'ベンチプレス',
  bodyPart: 'chest',
  equipment: 'barbell',
  isCustom: false,
  createdAt: '',
  updatedAt: '',
};

const w: Workout = {
  id: 'w1',
  startedAt: '2026-05-22T08:00:00.000Z',
  date: '2026-05-22',
  title: '"プッシュ,デー"',
};

const s: WorkoutSet = {
  id: 's1',
  workoutId: 'w1',
  exerciseId: 'e1',
  setIndex: 0,
  kind: 'working',
  weight: 100,
  reps: 5,
  rpe: 8,
  rir: 2,
  restSeconds: 90,
  notes: 'good\nset',
  performedAt: '2026-05-22T08:05:00.000Z',
  completed: true,
};

describe('buildSetsCsv', () => {
  it('includes BOM and headers', () => {
    const csv = buildSetsCsv({
      sets: [s],
      exercises: new Map([[ex.id, ex]]),
      workouts: new Map([[w.id, w]]),
    });
    expect(csv.startsWith('﻿')).toBe(true);
    const lines = csv.replace('﻿', '').split('\n');
    expect(lines[0]).toContain('date,workout_title,exercise_name');
  });

  it('escapes commas, quotes and newlines', () => {
    const csv = buildSetsCsv({
      sets: [s],
      exercises: new Map([[ex.id, ex]]),
      workouts: new Map([[w.id, w]]),
    });
    expect(csv).toContain('"""プッシュ,デー"""');
    expect(csv).toContain('"good\nset"');
  });

  it('emits set_index as 1-based', () => {
    const simpleWorkout: Workout = { ...w, title: 'プッシュ' };
    const csv = buildSetsCsv({
      sets: [s],
      exercises: new Map([[ex.id, ex]]),
      workouts: new Map([[simpleWorkout.id, simpleWorkout]]),
    });
    const lines = csv.replace('﻿', '').split('\n');
    const cols = lines[1].split(',');
    expect(cols[5]).toBe('1');
  });
});
