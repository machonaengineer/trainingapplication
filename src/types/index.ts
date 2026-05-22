export type BodyPart =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'core'
  | 'fullBody'
  | 'cardio';

export const BODY_PARTS: BodyPart[] = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
  'fullBody',
  'cardio',
];

export const BODY_PART_LABEL_JA: Record<BodyPart, string> = {
  chest: '胸',
  back: '背中',
  shoulders: '肩',
  arms: '腕',
  legs: '脚',
  core: '体幹',
  fullBody: '全身',
  cardio: '有酸素',
};

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'other';

export const EQUIPMENT_LABEL_JA: Record<Equipment, string> = {
  barbell: 'バーベル',
  dumbbell: 'ダンベル',
  machine: 'マシン',
  cable: 'ケーブル',
  bodyweight: '自重',
  other: 'その他',
};

export type SetKind = 'warmup' | 'working' | 'drop' | 'failure';

export const SET_KIND_LABEL_JA: Record<SetKind, string> = {
  warmup: 'ウォームアップ',
  working: '本番',
  drop: 'ドロップ',
  failure: 'フェイル',
};

export const SET_KIND_SHORT_LABEL_JA: Record<SetKind, string> = {
  warmup: 'W',
  working: '本',
  drop: 'D',
  failure: 'F',
};

export type WeightUnit = 'kg' | 'lb';

export interface Exercise {
  id: string;
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface Workout {
  id: string;
  startedAt: string;
  endedAt?: string;
  date: string;
  routineId?: string;
  title?: string;
  notes?: string;
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  setIndex: number;
  kind: SetKind;
  weight: number;
  reps: number;
  rpe?: number;
  rir?: number;
  restSeconds?: number;
  notes?: string;
  performedAt: string;
  completed: boolean;
}

export interface RoutineExercise {
  exerciseId: string;
  targetSets: number;
  targetReps?: number;
  targetWeight?: number;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  notes?: string;
  exercises: RoutineExercise[];
  createdAt: string;
  updatedAt: string;
}

export interface BodyWeightLog {
  id: string;
  recordedAt: string;
  weight: number;
  notes?: string;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  bestWeight: number;
  bestEstimatedOneRm: number;
  bestVolumePerSession: number;
  bestWeightAt?: string;
  bestEstimatedOneRmAt?: string;
  bestVolumePerSessionAt?: string;
  updatedAt: string;
}

export interface AppSettings {
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  oneRmFormula: 'epley';
  hapticFeedback: boolean;
  seededDefaults: boolean;
  schemaVersion: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  weightUnit: 'kg',
  defaultRestSeconds: 90,
  oneRmFormula: 'epley',
  hapticFeedback: true,
  seededDefaults: false,
  schemaVersion: 1,
};

export interface BackupSnapshot {
  app: 'Liftory';
  schemaVersion: number;
  exportedAt: string;
  data: {
    exercises: Exercise[];
    workouts: Workout[];
    sets: WorkoutSet[];
    routines: Routine[];
    bodyWeights: BodyWeightLog[];
    personalRecords: PersonalRecord[];
    appSettings: AppSettings;
  };
}
