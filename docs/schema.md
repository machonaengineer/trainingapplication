# データ設計 (schema.md)

最終更新: 2026-05-22

## 1. 保存方式

- **メイン**: IndexedDB (ライブラリ: `idb`)
- **設定 (軽量)**: localStorage (テーマ・単位など)
- **バックアップ**: JSON ファイル (ユーザー手動)
- **エクスポート**: CSV (ユーザー手動)

IndexedDB を選んだ理由:
- localStorage は 5MB 程度の制限があり、ログが増えると不足する
- IndexedDB はインデックス・トランザクションが効き、種目別検索が高速
- Safari iOS / Android Chrome / Desktop すべてで安定動作

データベース名: `liftory-db`
バージョン: 1

## 2. オブジェクトストア一覧

| ストア名 | キー | インデックス | 概要 |
|----------|------|--------------|------|
| `exercises` | `id` (string, ULID) | `by-bodyPart`, `by-name` | 種目マスタ |
| `workouts` | `id` (string, ULID) | `by-startedAt`, `by-date` | トレーニングセッション |
| `sets` | `id` (string, ULID) | `by-workoutId`, `by-exerciseId`, `by-performedAt` | 個別セット |
| `routines` | `id` (string, ULID) | `by-name` | ルーティンテンプレート |
| `bodyWeights` | `id` (string, ULID) | `by-recordedAt` | 体重ログ |
| `personalRecords` | `id` (string, ULID) | `by-exerciseId` | 自己ベスト (派生キャッシュ) |
| `appSettings` | `key` (string) | - | 設定 (単位、デフォルト休憩秒、テーマなど) |

すべての `id` には [ULID](https://github.com/ulid/spec) 風のソート可能 ID を生成する (依存追加せず自前実装可能だが、`ulid` パッケージが軽いので使う)。

## 3. 型定義 (TypeScript)

```ts
// 部位
export type BodyPart =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'core'
  | 'fullBody'
  | 'cardio';

// 器具
export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'other';

// セット種別
export type SetKind = 'warmup' | 'working' | 'drop' | 'failure';

// 単位
export type WeightUnit = 'kg' | 'lb';

export interface Exercise {
  id: string;
  name: string;
  bodyPart: BodyPart;
  equipment: Equipment;
  isCustom: boolean;        // ユーザー作成なら true
  createdAt: string;        // ISO
  updatedAt: string;
  notes?: string;
}

export interface Workout {
  id: string;
  startedAt: string;        // ISO (セッション開始)
  endedAt?: string;         // ISO (セッション保存時)
  date: string;             // YYYY-MM-DD (検索用、startedAt から派生)
  routineId?: string;       // 元ルーティン
  title?: string;           // 任意 (例: プッシュデー)
  notes?: string;
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  setIndex: number;         // 同一種目内の順番 (0 始まり)
  kind: SetKind;
  weight: number;           // 単位は AppSettings.weightUnit に従う
  reps: number;
  rpe?: number;             // 5.0–10.0
  rir?: number;             // 0–5
  restSeconds?: number;     // 完了時のレストタイマー実測値
  notes?: string;
  performedAt: string;      // ISO (完了タップ時)
  completed: boolean;
}

export interface Routine {
  id: string;
  name: string;
  notes?: string;
  exercises: RoutineExercise[];
  createdAt: string;
  updatedAt: string;
}

export interface RoutineExercise {
  exerciseId: string;
  targetSets: number;       // 推奨セット数
  targetReps?: number;      // 目安回数
  targetWeight?: number;    // 目安重量 (任意)
  notes?: string;
}

export interface BodyWeightLog {
  id: string;
  recordedAt: string;       // ISO
  weight: number;           // kg ベースで保存
  notes?: string;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  bestWeight: number;
  bestEstimatedOneRm: number;
  bestVolumePerSession: number;
  bestWeightAt?: string;
  bestEstimatedOneRmAt?: string;
  bestVolumePerSessionAt?: string;
  updatedAt: string;
}

export interface AppSettings {
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  oneRmFormula: 'epley';
  hapticFeedback: boolean;
  seededDefaults: boolean;  // 既定種目を投入済みかのフラグ
  schemaVersion: number;
}
```

`AppSettings` は単一レコードで `key = 'main'` 固定で保存する。

## 4. インデックス使用方針

- `sets.by-workoutId`: セッション画面で全セット取得
- `sets.by-exerciseId`: 種目別履歴・PR算出
- `sets.by-performedAt`: カレンダー / 週次集計
- `workouts.by-date`: カレンダー描画
- `workouts.by-startedAt`: 履歴一覧並び替え
- `exercises.by-bodyPart`: 部位タブで絞り込み
- `bodyWeights.by-recordedAt`: グラフ描画

## 5. 計算ロジック

```ts
// 推定1RM (Epley)
export const estimateOneRm = (weight: number, reps: number): number => {
  if (reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
};

// セットボリューム
export const setVolume = (set: WorkoutSet): number =>
  set.completed ? set.weight * set.reps : 0;

// 本番のみ集計対象
export const isCountedForVolume = (set: WorkoutSet): boolean =>
  set.completed && set.kind !== 'warmup';
```

## 6. シードデータ

初回起動時のみ、以下を投入し `AppSettings.seededDefaults = true` を保存する。

### 6.1 種目 (約 40 種、抜粋)

| 部位 | 種目 (バーベル/ダンベル/マシン/自重) |
|------|-----------|
| 胸 | ベンチプレス, インクラインベンチプレス, ダンベルプレス, ダンベルフライ, チェストプレス (マシン), プッシュアップ |
| 背中 | デッドリフト, ベントオーバーロウ, ラットプルダウン, ワンハンドロウ, シーテッドロウ, 懸垂 |
| 肩 | ショルダープレス (バーベル), ショルダープレス (ダンベル), サイドレイズ, リアレイズ, フェイスプル |
| 腕 | バーベルカール, ダンベルカール, ハンマーカール, トライセプスエクステンション, ケーブルプッシュダウン, ディップス |
| 脚 | スクワット, フロントスクワット, レッグプレス, ルーマニアンデッドリフト, レッグエクステンション, レッグカール, カーフレイズ |
| 体幹 | プランク, アブローラー, ハンギングレッグレイズ |
| 全身 | パワークリーン, クリーン&プレス |
| 有酸素 | ランニング, バイク, ローイング |

### 6.2 サンプルルーティン (3 つ)

- プッシュデー: ベンチプレス / インクラインベンチプレス / ショルダープレス (ダンベル) / トライセプスエクステンション
- プルデー: 懸垂 / ラットプルダウン / ベントオーバーロウ / ダンベルカール
- レッグデー: スクワット / ルーマニアンデッドリフト / レッグプレス / カーフレイズ

### 6.3 サンプル過去セッション (任意, デモ用)

- 1〜2 週間ぶんの軽いダミー履歴 (空っぽから始めない)
- ユーザーは設定からワンクリックで削除可能

## 7. インポート / エクスポート

### 7.1 JSON 形式

```jsonc
{
  "app": "Liftory",
  "schemaVersion": 1,
  "exportedAt": "2026-05-22T12:00:00.000Z",
  "data": {
    "exercises": [ /* Exercise[] */ ],
    "workouts": [ /* Workout[] */ ],
    "sets": [ /* WorkoutSet[] */ ],
    "routines": [ /* Routine[] */ ],
    "bodyWeights": [ /* BodyWeightLog[] */ ],
    "personalRecords": [ /* PersonalRecord[] */ ],
    "appSettings": { /* AppSettings */ }
  }
}
```

インポートはバリデーション後、確認モーダル → 全置換 (既存データはクリア)。

### 7.2 CSV 形式 (sets を1行=1セットで出力)

ヘッダー:

```
date,workout_title,exercise_name,body_part,equipment,set_index,kind,weight,reps,rpe,rir,rest_seconds,notes
```

文字コードは UTF-8 (BOM 付き) で Excel 互換にする。

## 8. マイグレーション方針

- 初期版は `schemaVersion = 1` 固定
- 将来追加カラムは optional として導入し、不足時はデフォルト値で埋める
- IndexedDB の `upgrade` コールバックで非破壊変更
- 破壊的変更が必要になった場合は v2 で別 DB を切る or マイグレーションスクリプトを通す

## 9. プライバシー

- すべて端末ローカルに保存
- 外部送信なし
- アナリティクスなし
- インポート/エクスポートだけがデータ移動経路
