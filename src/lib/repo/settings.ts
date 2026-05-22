import { getDB } from '@/lib/db';
import { DEFAULT_SETTINGS, type AppSettings } from '@/types';

const KEY = 'main';

export const getSettings = async (): Promise<AppSettings> => {
  const db = await getDB();
  const row = (await db.get('appSettings', KEY)) as (AppSettings & { key: string }) | undefined;
  if (!row) return { ...DEFAULT_SETTINGS };
  const { key: _k, ...settings } = row;
  void _k;
  return { ...DEFAULT_SETTINGS, ...settings };
};

export const saveSettings = async (settings: AppSettings): Promise<void> => {
  const db = await getDB();
  await db.put('appSettings', { ...settings, key: KEY });
};

export const updateSettings = async (
  patch: Partial<AppSettings>,
): Promise<AppSettings> => {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await saveSettings(next);
  return next;
};
