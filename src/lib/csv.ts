import type { Exercise, Workout, WorkoutSet } from '@/types';
import { BODY_PART_LABEL_JA, EQUIPMENT_LABEL_JA, SET_KIND_LABEL_JA } from '@/types';

const escape = (s: string | number | undefined | null): string => {
  if (s === undefined || s === null) return '';
  const str = String(s);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const buildSetsCsv = (input: {
  sets: WorkoutSet[];
  exercises: Map<string, Exercise>;
  workouts: Map<string, Workout>;
}): string => {
  const headers = [
    'date',
    'workout_title',
    'exercise_name',
    'body_part',
    'equipment',
    'set_index',
    'kind',
    'weight',
    'reps',
    'rpe',
    'rir',
    'rest_seconds',
    'notes',
  ];
  const rows: string[] = [headers.join(',')];
  const sorted = [...input.sets].sort((a, b) => (a.performedAt < b.performedAt ? -1 : 1));
  for (const s of sorted) {
    const w = input.workouts.get(s.workoutId);
    const e = input.exercises.get(s.exerciseId);
    rows.push(
      [
        escape(w?.date ?? ''),
        escape(w?.title ?? ''),
        escape(e?.name ?? ''),
        escape(e ? BODY_PART_LABEL_JA[e.bodyPart] : ''),
        escape(e ? EQUIPMENT_LABEL_JA[e.equipment] : ''),
        escape(s.setIndex + 1),
        escape(SET_KIND_LABEL_JA[s.kind]),
        escape(s.weight),
        escape(s.reps),
        escape(s.rpe ?? ''),
        escape(s.rir ?? ''),
        escape(s.restSeconds ?? ''),
        escape(s.notes ?? ''),
      ].join(','),
    );
  }
  return '﻿' + rows.join('\n');
};

export const downloadBlob = (filename: string, mime: string, content: string): void => {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
