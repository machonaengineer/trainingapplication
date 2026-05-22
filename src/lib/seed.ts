import { createExercise, listExercises } from '@/lib/repo/exercises';
import { createRoutine, listRoutines } from '@/lib/repo/routines';
import { getSettings, updateSettings } from '@/lib/repo/settings';
import type { Exercise, BodyPart, Equipment } from '@/types';

interface SeedExercise {
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
}

const SEED_EXERCISES: SeedExercise[] = [
  // chest
  { name: 'ベンチプレス', bodyPart: 'chest', equipment: 'barbell' },
  { name: 'インクラインベンチプレス', bodyPart: 'chest', equipment: 'barbell' },
  { name: 'ダンベルベンチプレス', bodyPart: 'chest', equipment: 'dumbbell' },
  { name: 'ダンベルフライ', bodyPart: 'chest', equipment: 'dumbbell' },
  { name: 'チェストプレス', bodyPart: 'chest', equipment: 'machine' },
  { name: 'プッシュアップ', bodyPart: 'chest', equipment: 'bodyweight' },
  { name: 'ケーブルクロスオーバー', bodyPart: 'chest', equipment: 'cable' },
  // back
  { name: 'デッドリフト', bodyPart: 'back', equipment: 'barbell' },
  { name: 'ベントオーバーロウ', bodyPart: 'back', equipment: 'barbell' },
  { name: 'ラットプルダウン', bodyPart: 'back', equipment: 'cable' },
  { name: 'シーテッドロウ', bodyPart: 'back', equipment: 'cable' },
  { name: 'ワンハンドロウ', bodyPart: 'back', equipment: 'dumbbell' },
  { name: '懸垂', bodyPart: 'back', equipment: 'bodyweight' },
  { name: 'Tバーロウ', bodyPart: 'back', equipment: 'barbell' },
  // shoulders
  { name: 'ショルダープレス', bodyPart: 'shoulders', equipment: 'barbell' },
  { name: 'ダンベルショルダープレス', bodyPart: 'shoulders', equipment: 'dumbbell' },
  { name: 'サイドレイズ', bodyPart: 'shoulders', equipment: 'dumbbell' },
  { name: 'リアレイズ', bodyPart: 'shoulders', equipment: 'dumbbell' },
  { name: 'フェイスプル', bodyPart: 'shoulders', equipment: 'cable' },
  { name: 'アーノルドプレス', bodyPart: 'shoulders', equipment: 'dumbbell' },
  // arms
  { name: 'バーベルカール', bodyPart: 'arms', equipment: 'barbell' },
  { name: 'ダンベルカール', bodyPart: 'arms', equipment: 'dumbbell' },
  { name: 'ハンマーカール', bodyPart: 'arms', equipment: 'dumbbell' },
  { name: 'トライセプスエクステンション', bodyPart: 'arms', equipment: 'dumbbell' },
  { name: 'ケーブルプッシュダウン', bodyPart: 'arms', equipment: 'cable' },
  { name: 'ディップス', bodyPart: 'arms', equipment: 'bodyweight' },
  { name: 'プリーチャーカール', bodyPart: 'arms', equipment: 'barbell' },
  // legs
  { name: 'スクワット', bodyPart: 'legs', equipment: 'barbell' },
  { name: 'フロントスクワット', bodyPart: 'legs', equipment: 'barbell' },
  { name: 'レッグプレス', bodyPart: 'legs', equipment: 'machine' },
  { name: 'ルーマニアンデッドリフト', bodyPart: 'legs', equipment: 'barbell' },
  { name: 'レッグエクステンション', bodyPart: 'legs', equipment: 'machine' },
  { name: 'レッグカール', bodyPart: 'legs', equipment: 'machine' },
  { name: 'カーフレイズ', bodyPart: 'legs', equipment: 'machine' },
  { name: 'ブルガリアンスクワット', bodyPart: 'legs', equipment: 'dumbbell' },
  { name: 'ヒップスラスト', bodyPart: 'legs', equipment: 'barbell' },
  // core
  { name: 'プランク', bodyPart: 'core', equipment: 'bodyweight' },
  { name: 'アブローラー', bodyPart: 'core', equipment: 'other' },
  { name: 'ハンギングレッグレイズ', bodyPart: 'core', equipment: 'bodyweight' },
  // fullBody / cardio
  { name: 'パワークリーン', bodyPart: 'fullBody', equipment: 'barbell' },
  { name: 'ランニング', bodyPart: 'cardio', equipment: 'other' },
  { name: 'バイク', bodyPart: 'cardio', equipment: 'other' },
];

export const seedIfNeeded = async (): Promise<void> => {
  const settings = await getSettings();
  if (settings.seededDefaults) return;

  const existing = await listExercises();
  const existingNames = new Set(existing.map((e) => e.name));
  const inserted: Exercise[] = [];
  for (const s of SEED_EXERCISES) {
    if (existingNames.has(s.name)) continue;
    const e = await createExercise({
      name: s.name,
      bodyPart: s.bodyPart,
      equipment: s.equipment,
      isCustom: false,
    });
    inserted.push(e);
  }

  const byName = new Map<string, Exercise>();
  [...existing, ...inserted].forEach((e) => byName.set(e.name, e));

  const existingRoutines = await listRoutines();
  if (existingRoutines.length === 0) {
    const push = ['ベンチプレス', 'インクラインベンチプレス', 'ダンベルショルダープレス', 'ケーブルプッシュダウン'];
    const pull = ['懸垂', 'ラットプルダウン', 'ベントオーバーロウ', 'ダンベルカール'];
    const legs = ['スクワット', 'ルーマニアンデッドリフト', 'レッグプレス', 'カーフレイズ'];

    const toRoutineExercises = (names: string[]) =>
      names
        .map((n) => byName.get(n))
        .filter((e): e is Exercise => !!e)
        .map((e) => ({
          exerciseId: e.id,
          targetSets: 3,
          targetReps: 8,
        }));

    await createRoutine({ name: 'プッシュデー', exercises: toRoutineExercises(push) });
    await createRoutine({ name: 'プルデー', exercises: toRoutineExercises(pull) });
    await createRoutine({ name: 'レッグデー', exercises: toRoutineExercises(legs) });
  }

  await updateSettings({ seededDefaults: true });
};
