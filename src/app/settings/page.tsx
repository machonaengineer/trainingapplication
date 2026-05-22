'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Upload, Trash2, Database } from 'lucide-react';
import { Header } from '@/components/Header';
import { getSettings, updateSettings } from '@/lib/repo/settings';
import { listAllSets } from '@/lib/repo/sets';
import { listExercises } from '@/lib/repo/exercises';
import { listWorkouts } from '@/lib/repo/workouts';
import { downloadBlob, buildSetsCsv } from '@/lib/csv';
import { buildBackup, restoreBackup, validateBackup } from '@/lib/json';
import { clearAllStores } from '@/lib/db';
import { seedIfNeeded } from '@/lib/seed';
import { DEFAULT_SETTINGS, type AppSettings } from '@/types';
import { useUI } from '@/stores/uiStore';

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const fileRef = useRef<HTMLInputElement>(null);
  const showToast = useUI((s) => s.showToast);

  useEffect(() => {
    (async () => setSettings(await getSettings()))();
  }, []);

  const apply = async (patch: Partial<AppSettings>) => {
    const next = await updateSettings(patch);
    setSettings(next);
  };

  const onExportCsv = async () => {
    const [sets, exercises, workouts] = await Promise.all([
      listAllSets(),
      listExercises(),
      listWorkouts(),
    ]);
    const csv = buildSetsCsv({
      sets,
      exercises: new Map(exercises.map((e) => [e.id, e])),
      workouts: new Map(workouts.map((w) => [w.id, w])),
    });
    const today = new Date().toISOString().slice(0, 10);
    downloadBlob(`liftory-sets-${today}.csv`, 'text/csv;charset=utf-8', csv);
    showToast('CSVをダウンロードしました', 'success');
  };

  const onExportJson = async () => {
    const snap = await buildBackup();
    const today = new Date().toISOString().slice(0, 10);
    downloadBlob(`liftory-backup-${today}.json`, 'application/json', JSON.stringify(snap, null, 2));
    showToast('JSONバックアップを保存しました', 'success');
  };

  const onPickFile = () => fileRef.current?.click();

  const onImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      if (!validateBackup(raw)) {
        showToast('バックアップ形式が不正です', 'danger');
        return;
      }
      if (!confirm('現在のデータをすべて置き換えます。よろしいですか?')) return;
      await restoreBackup(raw);
      showToast('インポートしました。リロードします', 'success');
      setTimeout(() => location.reload(), 600);
    } catch (e) {
      showToast(`インポート失敗: ${e instanceof Error ? e.message : String(e)}`, 'danger');
    }
  };

  const onResetAll = async () => {
    if (!confirm('全データ (種目・ルーティン・記録) を削除します。本当に実行しますか?')) return;
    await clearAllStores();
    showToast('全データを削除しました', 'warn');
    setTimeout(() => location.reload(), 500);
  };

  const onReseed = async () => {
    if (!confirm('既定の種目とサンプルルーティンを再投入しますか? (現在のデータは保持されます)')) return;
    await updateSettings({ seededDefaults: false });
    await seedIfNeeded();
    showToast('サンプルデータを投入しました', 'success');
  };

  return (
    <div>
      <Header title="設定" back />

      <div className="card !p-3 space-y-3">
        <p className="section-title">アプリ</p>
        <div className="flex items-center justify-between">
          <label htmlFor="unit" className="text-sm">単位</label>
          <select
            id="unit"
            className="input !w-auto !py-2"
            value={settings.weightUnit}
            onChange={(e) => apply({ weightUnit: e.target.value as 'kg' | 'lb' })}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="rest" className="text-sm">デフォルト休憩</label>
          <select
            id="rest"
            className="input !w-auto !py-2"
            value={settings.defaultRestSeconds}
            onChange={(e) => apply({ defaultRestSeconds: parseInt(e.target.value, 10) })}
          >
            {[30, 45, 60, 90, 120, 150, 180, 240, 300].map((s) => (
              <option key={s} value={s}>
                {s} 秒
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between">
          <label htmlFor="haptic" className="text-sm">バイブレーション</label>
          <input
            id="haptic"
            type="checkbox"
            className="h-5 w-5 accent-emerald-500"
            checked={settings.hapticFeedback}
            onChange={(e) => apply({ hapticFeedback: e.target.checked })}
          />
        </div>
      </div>

      <div className="card !p-3 mt-3 space-y-2">
        <p className="section-title">データ</p>
        <button className="btn-secondary w-full" onClick={onExportCsv}>
          <Download size={16} /> CSV エクスポート
        </button>
        <button className="btn-secondary w-full" onClick={onExportJson}>
          <Download size={16} /> JSON バックアップ
        </button>
        <button className="btn-secondary w-full" onClick={onPickFile}>
          <Upload size={16} /> JSON インポート
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onImportJson(f);
            e.target.value = '';
          }}
        />
        <button className="btn-secondary w-full" onClick={onReseed}>
          <Database size={16} /> サンプルデータを入れる
        </button>
        <button className="btn-danger w-full" onClick={onResetAll}>
          <Trash2 size={16} /> 全データを削除
        </button>
      </div>

      <div className="card !p-3 mt-3">
        <p className="section-title mb-2">このアプリについて</p>
        <p className="text-sm">Liftory (リフトリー)</p>
        <p className="text-xs text-ink-muted mt-1">バージョン 0.1.0 · MIT License</p>
        <p className="text-xs text-ink-muted mt-2">
          すべてのデータはお使いの端末ローカルに保存されます。外部送信、広告、トラッキングはありません。
        </p>
      </div>
    </div>
  );
}
