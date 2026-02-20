# agent-app

毎朝9:00（Asia/Tokyo）に動く2つのエージェントを監視するダッシュボードです。

- 天気エージェント（Tokyoの当日天気）
- AI記事ダイジェスト（Zenn / note / Qiita のRSSを収集）

## セットアップ

```bash
npm install
npm run dev
```

開いたら: http://localhost:3000

## 主な機能

- エージェント状態表示（稼働/待機/異常/停止）
- 最終実行結果の表示
- 手動実行、停止/再開
- 毎朝9:00の自動実行

## API

- `GET /api/summary`
- `GET /api/agents`
- `GET /api/agents/:key/runs`
- `POST /api/agents/:key/run-now`
- `POST /api/agents/:key/pause`
- `POST /api/agents/:key/resume`

詳細は `docs/` を参照。
