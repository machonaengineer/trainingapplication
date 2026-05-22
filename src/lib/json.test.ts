import { describe, it, expect } from 'vitest';
import { validateBackup } from './json';

describe('validateBackup', () => {
  it('rejects null and non-objects', () => {
    expect(validateBackup(null)).toBe(false);
    expect(validateBackup(42)).toBe(false);
    expect(validateBackup('x')).toBe(false);
  });
  it('requires app === Liftory', () => {
    expect(
      validateBackup({
        app: 'Other',
        schemaVersion: 1,
        exportedAt: '',
        data: {
          exercises: [],
          workouts: [],
          sets: [],
          routines: [],
          bodyWeights: [],
          personalRecords: [],
          appSettings: {},
        },
      }),
    ).toBe(false);
  });
  it('accepts valid shape', () => {
    expect(
      validateBackup({
        app: 'Liftory',
        schemaVersion: 1,
        exportedAt: '',
        data: {
          exercises: [],
          workouts: [],
          sets: [],
          routines: [],
          bodyWeights: [],
          personalRecords: [],
          appSettings: { weightUnit: 'kg' },
        },
      }),
    ).toBe(true);
  });
  it('rejects when any required array is missing', () => {
    expect(
      validateBackup({
        app: 'Liftory',
        schemaVersion: 1,
        exportedAt: '',
        data: {
          exercises: [],
          workouts: [],
          sets: 'oops',
          routines: [],
          bodyWeights: [],
          personalRecords: [],
          appSettings: {},
        },
      }),
    ).toBe(false);
  });
});
