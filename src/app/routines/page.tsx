'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Header } from '@/components/Header';
import { listRoutines } from '@/lib/repo/routines';
import type { Routine } from '@/types';
import { EmptyState } from '@/components/EmptyState';

export default function RoutinesPage() {
  const [items, setItems] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      setItems(await listRoutines());
      setLoading(false);
    })();
  }, []);
  return (
    <div>
      <Header
        title="ルーティン"
        back
        right={
          <Link href="/routines/new" className="p-1 text-accent" aria-label="新規ルーティン">
            <Plus size={22} />
          </Link>
        }
      />
      {loading && <p className="text-ink-muted">読み込み中…</p>}
      {!loading && items.length === 0 && (
        <EmptyState
          title="まだルーティンがありません"
          description="よく行う種目セットを保存しておくと、ホームから1タップで開始できます"
          action={
            <Link href="/routines/new" className="btn-primary">
              <Plus size={16} /> 新規ルーティン
            </Link>
          }
        />
      )}
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id}>
            <Link href={`/routines/edit?id=${r.id}`} className="card block hover:border-accent/40">
              <p className="font-bold">{r.name}</p>
              <p className="text-xs text-ink-muted mt-1">{r.exercises.length} 種目</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
