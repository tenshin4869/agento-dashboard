# アーキテクチャ

## 構成

- `src/server.js`: API + スケジューラ + 実行制御
- `src/agents/*`: 各エージェントの実処理
- `src/db.js`: SQLite初期化・クエリユーティリティ
- `public/*`: ダッシュボードUI（レスポンシブ対応）
- `data/agent.db`: 実行履歴・状態データ

## 状態遷移

- `running`: 実行中
- `success` → ダッシュボード上は `idle`
- `failed` → ダッシュボード上は `error`
- `enabled=0` → `paused`

## スケジューラ

- `node-cron` で `0 9 * * *` を設定
- timezone は `Asia/Tokyo`
- 実行前に `enabled` を再確認
