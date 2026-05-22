# 実装計画 (implementation-plan.md)

最終更新: 2026-05-22

## 1. 技術スタック確定

| 領域 | 採用 | 理由 |
|------|------|------|
| フレームワーク | Next.js 15 (App Router) | 静的書き出し可・PWA化容易・無料Vercel/GitHub Pages両対応 |
| 言語 | TypeScript | 型安全、リファクタしやすい |
| UI | React 19 | Next.js 標準 |
| スタイリング | Tailwind CSS 4 | 高速、軽量、設定少 |
| 状態管理 | Zustand | 軽量、ボイラープレートが少ない |
| 永続化 | IndexedDB via `idb` | 大量データ・インデックス検索 |
| ID 生成 | `ulid` | ソート可能・短い |
| 日付 | `date-fns` | 軽量・関数型 |
| グラフ | `recharts` | React 親和、サイズ妥当 |
| アイコン | `lucide-react` | ISC、商用利用可 |
| テスト | Vitest + React Testing Library + Playwright | 軽量・公式推奨 |
| PWA | `next-pwa` か自前 manifest/SW | `next-pwa` は Next.js 15 と相性悪い場合があるので **自前** に倒す |
| ホスティング | GitHub Pages (静的書き出し) | 完全無料・無期限 |
| CI | GitHub Actions | プライベートでも無料枠あり |

`next-pwa` を避ける理由: Next.js 15 + App Router で workbox 連携が壊れがちなので、`next-pwa` を入れない。
代わりに `public/manifest.webmanifest` と `public/sw.js` を自前で書き、`next export` で生成された `out/` をそのまま GitHub Pages に乗せる。

## 2. プロジェクト構成

```
liftory/
├─ docs/
│   ├─ research.md
│   ├─ requirements.md
│   ├─ screens.md
│   ├─ schema.md
│   └─ implementation-plan.md
├─ public/
│   ├─ manifest.webmanifest
│   ├─ sw.js
│   ├─ icons/  (svg, png 192/512)
│   └─ favicon.svg
├─ src/
│   ├─ app/
│   │   ├─ layout.tsx
│   │   ├─ page.tsx                 (ホーム)
│   │   ├─ globals.css
│   │   ├─ workout/
│   │   │   ├─ today/page.tsx
│   │   │   ├─ from-routine/[id]/page.tsx
│   │   │   └─ [sessionId]/page.tsx
│   │   ├─ routines/
│   │   │   ├─ page.tsx
│   │   │   ├─ new/page.tsx
│   │   │   └─ [id]/page.tsx
│   │   ├─ exercises/
│   │   │   ├─ page.tsx
│   │   │   ├─ new/page.tsx
│   │   │   └─ [id]/page.tsx
│   │   ├─ calendar/page.tsx
│   │   ├─ progress/page.tsx
│   │   └─ settings/page.tsx
│   ├─ components/
│   │   ├─ AppShell.tsx
│   │   ├─ BottomNav.tsx
│   │   ├─ Header.tsx
│   │   ├─ Button.tsx
│   │   ├─ Card.tsx
│   │   ├─ NumberStepper.tsx
│   │   ├─ RestTimer.tsx
│   │   ├─ SetRow.tsx
│   │   ├─ ExercisePicker.tsx
│   │   ├─ EmptyState.tsx
│   │   └─ Toast.tsx
│   ├─ lib/
│   │   ├─ db.ts                   (idb 接続・ストア生成)
│   │   ├─ repo/
│   │   │   ├─ exercises.ts
│   │   │   ├─ workouts.ts
│   │   │   ├─ sets.ts
│   │   │   ├─ routines.ts
│   │   │   ├─ bodyWeights.ts
│   │   │   └─ settings.ts
│   │   ├─ seed.ts
│   │   ├─ calc.ts                 (1RM, volume, weekly sets)
│   │   ├─ format.ts               (kg, date, duration)
│   │   ├─ id.ts                   (ulid wrapper)
│   │   ├─ csv.ts
│   │   ├─ json.ts                 (バックアップ・インポート)
│   │   └─ pwa.ts                  (SW 登録)
│   ├─ stores/
│   │   ├─ timerStore.ts           (Zustand)
│   │   └─ uiStore.ts              (トースト等)
│   ├─ types/
│   │   └─ index.ts
│   └─ test/
│       ├─ calc.test.ts
│       ├─ csv.test.ts
│       ├─ json.test.ts
│       └─ id.test.ts
├─ next.config.ts
├─ tailwind.config.ts (不要、CSS変数で完結も可)
├─ postcss.config.mjs
├─ tsconfig.json
├─ vitest.config.ts
├─ .eslintrc / eslint.config.mjs
├─ .gitignore
├─ package.json
├─ README.md
└─ .env.example
```

## 3. 実装順序

各ステップで `npm run build` が壊れない状態を維持する。

1. **scaffold**: Next.js + TS + Tailwind を手動構築 (create-next-app は使えるなら使う)
2. **shell**: AppShell, BottomNav, Header, Tailwind 設定, globals.css
3. **db layer**: idb 接続、repo/* 雛形
4. **types**: types/index.ts
5. **calc / format / id**: 純粋関数 + 単体テスト
6. **seed**: 種目とサンプルルーティン
7. **home**: 最低限の動作
8. **exercises**: 一覧・詳細・追加
9. **workout**: セッション編集 (記録の核)
10. **routines**: 一覧・編集・「今日始める」
11. **calendar**: 月表示
12. **progress**: 週次・部位別・BIG3・体重
13. **settings**: 単位・休憩秒・データ入出力・リセット
14. **csv / json**: 入出力
15. **pwa**: manifest + sw + 登録
16. **icons**: SVG ベースで生成 (Inkscape / sharp 不要、SVG をそのまま使う)
17. **tests**: Vitest で純粋ロジックを担保
18. **build**: `next build` → `next export` で `out/` 生成
19. **deploy config**: GitHub Actions で Pages デプロイ
20. **README**: 公開URL、起動・デプロイ手順、無料運用上の注意

## 4. PWA 実装方針

- `manifest.webmanifest`:
  - name, short_name, theme_color (#0B0D10), background_color (#0B0D10), display: standalone, start_url: ".", scope: "."
  - icons: 192x192, 512x512 (SVG + PNG)
- `sw.js`:
  - install で必須アセットをプリキャッシュ
  - fetch で同一オリジン GET を `stale-while-revalidate`
  - HTML は network-first → fallback cache (オフライン時に空白を防ぐ)
- `lib/pwa.ts`:
  - 本番ビルド時のみ `navigator.serviceWorker.register('./sw.js')`
  - 開発時は登録しない

GitHub Pages にデプロイすると `basePath` が `/<repo>/` になるため、SW のスコープと start_url を相対パスにする。

## 5. GitHub Pages デプロイ方針

- `next.config.ts` で `output: 'export'`, `basePath: '/trainingapplication'` (本番のみ), `images.unoptimized: true`
- ビルド後 `out/.nojekyll` を生成 (Jekyll の `_next` 除外を回避)
- GitHub Actions ワークフローで `actions/deploy-pages` を使ってデプロイ
- 公開URL: `https://machonaengineer.github.io/trainingapplication/`

リポジトリ設定で Pages のソースを GitHub Actions にする必要があるが、これは人手作業なので README で案内する。

## 6. テスト方針

- **単体**: Vitest で `calc.ts`, `csv.ts`, `json.ts`, `id.ts`, `format.ts`
- **コンポーネント**: React Testing Library で SetRow, NumberStepper, RestTimer (最小限)
- **e2e**: 時間が許せば Playwright で「セッション作成→セット保存→再読込で残る」を一本

CI でビルドとユニットテストを回す。e2e は将来候補。

## 7. リスクと回避策

| リスク | 回避策 |
|--------|-------|
| iOS Safari の IndexedDB バグ | 単純なスキーマで使い、try/catch + 失敗時 localStorage フォールバック |
| GitHub Pages の basePath | 本番ビルド時のみ basePath を入れる関数を共通化 |
| SW の更新で古いキャッシュが残る | バージョン文字列をキャッシュ名に含める、`skipWaiting` |
| iOS の PWA ホーム追加でスプラッシュが出ない | apple-touch-icon と meta viewport を入れる |
| 日本語フォントの読み込みコスト | システムフォントスタックで完結 (Web フォント禁止) |
| 画面回転で入力欄が飛ぶ | viewport meta に interactive-widget=resizes-content を試す、無理ならスクロール保持 |

## 8. ライセンスと外部依存の確認

| ライブラリ | ライセンス | 商用可 |
|-----------|-----------|--------|
| Next.js | MIT | ○ |
| React | MIT | ○ |
| Tailwind CSS | MIT | ○ |
| idb | ISC | ○ |
| ulid | MIT | ○ |
| date-fns | MIT | ○ |
| recharts | MIT | ○ |
| lucide-react | ISC | ○ |
| Zustand | MIT | ○ |
| Vitest | MIT | ○ |

すべて MIT / ISC で商用可。素材 (アイコン・フォント) も無料商用可なものに限る。

## 9. 完了条件 (definition of done)

- `npm run build` が成功する
- スマホ幅で全画面が崩れない
- セッション作成→セット記録→保存→再読込で復元できる
- 前回値がプレースホルダ表示される
- レストタイマーが画面遷移を超えて継続する
- 部位別週間セット、BIG3 ダッシュボード、種目グラフが表示される
- CSV エクスポート、JSON バックアップ、JSON インポートが成功する
- iOS Safari / Android Chrome で「ホーム画面に追加」ができる
- README だけで第三者がローカル起動・デプロイできる
