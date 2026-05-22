import { describe, it, expect } from 'vitest';
import { computePlates } from './plates';

describe('computePlates', () => {
  it('returns empty plates when target <= bar', () => {
    const b = computePlates(20);
    expect(b.perSide.length).toBe(0);
    expect(b.totalLoaded).toBe(20);
  });
  it('greedy plate selection for 82.5kg on 20kg bar', () => {
    const b = computePlates(82.5);
    // per side target = (82.5 - 20)/2 = 31.25
    // greedy: 25, 5, 1.25
    const map = Object.fromEntries(b.perSide.map((p) => [p.weight, p.count]));
    expect(map[25]).toBe(1);
    expect(map[5]).toBe(1);
    expect(map[1.25]).toBe(1);
    expect(b.totalLoaded).toBeCloseTo(82.5, 6);
  });
  it('handles unreachable target gracefully', () => {
    const b = computePlates(20.3); // 0.15 per side, smallest plate is 0.5
    expect(b.remainder).toBeGreaterThan(0);
  });
  it('produces a stable breakdown for 100kg', () => {
    const b = computePlates(100);
    // per side = 40 → greedy yields 25 + 15
    const map = Object.fromEntries(b.perSide.map((p) => [p.weight, p.count]));
    expect(map[25]).toBe(1);
    expect(map[15]).toBe(1);
    expect(b.totalLoaded).toBeCloseTo(100, 6);
  });
});
