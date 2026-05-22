import { describe, it, expect } from 'vitest';
import { newId } from './id';

describe('newId', () => {
  it('returns 26-char ULID', () => {
    const a = newId();
    expect(typeof a).toBe('string');
    expect(a.length).toBe(26);
  });
  it('returns unique values', () => {
    const set = new Set(Array.from({ length: 200 }, () => newId()));
    expect(set.size).toBe(200);
  });
});
