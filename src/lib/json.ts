import { getDB, clearAllStores } from '@/lib/db';
import { DEFAULT_SETTINGS, type BackupSnapshot } from '@/types';

export const buildBackup = async (): Promise<BackupSnapshot> => {
  const db = await getDB();
  const [exercises, workouts, sets, routines, bodyWeights, personalRecords, settingsRow] = await Promise.all([
    db.getAll('exercises'),
    db.getAll('workouts'),
    db.getAll('sets'),
    db.getAll('routines'),
    db.getAll('bodyWeights'),
    db.getAll('personalRecords'),
    db.get('appSettings', 'main'),
  ]);
  const appSettings = (() => {
    if (!settingsRow) return { ...DEFAULT_SETTINGS };
    const r = settingsRow as Record<string, unknown>;
    const { key: _k, ...rest } = r;
    void _k;
    return { ...DEFAULT_SETTINGS, ...rest } as BackupSnapshot['data']['appSettings'];
  })();
  return {
    app: 'Liftory',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: {
      exercises: exercises as BackupSnapshot['data']['exercises'],
      workouts: workouts as BackupSnapshot['data']['workouts'],
      sets: sets as BackupSnapshot['data']['sets'],
      routines: routines as BackupSnapshot['data']['routines'],
      bodyWeights: bodyWeights as BackupSnapshot['data']['bodyWeights'],
      personalRecords: personalRecords as BackupSnapshot['data']['personalRecords'],
      appSettings,
    },
  };
};

export const validateBackup = (raw: unknown): raw is BackupSnapshot => {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  if (r.app !== 'Liftory') return false;
  if (typeof r.schemaVersion !== 'number') return false;
  const data = r.data as Record<string, unknown> | undefined;
  if (!data) return false;
  const requiredArrays = ['exercises', 'workouts', 'sets', 'routines', 'bodyWeights', 'personalRecords'];
  for (const k of requiredArrays) {
    if (!Array.isArray(data[k])) return false;
  }
  if (!data.appSettings || typeof data.appSettings !== 'object') return false;
  return true;
};

export const restoreBackup = async (snapshot: BackupSnapshot): Promise<void> => {
  await clearAllStores();
  const db = await getDB();
  const tx = db.transaction(
    ['exercises', 'workouts', 'sets', 'routines', 'bodyWeights', 'personalRecords', 'appSettings'],
    'readwrite',
  );
  for (const e of snapshot.data.exercises) await tx.objectStore('exercises').put(e);
  for (const w of snapshot.data.workouts) await tx.objectStore('workouts').put(w);
  for (const s of snapshot.data.sets) await tx.objectStore('sets').put(s);
  for (const r of snapshot.data.routines) await tx.objectStore('routines').put(r);
  for (const b of snapshot.data.bodyWeights) await tx.objectStore('bodyWeights').put(b);
  for (const p of snapshot.data.personalRecords) await tx.objectStore('personalRecords').put(p);
  await tx.objectStore('appSettings').put({ ...snapshot.data.appSettings, key: 'main' });
  await tx.done;
};
