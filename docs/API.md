# API仕様

## GET /api/summary
ダッシュボード用サマリー。

```json
{
  "activeAgents": 2,
  "success24h": 1,
  "openAlerts": 0
}
```

## GET /api/agents
エージェント一覧 + 最新実行 + アラート。

## GET /api/agents/:key/runs
対象エージェントの最新20件の実行履歴。

## POST /api/agents/:key/run-now
対象エージェントを即時実行。

## POST /api/agents/:key/pause
エージェント停止。

## POST /api/agents/:key/resume
エージェント再開。
