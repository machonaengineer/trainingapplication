import { getDB } from '@/lib/db';
import { newId } from '@/lib/id';
import type { Routine, RoutineExercise } from '@/types';

export const listRoutines = async (): Promise<Routine[]> => {
  const db = await getDB();
  const all = (await db.getAll('routines')) as Routine[];
  return all.sort((a, b) => a.name.localeCompare(b.name, 'ja'));
};

export const getRoutine = async (id: string): Promise<Routine | undefined> => {
  const db = await getDB();
  return (await db.get('routines', id)) as Routine | undefined;
};

export const putRoutine = async (r: Routine): Promise<void> => {
  const db = await getDB();
  await db.put('routines', r);
};

export const createRoutine = async (input: {
  name: string;
  notes?: string;
  exercises?: RoutineExercise[];
}): Promise<Routine> => {
  const now = new Date().toISOString();
  const r: Routine = {
    id: newId(),
    name: input.name.trim(),
    notes: input.notes,
    exercises: input.exercises ?? [],
    createdAt: now,
    updatedAt: now,
  };
  await putRoutine(r);
  return r;
};

export const deleteRoutine = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('routines', id);
};
