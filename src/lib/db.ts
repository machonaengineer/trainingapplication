import { openDB, type IDBPDatabase } from 'idb';
import type {
  Exercise,
  Workout,
  WorkoutSet,
  Routine,
  BodyWeightLog,
  PersonalRecord,
  AppSettings,
} from '@/types';

export interface LiftoryDBSchema {
  exercises: {
    key: string;
    value: Exercise;
    indexes: { 'by-bodyPart': string; 'by-name': string };
  };
  workouts: {
    key: string;
    value: Workout;
    indexes: { 'by-date': string; 'by-startedAt': string };
  };
  sets: {
    key: string;
    value: WorkoutSet;
    indexes: {
      'by-workoutId': string;
      'by-exerciseId': string;
      'by-performedAt': string;
    };
  };
  routines: {
    key: string;
    value: Routine;
    indexes: { 'by-name': string };
  };
  bodyWeights: {
    key: string;
    value: BodyWeightLog;
    indexes: { 'by-recordedAt': string };
  };
  personalRecords: {
    key: string;
    value: PersonalRecord;
    indexes: { 'by-exerciseId': string };
  };
  appSettings: {
    key: string;
    value: AppSettings & { key: string };
  };
}

export const DB_NAME = 'liftory-db';
export const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<unknown>> | null = null;

export const getDB = (): Promise<IDBPDatabase<unknown>> => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not available on the server'));
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('exercises')) {
          const store = db.createObjectStore('exercises', { keyPath: 'id' });
          store.createIndex('by-bodyPart', 'bodyPart');
          store.createIndex('by-name', 'name');
        }
        if (!db.objectStoreNames.contains('workouts')) {
          const store = db.createObjectStore('workouts', { keyPath: 'id' });
          store.createIndex('by-date', 'date');
          store.createIndex('by-startedAt', 'startedAt');
        }
        if (!db.objectStoreNames.contains('sets')) {
          const store = db.createObjectStore('sets', { keyPath: 'id' });
          store.createIndex('by-workoutId', 'workoutId');
          store.createIndex('by-exerciseId', 'exerciseId');
          store.createIndex('by-performedAt', 'performedAt');
        }
        if (!db.objectStoreNames.contains('routines')) {
          const store = db.createObjectStore('routines', { keyPath: 'id' });
          store.createIndex('by-name', 'name');
        }
        if (!db.objectStoreNames.contains('bodyWeights')) {
          const store = db.createObjectStore('bodyWeights', { keyPath: 'id' });
          store.createIndex('by-recordedAt', 'recordedAt');
        }
        if (!db.objectStoreNames.contains('personalRecords')) {
          const store = db.createObjectStore('personalRecords', { keyPath: 'id' });
          store.createIndex('by-exerciseId', 'exerciseId');
        }
        if (!db.objectStoreNames.contains('appSettings')) {
          db.createObjectStore('appSettings', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
};

export const clearAllStores = async (): Promise<void> => {
  const db = await getDB();
  const names = [
    'exercises',
    'workouts',
    'sets',
    'routines',
    'bodyWeights',
    'personalRecords',
    'appSettings',
  ] as const;
  const tx = db.transaction(names, 'readwrite');
  await Promise.all(names.map((n) => tx.objectStore(n).clear()));
  await tx.done;
};
