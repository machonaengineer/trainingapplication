'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { createExercise } from '@/lib/repo/exercises';
import {
  BODY_PARTS,
  BODY_PART_LABEL_JA,
  EQUIPMENT_LABEL_JA,
  type BodyPart,
  type Equipment,
} from '@/types';

const EQUIPMENTS: Equipment[] = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'other'];

export default function NewExercisePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [bodyPart, setBodyPart] = useState<BodyPart>('chest');
  const [equipment, setEquipment] = useState<Equipment>('barbell');
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const e = await createExercise({ name: name.trim(), bodyPart, equipment, isCustom: true });
    router.replace(`/exercises/detail?id=${e.id}`);
  };

  return (
    <div>
      <Header title="新規種目" back />
      <div className="space-y-3">
        <label className="block">
          <span className="section-title">種目名</span>
          <input
            className="input mt-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例: フライ"
            autoFocus
          />
        </label>
        <label className="block">
          <span className="section-title">部位</span>
          <select
            className="input mt-1"
            value={bodyPart}
            onChange={(e) => setBodyPart(e.target.value as BodyPart)}
          >
            {BODY_PARTS.map((p) => (
              <option key={p} value={p}>
                {BODY_PART_LABEL_JA[p]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="section-title">器具</span>
          <select
            className="input mt-1"
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as Equipment)}
          >
            {EQUIPMENTS.map((p) => (
              <option key={p} value={p}>
                {EQUIPMENT_LABEL_JA[p]}
              </option>
            ))}
          </select>
        </label>
        <button className="btn-primary w-full" onClick={onSave} disabled={saving || !name.trim()}>
          保存
        </button>
      </div>
    </div>
  );
}
