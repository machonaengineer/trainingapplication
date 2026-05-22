import { getDB } from '@/lib/db';
import { newId } from '@/lib/id';
import type { BodyWeightLog } from '@/types';

export const listBodyWeights = async (): Promise<BodyWeightLog[]> => {
  const db = await getDB();
  const all = (await db.getAll('bodyWeights')) as BodyWeightLog[];
  return all.sort((a, b) => (a.recordedAt < b.recordedAt ? -1 : 1));
};

export const createBodyWeight = async (input: {
  weight: number;
  recordedAt?: string;
  notes?: string;
}): Promise<BodyWeightLog> => {
  const db = await getDB();
  const log: BodyWeightLog = {
    id: newId(),
    weight: input.weight,
    recordedAt: input.recordedAt ?? new Date().toISOString(),
    notes: input.notes,
  };
  await db.put('bodyWeights', log);
  return log;
};

export const deleteBodyWeight = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.delete('bodyWeights', id);
};
