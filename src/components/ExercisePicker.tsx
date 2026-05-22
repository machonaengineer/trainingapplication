'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { listExercises, createExercise } from '@/lib/repo/exercises';
import { BODY_PART_LABEL_JA, BODY_PARTS, EQUIPMENT_LABEL_JA } from '@/types';
import type { Exercise, BodyPart } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
}

export const ExercisePicker = ({ open, onClose, onPick }: Props) => {
  const [items, setItems] = useState<Exercise[]>([]);
  const [filter, setFilter] = useState<BodyPart | 'all'>('all');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBodyPart, setNewBodyPart] = useState<BodyPart>('chest');

  useEffect(() => {
    if (!open) return;
    (async () => {
      const ex = await listExercises();
      setItems(ex);
    })();
  }, [open]);

  const filtered = useMemo(() => {
    return items.filter((e) => {
      if (filter !== 'all' && e.bodyPart !== filter) return false;
      if (query && !e.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [items, filter, query]);

  if (!open) return null;

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const e = await createExercise({
      name: newName.trim(),
      bodyPart: newBodyPart,
      equipment: 'barbell',
      isCustom: true,
    });
    onPick(e);
    onClose();
    setNewName('');
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 z-40 bg-bg-base flex flex-col">
      <header className="flex items-center gap-2 px-4 py-3 border-b border-line">
        <h2 className="text-lg font-bold flex-1">種目を選ぶ</h2>
        <button onClick={onClose} aria-label="閉じる" className="text-ink-muted hover:text-ink">
          <X size={22} />
        </button>
      </header>
      <div className="px-4 py-3 space-y-3 border-b border-line">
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
          <button
            className={filter === 'all' ? 'pill-active' : 'pill'}
            onClick={() => setFilter('all')}
          >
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
      <ul className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-line">
        {filtered.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => {
                onPick(e);
                onClose();
              }}
              className="w-full text-left py-3"
            >
              <p className="font-medium">{e.name}</p>
              <p className="text-xs text-ink-muted">
                {BODY_PART_LABEL_JA[e.bodyPart]} · {EQUIPMENT_LABEL_JA[e.equipment]}
              </p>
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="text-center text-ink-muted py-10">該当する種目がありません</li>
        )}
      </ul>
      <div className="border-t border-line p-3">
        {creating ? (
          <div className="space-y-2">
            <input
              className="input"
              placeholder="種目名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <select
              className="input"
              value={newBodyPart}
              onChange={(e) => setNewBodyPart(e.target.value as BodyPart)}
            >
              {BODY_PARTS.map((p) => (
                <option key={p} value={p}>
                  {BODY_PART_LABEL_JA[p]}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => setCreating(false)}>
                キャンセル
              </button>
              <button className="btn-primary flex-1" onClick={handleCreate}>
                追加
              </button>
            </div>
          </div>
        ) : (
          <button className="btn-secondary w-full" onClick={() => setCreating(true)}>
            <Plus size={16} /> 新しい種目を作成
          </button>
        )}
      </div>
    </div>
  );
};
