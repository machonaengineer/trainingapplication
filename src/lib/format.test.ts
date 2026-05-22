import { describe, it, expect } from 'vitest';
import { formatDuration, formatWeight, formatVolume, isoDateOf } from './format';

describe('formatDuration', () => {
  it('formats seconds to mm:ss', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(5)).toBe('00:05');
    expect(formatDuration(60)).toBe('01:00');
    expect(formatDuration(95)).toBe('01:35');
    expect(formatDuration(-3)).toBe('00:00');
  });
});

describe('formatWeight', () => {
  it('returns integer when whole', () => {
    expect(formatWeight(60)).toBe('60 kg');
    expect(formatWeight(60.5)).toBe('60.5 kg');
    expect(formatWeight(0)).toBe('0 kg');
  });
});

describe('formatVolume', () => {
  it('rounds and adds locale grouping', () => {
    expect(formatVolume(1234.6)).toBe('1,235 kg');
  });
});

describe('isoDateOf', () => {
  it('returns YYYY-MM-DD', () => {
    expect(isoDateOf('2026-05-22T12:34:56.789Z')).toBe('2026-05-22');
  });
});
