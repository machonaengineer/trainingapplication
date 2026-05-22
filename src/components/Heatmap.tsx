'use client';

import { useMemo } from 'react';
import { heatLevel, type HeatPoint } from '@/lib/stats';

interface Props {
  points: HeatPoint[];
  weeks?: number;
}

const levelClass: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-bg-elev/60',
  1: 'bg-accent/20',
  2: 'bg-accent/45',
  3: 'bg-accent/70',
  4: 'bg-accent',
};

export const Heatmap = ({ points, weeks = 12 }: Props) => {
  const max = useMemo(() => points.reduce((m, p) => (p.count > m ? p.count : m), 0), [points]);
  const sliced = useMemo(() => points.slice(-weeks * 7), [points, weeks]);

  // group into columns (weeks). Each column has 7 days (Mon-Sun).
  const columns: (HeatPoint | null)[][] = [];
  for (let i = 0; i < sliced.length; i += 7) {
    columns.push(sliced.slice(i, i + 7));
  }

  return (
    <div className="overflow-x-auto scroll-x-hidden">
      <div className="flex gap-[3px] min-w-min" style={{ width: `${columns.length * 14}px` }}>
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[3px]">
            {col.map((p, ri) =>
              p ? (
                <span
                  key={p.date}
                  title={`${p.date} · ${p.count} 本番セット`}
                  className={`block w-[11px] h-[11px] rounded-[2px] ${levelClass[heatLevel(p.count, max)]}`}
                />
              ) : (
                <span key={ri} className="block w-[11px] h-[11px]" />
              ),
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 mt-2 text-xs text-ink-muted">
        <span>少ない</span>
        {[0, 1, 2, 3, 4].map((lv) => (
          <span key={lv} className={`w-[11px] h-[11px] rounded-[2px] ${levelClass[lv as 0 | 1 | 2 | 3 | 4]}`} />
        ))}
        <span>多い</span>
      </div>
    </div>
  );
};
