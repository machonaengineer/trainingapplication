'use client';

import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'warn' | 'danger';

export interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

interface UIState {
  toasts: ToastItem[];
  showToast: (text: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
}

let nextId = 1;

export const useUI = create<UIState>((set) => ({
  toasts: [],
  showToast: (text, tone = 'info') => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 2400);
  },
  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));
