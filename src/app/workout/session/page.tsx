'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, MoreHorizontal, Plus, Copy, Scale } from 'lucide-react';
import {
  deleteWorkoutCascade,
  getWorkout,
  putWorkout,
} from '@/lib/repo/workouts';
import {
  createSet,
  deleteSet,
  findPreviousSetsForExercise,
  listSetsByWorkout,
  putSet,
} from '@/lib/repo/sets';
import { listExercises } from '@/lib/repo/exercises';
import { getSettings } from '@/lib/repo/settings';
import type { Exercise, Workout, WorkoutSet, SetKind, AppSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import { SetRow } from '@/components/SetRow';
import { ExercisePicker } from '@/components/ExercisePicker';
import { PlateCalculator } from '@/components/PlateCalculator';
import { useTimer } from '@/stores/timerStore';
import { useUI } from '@/stores/uiStore';
import { sumVolume, estimateOneRm, isPRCandidate } from '@/lib/calc';
import { formatDateWithDow, formatVolume, formatWeight } from '@/lib/format';

interface PreviousMap {
  [exerciseId: string]: { weight?: number; reps?: number; performedAt?: string }[];
}

function WorkoutSession() {
  const router = useRouter();
  const sp = useSearchParams();
  const sessionId = sp?.get('id') ?? '';

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [exMap, setExMap] = useState<Map<string, Exercise>>(new Map());
  const [previous, setPrevious] = useState<PreviousMap>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [plateWeight, setPlateWeight] = useState<number | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const startTimer = useTimer((s) => s.start);
  const showToast = useUI((s) => s.showToast);

  const load = useCallback(async () => {
    if (!sessionId) {
      router.replace('/');
      return;
    }
    const [w, s, ex, st] = await Promise.all([
      getWorkout(sessionId),
      listSetsByWorkout(sessionId),
      listExercises(),
      getSettings(),
    ]);
    if (!w) {
      router.replace('/');
      return;
    }
    setWorkout(w);
    setSets(s);
    setExMap(new Map(ex.map((e) => [e.id, e])));
    setSettings(st);

    const uniqExIds = Array.from(new Set(s.map((x) => x.exerciseId)));
    const prevEntries: PreviousMap = {};
    for (const eid of uniqExIds) {
      const prev = await findPreviousSetsForExercise(eid, sessionId);
      prevEntries[eid] = prev.map((p) => ({
        weight: p.weight,
        reps: p.reps,
        performedAt: p.performedAt,
      }));
    }
    setPrevious(prevEntries);
  }, [sessionId, router]);

  useEffect(() => {
    load();
  }, [load]);

  const grouped = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>();
    for (const s of sets) {
      const arr = map.get(s.exerciseId) ?? [];
      arr.push(s);
      map.set(s.exerciseId, arr);
    }
    for (const arr of map.values()) arr.sort((a, b) => a.setIndex - b.setIndex);
    return Array.from(map.entries());
  }, [sets]);

  const totalVolume = useMemo(() => sumVolume(sets), [sets]);
  const completedSets = sets.filter((s) => s.completed && isPRCandidate(s)).length;

  const onAddExercise = async (e: Exercise) => {
    if (!workout) return;
    const existing = sets.filter((s) => s.exerciseId === e.id);
    if (existing.length > 0) {
      showToast(`${e.name} は既に追加されています`, 'info');
      return;
    }
    const s = createSet({
      workoutId: workout.id,
      exerciseId: e.id,
      setIndex: 0,
      weight: 0,
      reps: 0,
    });
    await putSet(s);
    await load();
  };

  const onAddSet = async (exerciseId: string) => {
    if (!workout) return;
    const existing = sets.filter((s) => s.exerciseId === exerciseId);
    const last = existing[existing.length - 1];
    const s = createSet({
      workoutId: workout.id,
      exerciseId,
      setIndex: existing.length,
      weight: last?.weight ?? 0,
      reps: last?.reps ?? 0,
      kind: last?.kind ?? 'working',
    });
    await putSet(s);
    await load();
  };

  const onCopyLast = async (exerciseId: string) => {
    if (!workout) return;
    const existing = sets.filter((s) => s.exerciseId === exerciseId);
    if (existing.length === 0) return;
    const last = existing[existing.length - 1];
    const s = createSet({
      workoutId: workout.id,
      exerciseId,
      setIndex: existing.length,
      weight: last.weight,
      reps: last.reps,
      kind: last.kind,
      rpe: last.rpe,
      rir: last.rir,
    });
    await putSet(s);
    await load();
  };

  const onChangeSet = async (id: string, patch: Partial<WorkoutSet>) => {
    const target = sets.find((s) => s.id === id);
    if (!target) return;
    const next = { ...target, ...patch };
    await putSet(next);
    setSets((arr) => arr.map((s) => (s.id === id ? next : s)));
  };

  const onCompleteSet = async (id: string) => {
    const target = sets.find((s) => s.id === id);
    if (!target) return;
    const next: WorkoutSet = {
      ...target,
      completed: !target.completed,
      performedAt: new Date().toISOString(),
    };
    await putSet(next);
    setSets((arr) => arr.map((s) => (s.id === id ? next : s)));
    if (next.completed) {
      startTimer(settings.defaultRestSeconds);
      if (settings.hapticFeedback && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(30);
        } catch {
          /* noop */
        }
      }
      const oneRm = estimateOneRm(next.weight, next.reps);
      if (next.kind === 'working' && oneRm > 0) {
        showToast(
          `セット完了 · 推定1RM ${oneRm.toFixed(1)} ${settings.weightUnit}`,
          'success',
        );
      } else {
        showToast('セット完了', 'success');
      }
    }
  };

  const onDeleteSet = async (id: string) => {
    if (!confirm('このセットを削除しますか?')) return;
    await deleteSet(id);
    setSets((arr) => arr.filter((s) => s.id !== id));
  };

  const onKindChange = async (id: string, kind: SetKind) => {
    await onChangeSet(id, { kind });
  };

  const onFinishWorkout = async () => {
    if (!workout) return;
    const next: Workout = { ...workout, endedAt: new Date().toISOString() };
    await putWorkout(next);
    showToast('セッションを保存しました', 'success');
    router.push('/');
  };

  const onDeleteWorkout = async () => {
    if (!workout) return;
    if (!confirm('このセッションを完全に削除しますか?')) return;
    await deleteWorkoutCascade(workout.id);
    router.replace('/');
  };

  if (!workout) {
    return <p className="text-ink-muted py-10 text-center">読み込み中…</p>;
  }

  return (
    <div>
      <header className="sticky top-0 z-10 -mx-4 mb-2 bg-bg-base/95 backdrop-blur px-4 py-3 flex items-center gap-2 border-b border-line">
        <button onClick={() => router.push('/')} className="p-1 -ml-1 text-ink" aria-label="ホームへ戻る">
          <ChevronLeft size={24} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold truncate">{workout.title ?? 'トレーニング'}</h1>
          <p className="text-xs text-ink-muted">{formatDateWithDow(workout.startedAt)}</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1 text-ink-muted hover:text-ink"
            aria-label="メニュー"
          >
            <MoreHorizontal size={22} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-line bg-bg-card shadow-xl py-1">
              <button
                className="w-full text-left px-3 py-2 text-sm hover:bg-bg-elev"
                onClick={() => {
                  setMenuOpen(false);
                  const t = prompt('タイトル', workout.title ?? '') ?? workout.title;
                  if (t !== undefined) {
                    putWorkout({ ...workout, title: t || undefined }).then(load);
                  }
                }}
              >
                タイトルを編集
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-danger hover:bg-bg-elev"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteWorkout();
                }}
              >
                セッションを削除
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="space-y-4 pb-32">
        {grouped.length === 0 && (
          <div className="card text-center py-10 text-ink-muted">
            「+ 種目を追加」から始めましょう
          </div>
        )}

        {grouped.map(([exerciseId, exSets]) => {
          const ex = exMap.get(exerciseId);
          const prevList = previous[exerciseId] ?? [];
          return (
            <div key={exerciseId} className="card !p-3">
              <div className="flex items-center justify-between mb-2 gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold truncate">{ex?.name ?? '不明な種目'}</p>
                  {prevList.length > 0 && (
                    <p className="text-xs text-ink-muted mt-0.5">
                      前回: {formatWeight(prevList[0].weight ?? 0, settings.weightUnit)} ×{' '}
                      {prevList[0].reps ?? 0}
                    </p>
                  )}
                </div>
                {ex?.equipment === 'barbell' && (
                  <button
                    type="button"
                    onClick={() => {
                      const w =
                        exSets.find((s) => !s.completed)?.weight ??
                        exSets[exSets.length - 1]?.weight ??
                        prevList[0]?.weight ??
                        0;
                      setPlateWeight(w || 60);
                    }}
                    className="shrink-0 pill !py-1.5 text-xs inline-flex items-center gap-1"
                    aria-label="プレート計算"
                  >
                    <Scale size={12} /> プレート
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {exSets.map((s, idx) => (
                  <SetRow
                    key={s.id}
                    set={s}
                    previousWeight={prevList[idx]?.weight}
                    previousReps={prevList[idx]?.reps}
                    onChange={(patch) => onChangeSet(s.id, patch)}
                    onComplete={() => onCompleteSet(s.id)}
                    onDelete={() => onDeleteSet(s.id)}
                    onKindChange={(k) => onKindChange(s.id, k)}
                  />
                ))}
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  className="btn-secondary flex-1 !py-2 text-sm"
                  onClick={() => onAddSet(exerciseId)}
                >
                  <Plus size={14} /> セット追加
                </button>
                <button
                  className="btn-secondary flex-1 !py-2 text-sm"
                  onClick={() => onCopyLast(exerciseId)}
                >
                  <Copy size={14} /> コピー
                </button>
              </div>
            </div>
          );
        })}

        <button className="btn-secondary w-full" onClick={() => setPickerOpen(true)}>
          <Plus size={18} /> 種目を追加
        </button>
      </div>

      <div
        className="fixed bottom-0 left-0 right-0 z-20 border-t border-line bg-bg-base/95 backdrop-blur px-4 py-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
      >
        <div className="mx-auto max-w-screen-sm">
          <div className="flex items-baseline gap-3 mb-2 text-sm">
            <span className="text-ink-muted">本番セット</span>
            <span className="font-mono">{completedSets}</span>
            <span className="text-ink-muted">総挙上量</span>
            <span className="font-mono">{formatVolume(totalVolume, settings.weightUnit)}</span>
          </div>
          <button className="btn-primary w-full" onClick={onFinishWorkout}>
            セッションを終了して保存
          </button>
        </div>
      </div>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={onAddExercise}
      />

      <PlateCalculator
        open={plateWeight !== null}
        weight={plateWeight ?? 0}
        onClose={() => setPlateWeight(null)}
      />
    </div>
  );
}

export default function WorkoutSessionPage() {
  return (
    <Suspense fallback={<p className="text-ink-muted py-10 text-center">読み込み中…</p>}>
      <WorkoutSession />
    </Suspense>
  );
}
