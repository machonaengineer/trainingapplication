'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  isToday,
} from 'date-fns';
import { ja } from 'date-fns/locale';
import { Header } from '@/components/Header';
import { listWorkouts } from '@/lib/repo/workouts';
import { listSetsByWorkout } from '@/lib/repo/sets';
import { listExercises } from '@/lib/repo/exercises';
import type { Exercise, Workout } from '@/types';

export default function CalendarPage() {
  const router = useRouter();
  const [cursor, setCursor] = useState(() => new Date());
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selected, setSelected] = useState<Date | null>(() => new Date());
  const [exMap, setExMap] = useState<Map<string, Exercise>>(new Map());
  const [selectedSummary, setSelectedSummary] = useState<{ title: string; lines: string[] }[]>([]);

  useEffect(() => {
    (async () => {
      const [ws, ex] = await Promise.all([listWorkouts(), listExercises()]);
      setWorkouts(ws);
      setExMap(new Map(ex.map((e) => [e.id, e])));
    })();
  }, []);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const workoutByDate = useMemo(() => {
    const m = new Map<string, Workout[]>();
    for (const w of workouts) {
      const arr = m.get(w.date) ?? [];
      arr.push(w);
      m.set(w.date, arr);
    }
    return m;
  }, [workouts]);

  useEffect(() => {
    (async () => {
      if (!selected) {
        setSelectedSummary([]);
        return;
      }
      const key = format(selected, 'yyyy-MM-dd');
      const ws = workoutByDate.get(key) ?? [];
      const summaries: { title: string; lines: string[] }[] = [];
      for (const w of ws) {
        const sets = await listSetsByWorkout(w.id);
        const byEx = new Map<string, typeof sets>();
        for (const s of sets) {
          const arr = byEx.get(s.exerciseId) ?? [];
          arr.push(s);
          byEx.set(s.exerciseId, arr);
        }
        const lines: string[] = [];
        for (const [exId, arr] of byEx.entries()) {
          const ex = exMap.get(exId);
          const display = arr
            .filter((s) => s.completed)
            .map((s) => `${s.weight}×${s.reps}`)
            .join(' / ');
          lines.push(`${ex?.name ?? '?'}  ${display}`);
        }
        summaries.push({ title: w.title ?? 'トレーニング', lines });
      }
      setSelectedSummary(summaries);
    })();
  }, [selected, workoutByDate, exMap]);

  return (
    <div>
      <Header title={format(cursor, 'yyyy年 M月', { locale: ja })} back />

      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setCursor(subMonths(cursor, 1))}
          className="p-2 rounded-lg text-ink-muted hover:bg-bg-elev"
          aria-label="前の月"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => {
            const now = new Date();
            setCursor(now);
            setSelected(now);
          }}
          className="text-sm text-accent"
        >
          今日へ
        </button>
        <button
          onClick={() => setCursor(addMonths(cursor, 1))}
          className="p-2 rounded-lg text-ink-muted hover:bg-bg-elev"
          aria-label="次の月"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-muted mb-1">
        {['日', '月', '火', '水', '木', '金', '土'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const key = format(d, 'yyyy-MM-dd');
          const has = workoutByDate.has(key);
          const inMonth = isSameMonth(d, cursor);
          const isSelected = selected && isSameDay(d, selected);
          const today = isToday(d);
          return (
            <button
              key={key}
              onClick={() => setSelected(d)}
              className={`aspect-square rounded-lg text-sm flex flex-col items-center justify-center border ${
                isSelected
                  ? 'border-accent bg-accent/10 text-accent'
                  : today
                    ? 'border-accent/40 text-ink'
                    : 'border-transparent'
              } ${inMonth ? '' : 'text-ink-dim opacity-60'}`}
            >
              <span>{format(d, 'd')}</span>
              {has && <span className="block h-1 w-1 rounded-full bg-accent mt-0.5" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {selected && (
          <p className="section-title mb-2">{format(selected, 'M月d日 (E)', { locale: ja })}</p>
        )}
        {selectedSummary.length === 0 ? (
          <p className="text-ink-muted text-sm">この日にトレーニング記録はありません</p>
        ) : (
          <ul className="space-y-3">
            {(workoutByDate.get(selected ? format(selected, 'yyyy-MM-dd') : '') ?? []).map((w, idx) => {
              const sum = selectedSummary[idx];
              return (
                <li key={w.id}>
                  <button
                    onClick={() => router.push(`/workout/session?id=${w.id}`)}
                    className="card !p-3 block w-full text-left hover:border-accent/40"
                  >
                    <p className="font-bold">{sum?.title ?? w.title ?? 'トレーニング'}</p>
                    {sum?.lines.map((l, i) => (
                      <p key={i} className="text-xs text-ink-muted mt-1 font-mono truncate">{l}</p>
                    ))}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-6 text-xs text-ink-dim">
        前回値はカレンダー上で日付を選び、各セッションを開いて確認できます。
      </p>
      <p className="text-xs text-ink-dim">
        日付に出ているマークは、その日に1セッション以上記録があることを表します ({workouts.length} 件)。
      </p>
    </div>
  );
}
