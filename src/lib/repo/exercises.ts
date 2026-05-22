import { getDB } from '@/lib/db';
import { newId } from '@/lib/id';
import type { Exercise, BodyPart, Equipment } from '@/types';

export const listExercises = async (): Promise<Exercise[]> => {
  const db = await getDB();
  const all = (await db.getAll('exercises')) as Exercise[];
  return all.sort((a, b) => a.name.localeCompare(b.name, 'ja'));
};

export const getExercise = async (id: string): Promise<Exercise | undefined> => {
  const db = await getDB();
  return (await db.get('exercises', id)) as Exercise | undefined;
};

export const putExercise = async (e: Exercise): Promise<void> => {
  const db = await getDB();
  await db.put('exercises', e);
};

export const createExercise = async (input: {
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
  notes?: string;
  isCustom?: boolean;
}): Promise<Exercise> => {
  const now = new Date().toISOString();
  const e: Exercise = {
    id: newId(),
    name: input.name.trim(),
    bodyPart: input.bodyPart,
    equipment: input.equipment,
    isCustom: input.isCustom ?? true,
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };
  await putExercise(e);
  return e;
};

export const deleteExercise = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('exercises', id);
};
