'use client';

import { Check, Trash2 } from 'lucide-react';
import type { WorkoutSet, SetKind } from '@/types';
import { SET_KIND_SHORT_LABEL_JA } from '@/types';
import { useState } from 'react';

interface SetRowProps {
  set: WorkoutSet;
  previousWeight?: number;
  previousReps?: number;
  onChange: (patch: Partial<WorkoutSet>) => void;
  onComplete: () => void;
  onDelete: () => void;
  onKindChange: (kind: SetKind) => void;
}

const KIND_CYCLE: SetKind[] = ['working', 'warmup', 'drop', 'failure'];
const nextKind = (k: SetKind): SetKind => {
  const i = KIND_CYCLE.indexOf(k);
  return KIND_CYCLE[(i + 1) % KIND_CYCLE.length];
};

const kindColor: Record<SetKind, string> = {
  working: 'bg-accent/15 text-accent border-accent/40',
  warmup: 'bg-warn/15 text-warn border-warn/40',
  drop: 'bg-bg-elev text-ink-muted border-line',
  failure: 'bg-danger/15 text-danger border-danger/40',
};

export const SetRow = ({
  set,
  previousWeight,
  previousReps,
  onChange,
  onComplete,
  onDelete,
  onKindChange,
}: SetRowProps) => {
  const [weight, setWeight] = useState(set.weight ? String(set.weight) : '');
  const [reps, setReps] = useState(set.reps ? String(set.reps) : '');

  const onWeightBlur = () => {
    const v = parseFloat(weight);
    onChange({ weight: Number.isFinite(v) ? v : 0 });
  };
  const onRepsBlur = () => {
    const v = parseInt(reps, 10);
    onChange({ reps: Number.isFinite(v) ? v : 0 });
  };

  const submit = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    onChange({
      weight: Number.isFinite(w) ? w : previousWeight ?? 0,
      reps: Number.isFinite(r) ? r : previousReps ?? 0,
    });
    onComplete();
  };

  return (
    <div
      className={`grid items-center gap-2 py-2 px-1 rounded-lg ${
        set.completed ? 'bg-accent/5' : ''
      }`}
      style={{ gridTemplateColumns: '2rem 2rem 1fr 1fr 2.5rem 2rem' }}
    >
      <span className="text-center text-sm text-ink-muted font-mono">{set.setIndex + 1}</span>
      <button
        type="button"
        onClick={() => onKindChange(nextKind(set.kind))}
        className={`text-xs rounded-md py-1 border font-bold ${kindColor[set.kind]}`}
        aria-label={`セット種別: ${SET_KIND_SHORT_LABEL_JA[set.kind]}`}
      >
        {SET_KIND_SHORT_LABEL_JA[set.kind]}
      </button>
      <input
        className="input-num"
        type="text"
        inputMode="decimal"
        value={weight}
        onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))}
        onBlur={onWeightBlur}
        placeholder={previousWeight !== undefined ? String(previousWeight) : 'kg'}
        aria-label="重量"
      />
      <input
        className="input-num"
        type="text"
        inputMode="numeric"
        value={reps}
        onChange={(e) => setReps(e.target.value.replace(/[^0-9]/g, ''))}
        onBlur={onRepsBlur}
        placeholder={previousReps !== undefined ? String(previousReps) : 'rep'}
        aria-label="回数"
      />
      <button
        type="button"
        onClick={submit}
        className={`rounded-lg py-2 ${
          set.completed
            ? 'bg-accent text-bg-base'
            : 'bg-bg-elev text-ink-muted border border-line'
        }`}
        aria-label="セット完了"
      >
        <Check size={18} className="mx-auto" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="text-ink-muted hover:text-danger"
        aria-label="セットを削除"
      >
        <Trash2 size={16} className="mx-auto" />
      </button>
    </div>
  );
};
