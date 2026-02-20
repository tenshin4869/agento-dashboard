import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { initDb, run, get, all } from './db.js';
import { runWeatherAgent } from './agents/weatherAgent.js';
import { runAiDigestAgent } from './agents/aiDigestAgent.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const runners = {
  'weather-morning': runWeatherAgent,
  'ai-digest-morning': runAiDigestAgent
};

async function executeAgent(agentKey) {
  const startedAt = new Date().toISOString();
  const started = await run(
    `INSERT INTO agent_runs (agent_key, started_at, status) VALUES (?, ?, 'running')`,
    [agentKey, startedAt]
  );

  try {
    const result = await runners[agentKey]();
    await run(
      `UPDATE agent_runs SET ended_at=?, status='success', summary=? WHERE id=?`,
      [new Date().toISOString(), result.summary || '', started.lastID]
    );
    await run(`UPDATE alerts SET resolved_at=datetime('now') WHERE agent_key=? AND resolved_at IS NULL`, [agentKey]);
    return { ok: true, ...result };
  } catch (error) {
    await run(
      `UPDATE agent_runs SET ended_at=?, status='failed', error_message=? WHERE id=?`,
      [new Date().toISOString(), error.message, started.lastID]
    );
    await run(
      `INSERT INTO alerts (agent_key, level, message) VALUES (?, 'critical', ?)`,
      [agentKey, error.message]
    );
    return { ok: false, error: error.message };
  }
}

function nextRun(cronExpr) {
  // シンプル表示用（厳密計算ではなくUI補助）
  return `cron: ${cronExpr} (Asia/Tokyo)`;
}

app.get('/api/summary', async (_req, res) => {
  const [total, success24h, failedOpen] = await Promise.all([
    get(`SELECT COUNT(*) as c FROM agents WHERE enabled=1`),
    get(`SELECT COUNT(*) as c FROM agent_runs WHERE status='success' AND started_at >= datetime('now', '-1 day')`),
    get(`SELECT COUNT(*) as c FROM alerts WHERE resolved_at IS NULL`)
  ]);

  res.json({
    activeAgents: total?.c || 0,
    success24h: success24h?.c || 0,
    openAlerts: failedOpen?.c || 0
  });
});

app.get('/api/agents', async (_req, res) => {
  const agents = await all(`SELECT * FROM agents ORDER BY id ASC`);
  const result = [];

  for (const agent of agents) {
    const latest = await get(
      `SELECT * FROM agent_runs WHERE agent_key=? ORDER BY id DESC LIMIT 1`,
      [agent.key]
    );
    const openAlert = await get(
      `SELECT * FROM alerts WHERE agent_key=? AND resolved_at IS NULL ORDER BY id DESC LIMIT 1`,
      [agent.key]
    );

    let state = 'idle';
    if (!agent.enabled) state = 'paused';
    else if (latest?.status === 'running') state = 'running';
    else if (latest?.status === 'failed' || openAlert) state = 'error';

    result.push({
      key: agent.key,
      name: agent.name,
      enabled: !!agent.enabled,
      schedule: agent.schedule_cron,
      timezone: agent.timezone,
      state,
      lastRun: latest || null,
      nextRun: nextRun(agent.schedule_cron),
      openAlert: openAlert || null
    });
  }

  res.json(result);
});

app.get('/api/agents/:key/runs', async (req, res) => {
  const rows = await all(
    `SELECT * FROM agent_runs WHERE agent_key=? ORDER BY id DESC LIMIT 20`,
    [req.params.key]
  );
  res.json(rows);
});

app.post('/api/agents/:key/run-now', async (req, res) => {
  const key = req.params.key;
  if (!runners[key]) return res.status(404).json({ error: 'Agent not found' });
  const out = await executeAgent(key);
  res.json(out);
});

app.post('/api/agents/:key/pause', async (req, res) => {
  await run(`UPDATE agents SET enabled=0 WHERE key=?`, [req.params.key]);
  res.json({ ok: true });
});

app.post('/api/agents/:key/resume', async (req, res) => {
  await run(`UPDATE agents SET enabled=1 WHERE key=?`, [req.params.key]);
  res.json({ ok: true });
});

async function startSchedulers() {
  const agents = await all(`SELECT * FROM agents`);
  for (const agent of agents) {
    if (!runners[agent.key]) continue;
    cron.schedule(
      agent.schedule_cron,
      async () => {
        const enabled = await get(`SELECT enabled FROM agents WHERE key=?`, [agent.key]);
        if (!enabled?.enabled) return;
        await executeAgent(agent.key);
      },
      { timezone: agent.timezone }
    );
  }
}

(async () => {
  await initDb();
  await startSchedulers();
  app.listen(port, () => {
    console.log(`agent-app running on http://localhost:${port}`);
  });
})();
