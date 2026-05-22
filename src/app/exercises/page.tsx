'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { Header } from '@/components/Header';
import { listExercises } from '@/lib/repo/exercises';
import {
  BODY_PARTS,
  BODY_PART_LABEL_JA,
  EQUIPMENT_LABEL_JA,
  type BodyPart,
  type Exercise,
} from '@/types';

export default function ExercisesPage() {
  const [items, setItems] = useState<Exercise[]>([]);
  const [filter, setFilter] = useState<BodyPart | 'all'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    (async () => setItems(await listExercises()))();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((e) => {
      if (filter !== 'all' && e.bodyPart !== filter) return false;
      if (query && !e.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [items, filter, query]);

  return (
    <div>
      <Header
        title="種目"
        back
        right={
          <Link href="/exercises/new" className="p-1 text-accent" aria-label="新規種目">
            <Plus size={22} />
          </Link>
        }
      />
      <div className="space-y-3 mb-3">
        <div className="flex items-center bg-bg-elev rounded-xl px-3 border border-line">
          <Search size={18} className="text-ink-muted" />
          <input
            className="bg-transparent flex-1 px-2 py-2 text-ink placeholder-ink-dim outline-none"
            placeholder="検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scroll-x-hidden">
          <button className={filter === 'all' ? 'pill-active' : 'pill'} onClick={() => setFilter('all')}>
            全
          </button>
          {BODY_PARTS.map((p) => (
            <button
              key={p}
              className={filter === p ? 'pill-active' : 'pill'}
              onClick={() => setFilter(p)}
            >
              {BODY_PART_LABEL_JA[p]}
            </button>
          ))}
        </div>
      </div>
      <ul className="divide-y divide-line">
        {filtered.map((e) => (
          <li key={e.id}>
            <Link href={`/exercises/detail?id=${e.id}`} className="block py-3">
              <p className="font-medium">{e.name}</p>
              <p className="text-xs text-ink-muted">
                {BODY_PART_LABEL_JA[e.bodyPart]} · {EQUIPMENT_LABEL_JA[e.equipment]}
                {e.isCustom && ' · カスタム'}
              </p>
            </Link>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="text-center text-ink-muted py-10">該当する種目がありません</li>
        )}
      </ul>
    </div>
  );
}
