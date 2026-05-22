import { getDB } from '@/lib/db';
import { newId } from '@/lib/id';
import type { WorkoutSet, SetKind } from '@/types';

export const listSetsByWorkout = async (workoutId: string): Promise<WorkoutSet[]> => {
  const db = await getDB();
  const all = (await db.getAllFromIndex('sets', 'by-workoutId', workoutId)) as WorkoutSet[];
  return all.sort((a, b) => {
    if (a.exerciseId !== b.exerciseId) {
      return a.performedAt < b.performedAt ? -1 : 1;
    }
    return a.setIndex - b.setIndex;
  });
};

export const listSetsByExercise = async (exerciseId: string): Promise<WorkoutSet[]> => {
  const db = await getDB();
  const all = (await db.getAllFromIndex('sets', 'by-exerciseId', exerciseId)) as WorkoutSet[];
  return all.sort((a, b) => (a.performedAt < b.performedAt ? -1 : 1));
};

export const listAllSets = async (): Promise<WorkoutSet[]> => {
  const db = await getDB();
  return (await db.getAll('sets')) as WorkoutSet[];
};

export const putSet = async (s: WorkoutSet): Promise<void> => {
  const db = await getDB();
  await db.put('sets', s);
};

export const deleteSet = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('sets', id);
};

export const createSet = (input: {
  workoutId: string;
  exerciseId: string;
  setIndex: number;
  kind?: SetKind;
  weight?: number;
  reps?: number;
  rpe?: number;
  rir?: number;
  notes?: string;
  completed?: boolean;
}): WorkoutSet => {
  const now = new Date().toISOString();
  return {
    id: newId(),
    workoutId: input.workoutId,
    exerciseId: input.exerciseId,
    setIndex: input.setIndex,
    kind: input.kind ?? 'working',
    weight: input.weight ?? 0,
    reps: input.reps ?? 0,
    rpe: input.rpe,
    rir: input.rir,
    notes: input.notes,
    completed: input.completed ?? false,
    performedAt: now,
  };
};

export const findPreviousSetsForExercise = async (
  exerciseId: string,
  beforeWorkoutId: string,
): Promise<WorkoutSet[]> => {
  const all = await listSetsByExercise(exerciseId);
  const groups = new Map<string, WorkoutSet[]>();
  for (const s of all) {
    if (s.workoutId === beforeWorkoutId) continue;
    const arr = groups.get(s.workoutId) ?? [];
    arr.push(s);
    groups.set(s.workoutId, arr);
  }
  let latestWorkoutId: string | undefined;
  let latestTime = '';
  for (const [wid, arr] of groups.entries()) {
    const t = arr[0]?.performedAt ?? '';
    if (t > latestTime) {
      latestTime = t;
      latestWorkoutId = wid;
    }
  }
  if (!latestWorkoutId) return [];
  return (groups.get(latestWorkoutId) ?? []).sort((a, b) => a.setIndex - b.setIndex);
};
