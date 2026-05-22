'use client';

import { useMemo, useState } from 'react';
import { Scale, X } from 'lucide-react';
import { computePlates, DEFAULT_BAR_WEIGHT_KG } from '@/lib/plates';

interface Props {
  weight: number;
  open: boolean;
  onClose: () => void;
}

export const PlateCalculator = ({ weight, open, onClose }: Props) => {
  const [bar, setBar] = useState(DEFAULT_BAR_WEIGHT_KG);
  const breakdown = useMemo(() => computePlates(weight, bar), [weight, bar]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-bg-card border border-line rounded-t-2xl sm:rounded-2xl w-full max-w-md p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-3">
          <Scale size={20} className="text-accent" />
          <p className="font-bold">プレート計算</p>
          <div className="flex-1" />
          <button onClick={onClose} aria-label="閉じる" className="text-ink-muted">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <p className="text-xs text-ink-muted">目標重量</p>
            <p className="text-2xl font-bold">{weight} kg</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">バー</p>
            <select
              className="input mt-1 !py-2 text-center"
              value={bar}
              onChange={(e) => setBar(parseFloat(e.target.value))}
            >
              {[10, 15, 20, 25].map((b) => (
                <option key={b} value={b}>
                  {b} kg
                </option>
              ))}
            </select>
          </div>
        </div>

        {breakdown.perSide.length === 0 ? (
          <p className="text-ink-muted text-sm py-4 text-center">
            バーのみ ({breakdown.bar} kg)
          </p>
        ) : (
          <>
            <p className="section-title mb-2">片側に装着</p>
            <ul className="space-y-1">
              {breakdown.perSide.map((p) => (
                <li key={p.weight} className="flex items-center gap-3">
                  <span className="inline-flex w-14 justify-center rounded-md bg-accent/15 text-accent border border-accent/40 py-1 font-mono text-sm">
                    {p.weight}kg
                  </span>
                  <span className="text-ink-muted">×</span>
                  <span className="font-mono">{p.count}</span>
                  <span className="text-ink-muted text-xs">片側</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-line flex justify-between text-sm">
              <span className="text-ink-muted">合計</span>
              <span className="font-mono">
                {breakdown.totalLoaded} kg
                {breakdown.remainder > 0 && (
                  <span className="ml-2 text-warn">(差分 {breakdown.remainder} kg)</span>
                )}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
