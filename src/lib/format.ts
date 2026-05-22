import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

export const formatDate = (iso: string, fmt = 'yyyy/MM/dd'): string => {
  try {
    return format(parseISO(iso), fmt, { locale: ja });
  } catch {
    return iso;
  }
};

export const formatDateWithDow = (iso: string): string => formatDate(iso, 'yyyy/MM/dd (E)');

export const formatTime = (iso: string): string => formatDate(iso, 'HH:mm');

export const formatDateTime = (iso: string): string => formatDate(iso, 'yyyy/MM/dd HH:mm');

export const formatWeight = (n: number, unit: 'kg' | 'lb' = 'kg'): string => {
  if (n === 0) return `0 ${unit}`;
  const fixed = Number.isInteger(n) ? n.toString() : n.toFixed(1);
  return `${fixed} ${unit}`;
};

export const formatDuration = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const formatVolume = (n: number, unit: 'kg' | 'lb' = 'kg'): string => {
  return `${Math.round(n).toLocaleString('ja-JP')} ${unit}`;
};

export const todayIsoDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const isoDateOf = (iso: string): string => iso.slice(0, 10);
