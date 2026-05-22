'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Header } from '@/components/Header';
import { listAllSets } from '@/lib/repo/sets';
import { listExercises } from '@/lib/repo/exercises';
import { listWorkouts } from '@/lib/repo/workouts';
import { listBodyWeights, createBodyWeight } from '@/lib/repo/bodyWeights';
import {
  estimateOneRm,
  isPRCandidate,
  setVolume,
  sumVolume,
  countWorkingSets,
} from '@/lib/calc';
import {
  BODY_PARTS,
  BODY_PART_LABEL_JA,
  type Exercise,
  type Workout,
  type WorkoutSet,
  type BodyPart,
  type BodyWeightLog,
} from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import { formatVolume, formatWeight, formatDate, isoDateOf } from '@/lib/format';

const BIG3_NAMES = ['ベンチプレス', 'スクワット', 'デッドリフト'];

export default function ProgressPage() {
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [bodyWeights, setBodyWeights] = useState<BodyWeightLog[]>([]);
  const [newBw, setNewBw] = useState('');

  const reloadBw = async () => setBodyWeights(await listBodyWeights());

  useEffect(() => {
    (async () => {
      const [s, e, w, bw] = await Promise.all([
        listAllSets(),
        listExercises(),
        listWorkouts(),
        listBodyWeights(),
      ]);
      setSets(s);
      setExercises(e);
      setWorkouts(w);
      setBodyWeights(bw);
    })();
  }, []);

  const exMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const workoutById = useMemo(() => new Map(workouts.map((w) => [w.id, w])), [workouts]);

  const weekStats = useMemo(() => {
    const now = new Date();
    const from = startOfWeek(now, { weekStartsOn: 1 });
    const to = endOfWeek(now, { weekStartsOn: 1 });
    const inWeek = sets.filter((s) => {
      const w = workoutById.get(s.workoutId);
      if (!w) return false;
      return isWithinInterval(parseISO(w.startedAt), { start: from, end: to });
    });
    return {
      workingSets: countWorkingSets(inWeek),
      volume: sumVolume(inWeek),
    };
  }, [sets, workoutById]);

  const weeklyByBodyPart = useMemo(() => {
    const counts = new Map<BodyPart, number>(BODY_PARTS.map((p) => [p, 0]));
    const now = new Date();
    const from = startOfWeek(now, { weekStartsOn: 1 });
    const to = endOfWeek(now, { weekStartsOn: 1 });
    for (const s of sets) {
      if (!isPRCandidate(s)) continue;
      const w = workoutById.get(s.workoutId);
      if (!w) continue;
      if (!isWithinInterval(parseISO(w.startedAt), { start: from, end: to })) continue;
      const e = exMap.get(s.exerciseId);
      if (!e) continue;
      counts.set(e.bodyPart, (counts.get(e.bodyPart) ?? 0) + 1);
    }
    return counts;
  }, [sets, workoutById, exMap]);

  const maxBodyPartCount = useMemo(() => {
    let m = 0;
    for (const v of weeklyByBodyPart.values()) if (v > m) m = v;
    return Math.max(m, 8);
  }, [weeklyByBodyPart]);

  const big3 = useMemo(() => {
    return BIG3_NAMES.map((name) => {
      const ex = exercises.find((e) => e.name === name);
      if (!ex) return { name, oneRm: 0 };
      const ofEx = sets.filter((s) => s.exerciseId === ex.id);
      let best = 0;
      for (const s of ofEx) {
        if (!isPRCandidate(s)) continue;
        const v = estimateOneRm(s.weight, s.reps);
        if (v > best) best = v;
      }
      return { name, oneRm: best };
    });
  }, [exercises, sets]);

  const volumeSeries = useMemo(() => {
    const byDate = new Map<string, number>();
    for (const s of sets) {
      if (!isPRCandidate(s)) continue;
      const w = workoutById.get(s.workoutId);
      if (!w) continue;
      const d = isoDateOf(w.startedAt);
      byDate.set(d, (byDate.get(d) ?? 0) + setVolume(s));
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-14)
      .map(([date, volume]) => ({ date, volume: Math.round(volume) }));
  }, [sets, workoutById]);

  const bodyWeightSeries = useMemo(() => {
    return bodyWeights
      .slice(-60)
      .map((b) => ({ date: isoDateOf(b.recordedAt), weight: b.weight }));
  }, [bodyWeights]);

  const addBodyWeight = async () => {
    const v = parseFloat(newBw);
    if (!Number.isFinite(v) || v <= 0) return;
    await createBodyWeight({ weight: v });
    setNewBw('');
    await reloadBw();
  };

  return (
    <div>
      <Header title="進捗" back />

      <div className="card !p-3 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-ink-muted">今週の本番セット</p>
          <p className="text-2xl font-bold mt-1">{weekStats.workingSets}</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">今週の総挙上量</p>
          <p className="text-2xl font-bold mt-1">{formatVolume(weekStats.volume)}</p>
        </div>
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">部位別 週間セット数</p>
        <ul className="space-y-2">
          {BODY_PARTS.map((p) => {
            const v = weeklyByBodyPart.get(p) ?? 0;
            const ratio = v / maxBodyPartCount;
            return (
              <li key={p} className="grid items-center gap-2" style={{ gridTemplateColumns: '3rem 1fr 2rem' }}>
                <span className="text-sm text-ink-muted">{BODY_PART_LABEL_JA[p]}</span>
                <div className="h-2 bg-bg-elev rounded-full overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${Math.round(ratio * 100)}%` }} />
                </div>
                <span className="font-mono text-sm text-right">{v}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">BIG3 推定1RM</p>
        <ul className="grid grid-cols-3 gap-2 text-center">
          {big3.map((b) => (
            <li key={b.name}>
              <p className="text-xs text-ink-muted truncate">{b.name}</p>
              <p className="text-lg font-bold mt-1">{formatWeight(Math.round(b.oneRm))}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">直近の総挙上量推移</p>
        {volumeSeries.length === 0 ? (
          <p className="text-ink-muted text-sm py-6 text-center">記録がまだありません</p>
        ) : (
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <LineChart data={volumeSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232A33" />
                <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#14181F', border: '1px solid #232A33', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Line type="monotone" dataKey="volume" stroke="#34D399" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">体重</p>
        {bodyWeightSeries.length === 0 ? (
          <p className="text-ink-muted text-sm py-4 text-center">体重記録がまだありません</p>
        ) : (
          <div style={{ width: '100%', height: 160 }}>
            <ResponsiveContainer>
              <LineChart data={bodyWeightSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232A33" />
                <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{ background: '#14181F', border: '1px solid #232A33', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Line type="monotone" dataKey="weight" stroke="#F59E0B" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex gap-2 mt-3">
          <input
            className="input-num flex-1"
            type="text"
            inputMode="decimal"
            placeholder="kg"
            value={newBw}
            onChange={(e) => setNewBw(e.target.value.replace(/[^0-9.]/g, ''))}
          />
          <button className="btn-primary" onClick={addBodyWeight}>
            <Plus size={16} /> 体重を記録
          </button>
        </div>
        {bodyWeights.length > 0 && (
          <p className="text-xs text-ink-muted mt-2">
            最終記録: {formatDate(bodyWeights[bodyWeights.length - 1].recordedAt, 'yyyy/MM/dd')} ·{' '}
            {formatWeight(bodyWeights[bodyWeights.length - 1].weight)}
          </p>
        )}
      </div>
    </div>
  );
}
