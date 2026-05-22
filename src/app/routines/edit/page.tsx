'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronUp, ChevronDown, Trash2, Plus, Play } from 'lucide-react';
import { Header } from '@/components/Header';
import { getRoutine, putRoutine, deleteRoutine } from '@/lib/repo/routines';
import { listExercises } from '@/lib/repo/exercises';
import { ExercisePicker } from '@/components/ExercisePicker';
import type { Exercise, Routine, RoutineExercise } from '@/types';
import { useUI } from '@/stores/uiStore';

function RoutineEditor() {
  const sp = useSearchParams();
  const id = sp?.get('id') ?? '';
  const router = useRouter();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [exMap, setExMap] = useState<Map<string, Exercise>>(new Map());
  const [pickerOpen, setPickerOpen] = useState(false);
  const showToast = useUI((s) => s.showToast);

  const load = useCallback(async () => {
    if (!id) {
      router.replace('/routines');
      return;
    }
    const [r, exList] = await Promise.all([getRoutine(id), listExercises()]);
    if (!r) {
      router.replace('/routines');
      return;
    }
    setRoutine(r);
    setExMap(new Map(exList.map((e) => [e.id, e])));
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  if (!routine) return <p className="text-ink-muted py-10 text-center">読み込み中…</p>;

  const persist = async (next: Routine) => {
    next.updatedAt = new Date().toISOString();
    setRoutine(next);
    await putRoutine(next);
  };

  const onNameChange = (v: string) => persist({ ...routine, name: v });

  const onAddExercise = async (e: Exercise) => {
    if (routine.exercises.some((re) => re.exerciseId === e.id)) {
      showToast('この種目はすでに含まれています', 'warn');
      return;
    }
    const newExercises: RoutineExercise[] = [
      ...routine.exercises,
      { exerciseId: e.id, targetSets: 3, targetReps: 8 },
    ];
    await persist({ ...routine, exercises: newExercises });
  };

  const updateAt = (idx: number, patch: Partial<RoutineExercise>) => {
    const next = [...routine.exercises];
    next[idx] = { ...next[idx], ...patch };
    persist({ ...routine, exercises: next });
  };

  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= routine.exercises.length) return;
    const next = [...routine.exercises];
    [next[idx], next[j]] = [next[j], next[idx]];
    persist({ ...routine, exercises: next });
  };

  const removeAt = (idx: number) => {
    const next = routine.exercises.filter((_, i) => i !== idx);
    persist({ ...routine, exercises: next });
  };

  const onDelete = async () => {
    if (!confirm('このルーティンを削除しますか?')) return;
    await deleteRoutine(routine.id);
    router.replace('/routines');
  };

  return (
    <div>
      <Header
        title="ルーティン編集"
        back
        right={
          <button onClick={onDelete} className="p-1 text-danger" aria-label="削除">
            <Trash2 size={20} />
          </button>
        }
      />

      <div className="space-y-3">
        <input
          className="input text-lg font-bold"
          value={routine.name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="ルーティン名"
        />

        <div className="card !p-3">
          <p className="section-title mb-2">種目</p>
          {routine.exercises.length === 0 && (
            <p className="text-ink-muted text-sm py-2">「種目を追加」から始めましょう</p>
          )}
          <ul className="divide-y divide-line">
            {routine.exercises.map((re, idx) => {
              const ex = exMap.get(re.exerciseId);
              return (
                <li key={`${re.exerciseId}-${idx}`} className="py-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-ink-muted w-6 text-center">{idx + 1}</span>
                    <p className="flex-1 truncate">{ex?.name ?? '(削除された種目)'}</p>
                    <button onClick={() => move(idx, -1)} aria-label="上へ" className="p-1 text-ink-muted">
                      <ChevronUp size={16} />
                    </button>
                    <button onClick={() => move(idx, 1)} aria-label="下へ" className="p-1 text-ink-muted">
                      <ChevronDown size={16} />
                    </button>
                    <button onClick={() => removeAt(idx)} aria-label="削除" className="p-1 text-danger">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2 pl-8">
                    <label className="text-xs text-ink-muted">
                      セット
                      <input
                        type="number"
                        min={1}
                        max={20}
                        className="input mt-1 text-center"
                        value={re.targetSets}
                        onChange={(e) => updateAt(idx, { targetSets: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                      />
                    </label>
                    <label className="text-xs text-ink-muted">
                      回数
                      <input
                        type="number"
                        min={0}
                        className="input mt-1 text-center"
                        value={re.targetReps ?? ''}
                        onChange={(e) => updateAt(idx, { targetReps: parseInt(e.target.value, 10) || undefined })}
                      />
                    </label>
                    <label className="text-xs text-ink-muted">
                      重量
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        className="input mt-1 text-center"
                        value={re.targetWeight ?? ''}
                        onChange={(e) => updateAt(idx, { targetWeight: parseFloat(e.target.value) || undefined })}
                      />
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
          <button className="btn-secondary w-full mt-3" onClick={() => setPickerOpen(true)}>
            <Plus size={16} /> 種目を追加
          </button>
        </div>

        <button
          className="btn-primary w-full"
          onClick={() => router.push(`/workout/from-routine?id=${routine.id}`)}
        >
          <Play size={18} /> このルーティンを今日始める
        </button>
      </div>

      <ExercisePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={onAddExercise} />
    </div>
  );
}

export default function RoutineEditPage() {
  return (
    <Suspense fallback={<p className="text-ink-muted py-10 text-center">読み込み中…</p>}>
      <RoutineEditor />
    </Suspense>
  );
}
