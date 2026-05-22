'use client';

import { create } from 'zustand';

interface TimerState {
  startedAt: number | null;
  durationSec: number;
  remainingSec: number;
  running: boolean;
  tickIntervalId: number | null;
  start: (durationSec: number) => void;
  stop: () => void;
  add: (sec: number) => void;
  tick: () => void;
}

let intervalId: ReturnType<typeof setInterval> | null = null;

export const useTimer = create<TimerState>((set, get) => ({
  startedAt: null,
  durationSec: 0,
  remainingSec: 0,
  running: false,
  tickIntervalId: null,
  start: (durationSec) => {
    if (intervalId) clearInterval(intervalId);
    const startedAt = Date.now();
    set({ startedAt, durationSec, remainingSec: durationSec, running: true });
    intervalId = setInterval(() => {
      get().tick();
    }, 250);
  },
  stop: () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    set({ startedAt: null, durationSec: 0, remainingSec: 0, running: false });
  },
  add: (sec) => {
    const { running, durationSec } = get();
    if (!running) return;
    const newDuration = durationSec + sec;
    set({ durationSec: newDuration });
    get().tick();
  },
  tick: () => {
    const { startedAt, durationSec, running } = get();
    if (!running || startedAt === null) return;
    const elapsed = (Date.now() - startedAt) / 1000;
    const remaining = Math.max(0, Math.ceil(durationSec - elapsed));
    set({ remainingSec: remaining });
    if (remaining <= 0) {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      set({ running: false });
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([60, 40, 60]);
        } catch {
          /* noop */
        }
      }
    }
  },
}));
