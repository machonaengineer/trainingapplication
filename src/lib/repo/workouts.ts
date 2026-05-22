import { getDB } from '@/lib/db';
import { newId } from '@/lib/id';
import type { Workout } from '@/types';
import { isoDateOf } from '@/lib/format';

export const listWorkouts = async (): Promise<Workout[]> => {
  const db = await getDB();
  const all = (await db.getAll('workouts')) as Workout[];
  return all.sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
};

export const listWorkoutsBetween = async (
  fromIsoDate: string,
  toIsoDate: string,
): Promise<Workout[]> => {
  const db = await getDB();
  const range = IDBKeyRange.bound(fromIsoDate, toIsoDate, false, false);
  const all = (await db.getAllFromIndex('workouts', 'by-date', range)) as Workout[];
  return all.sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1));
};

export const getWorkout = async (id: string): Promise<Workout | undefined> => {
  const db = await getDB();
  return (await db.get('workouts', id)) as Workout | undefined;
};

export const putWorkout = async (w: Workout): Promise<void> => {
  const db = await getDB();
  await db.put('workouts', w);
};

export const createWorkout = async (input: {
  title?: string;
  routineId?: string;
  startedAt?: string;
}): Promise<Workout> => {
  const startedAt = input.startedAt ?? new Date().toISOString();
  const w: Workout = {
    id: newId(),
    startedAt,
    date: isoDateOf(startedAt),
    title: input.title,
    routineId: input.routineId,
  };
  await putWorkout(w);
  return w;
};

export const deleteWorkoutCascade = async (id: string): Promise<void> => {
  const db = await getDB();
  const tx = db.transaction(['workouts', 'sets'], 'readwrite');
  const setKeys = await tx.objectStore('sets').index('by-workoutId').getAllKeys(id);
  await Promise.all(setKeys.map((k) => tx.objectStore('sets').delete(k)));
  await tx.objectStore('workouts').delete(id);
  await tx.done;
};
