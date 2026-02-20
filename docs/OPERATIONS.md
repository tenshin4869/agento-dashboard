# 運用メモ

## 起動

```bash
npm install
npm run start
```

## よく使う確認

- ダッシュボード: `http://localhost:3000`
- DB: `data/agent.db`

## 異常時

1. `/api/agents` で `state=error` を確認
2. `/api/agents/:key/runs` で `error_message` を確認
3. 必要なら `run-now` で再実行

## 今後の拡張候補

- Slack通知連携（異常検知時）
- JWTログイン
- Next.js化
- PostgreSQL + Redis/BullMQ移行
