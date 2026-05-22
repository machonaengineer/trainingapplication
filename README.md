# Liftory - 筋トレ記録 PWA

**公開URL: https://machonaengineer.github.io/trainingapplication/**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#ライセンス)
[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js%2015-black)](#技術スタック)
[![PWA](https://img.shields.io/badge/PWA-installable-blue)](#公開--デプロイ手順)

ジムで最速で記録でき、あとから成長が見える筋トレログ。
完全無料、広告なし、アカウント不要、オフラインでも動作する PWA です。

スマホで上記URLを開き、Safari の共有ボタンや Chrome のメニューから「ホーム画面に追加」してください。
一度開けば、以降は機内モードでも全機能が動きます。

- 完全無料 (有料 API、有料 DB、有料ホスティングを一切使いません)
- 広告ゼロ・トラッキングゼロ
- アカウント登録不要・全データ端末ローカル保存
- iOS / Android で「ホーム画面に追加」可能
- CSV エクスポート / JSON バックアップ / JSON インポート
- 日本語ファースト、ダークモード固定、ジム視認性最優先

開発の経緯・競合調査・設計は [`docs/`](./docs) に全て残っています。

---

## 主な機能

### 記録
- 種目別・セット別の記録 (重量、回数、RPE、RIR、メモ、セット種別)
- 前回値プレースホルダ (タップ→そのまま完了で速い)
- ウォームアップ / 本番 / ドロップ / フェイル のセット種別
- セットコピー、セット追加、セット削除
- レストタイマー (90秒既定、画面遷移しても継続)

### ルーティン
- ルーティンテンプレート (種目・セット数・目標Rep・目標重量)
- ホームから1タップで「今日のトレーニング」開始
- 初期サンプル: プッシュデー / プルデー / レッグデー

### 進捗
- 部位別 週間セット数
- BIG3 (ベンチ/スクワット/デッドリフト) 推定1RM
- 種目別の自己ベスト (最高重量・推定1RM・最高ボリューム)
- 種目別グラフ (推定1RM 推移)
- 直近の総挙上量グラフ
- 体重ログとグラフ

### データ
- CSV エクスポート (UTF-8 BOM付き、Excel互換)
- JSON バックアップ
- JSON インポート
- 全データ削除 / サンプルデータ投入
- 単位 (kg/lb)、デフォルト休憩秒の設定

---

## 公開 / デプロイ手順

このアプリは静的書き出し (`next build` で `out/` を生成) するので、
GitHub Pages や Cloudflare Pages 等の無料ホスティングにそのまま乗ります。

### 方法A: GitHub Pages (本リポジトリで採用 / 完全無料・期限なし)

このリポジトリは既に GitHub Pages で公開されています:
**https://machonaengineer.github.io/trainingapplication/**

公開の仕組みは2系統あり、片方が使えなくてももう片方で動きます。

**ルートA-1: gh-pages ブランチ (現在使用中)**

`gh-pages` ブランチに `DEPLOY_TARGET=github-pages npm run build` の成果物 (`out/`) を
そのまま push してあります。Pages の "Source" を **Deploy from a branch** にして
Branch = `gh-pages` / `/(root)` を選ぶだけで公開されます。

```bash
# 再デプロイ手順
DEPLOY_TARGET=github-pages npm run build
git checkout --orphan gh-pages-tmp
git rm -rf .
cp -r out/. .
touch .nojekyll
git add -A && git commit -m "publish"
git push -f origin gh-pages-tmp:gh-pages
git checkout claude/workout-tracking-pwa-fGSFc
```

**ルートA-2: GitHub Actions ワークフロー**

`.github/workflows/deploy.yml` も同梱しており、Source を
**GitHub Actions** に切り替えれば push のたびに自動で `npm ci && npm test && npm run build`
→ Pages 公開、まで走ります。

> ストア公開 (App Store, Google Play) は有料のため行っていません。
> 代わりに iOS Safari / Android Chrome で「ホーム画面に追加」してください。
> ネイティブアプリと見分けがつかない常駐型で起動できます。

### 方法B: Vercel Hobby (無料)

```bash
npm install -g vercel
vercel deploy --prod
```

Vercel に乗せる場合は `next.config.ts` の `basePath` を空に保ったまま
(`DEPLOY_TARGET` を未設定) ビルドしてください。

### 方法C: 任意の静的ホスティング

```bash
npm ci
npm run build  # out/ が生成される
# out/ をホスティング先 (Netlify, Cloudflare Pages, S3 など) にアップロード
```

---

## ローカルで動かす

### 必要環境
- Node.js 20 以上 (推奨: 22)
- npm

### セットアップ
```bash
git clone <this-repo>
cd trainingapplication
npm install
npm run dev
# http://localhost:3000 を開く
```

### 主要コマンド

| コマンド | 用途 |
|----------|------|
| `npm run dev` | 開発サーバ起動 |
| `npm run build` | 本番ビルド (out/ に静的ファイル生成) |
| `npm run lint` | ESLint 実行 |
| `npm run typecheck` | TypeScript 型チェック |
| `npm test` | Vitest 実行 |
| `DEPLOY_TARGET=github-pages npm run build` | GitHub Pages 用に `/trainingapplication` basePath 付きでビルド |

---

## スマホで「ホーム画面に追加」する

1. 公開URLを iPhone Safari / Android Chrome で開く
2. iOS Safari: 共有メニュー → 「ホーム画面に追加」
3. Android Chrome: 右上メニュー → 「ホーム画面に追加」
4. 一度起動すれば、以降はオフラインで全機能が利用できます

---

## 技術スタック

| 領域 | 採用 |
|------|------|
| フレームワーク | Next.js 15 (App Router, static export) |
| 言語 | TypeScript |
| UI | React 19 + Tailwind CSS |
| 状態管理 | Zustand |
| 永続化 | IndexedDB (idb) |
| グラフ | Recharts |
| アイコン | Lucide React |
| テスト | Vitest + Testing Library |
| デプロイ | GitHub Pages (Actions) |

すべて MIT / ISC ライセンスで商用利用可能なものだけを採用しています。

---

## プロジェクト構成

```
.
├── docs/                     # 調査・要件・設計ドキュメント
│   ├── research.md
│   ├── requirements.md
│   ├── screens.md
│   ├── schema.md
│   └── implementation-plan.md
├── public/
│   ├── manifest.webmanifest  # PWA マニフェスト
│   ├── sw.js                 # Service Worker
│   └── icons/                # アプリアイコン (SVG/PNG)
├── src/
│   ├── app/                  # Next.js App Router 配下
│   ├── components/           # UI コンポーネント
│   ├── lib/                  # DB / repo / 計算 / 入出力
│   ├── stores/               # Zustand ストア
│   └── types/                # 型定義
└── .github/workflows/        # CI/CD
```

---

## 無料運用上の注意

- データは端末ローカル (IndexedDB) のみに保存されます。**端末を変える際は JSON バックアップを必ず取ってください**。
- プライベートブラウジングでは IndexedDB が無効になる場合があります。通常モードで使ってください。
- 外部 API、外部 DB、ログイン基盤は一切利用しません。費用は 0 円です。

---

## ライセンス

MIT License (c) 2026 Liftory contributors

種目データはすべて一般的な筋トレ用語で構成されており、他社アプリのテキスト・画像・コード・ロゴは含まれていません。

---

## 既知の制限 (今リリース)

- マルチデバイス同期はありません (v2 で Supabase Free 候補)
- プッシュ通知はありません
- AI コーチ機能はありません
- 動画ライブラリはありません
- SNS 機能 (フォロー / いいね) はありません

これらは「無料・広告なし・アカウント不要」を守るため意図的に除外しています。
