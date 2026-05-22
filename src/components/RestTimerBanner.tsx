'use client';

import { Timer, X, Plus, Minus, SkipForward } from 'lucide-react';
import { useTimer } from '@/stores/timerStore';
import { formatDuration } from '@/lib/format';

export const RestTimerBanner = () => {
  const running = useTimer((s) => s.running);
  const remaining = useTimer((s) => s.remainingSec);
  const stop = useTimer((s) => s.stop);
  const add = useTimer((s) => s.add);

  if (!running) return null;

  return (
    <div
      className="sticky top-0 z-30 border-b border-accent/40 bg-accent/10 backdrop-blur"
      role="status"
    >
      <div className="mx-auto max-w-screen-sm px-4 py-2 flex items-center gap-2">
        <Timer size={18} className="text-accent" />
        <span className="font-mono text-lg text-accent tabular-nums">{formatDuration(remaining)}</span>
        <span className="text-xs text-ink-muted hidden xs:inline">レスト</span>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => add(-15)}
          className="px-2 py-1 rounded-lg text-xs bg-bg-elev text-ink-muted border border-line inline-flex items-center gap-1"
          aria-label="15秒短縮"
        >
          <Minus size={12} />
          15s
        </button>
        <button
          type="button"
          onClick={() => add(15)}
          className="px-2 py-1 rounded-lg text-xs bg-accent/15 text-accent border border-accent/30 inline-flex items-center gap-1"
          aria-label="15秒追加"
        >
          <Plus size={12} />
          15s
        </button>
        <button
          type="button"
          onClick={stop}
          className="px-2 py-1 rounded-lg text-xs bg-bg-elev text-ink-muted border border-line inline-flex items-center gap-1"
          aria-label="スキップ"
        >
          <SkipForward size={12} />
          スキップ
        </button>
        <button
          type="button"
          onClick={stop}
          className="p-1 text-ink-muted hover:text-ink"
          aria-label="タイマーを停止"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
