async function api(path, options = {}) {
  const res = await fetch(path, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function stateLabel(state) {
  const map = { running: '稼働中', idle: '待機', error: '異常', paused: '停止' };
  return map[state] || state;
}

function card(title, value) {
  return `<div class="card"><div class="small">${title}</div><div style="font-size:28px;font-weight:700">${value}</div></div>`;
}

async function runNow(key) {
  await api(`/api/agents/${key}/run-now`, { method: 'POST' });
  await load();
}

async function pauseResume(key, enabled) {
  await api(`/api/agents/${key}/${enabled ? 'pause' : 'resume'}`, { method: 'POST' });
  await load();
}

async function load() {
  const [summary, agents] = await Promise.all([api('/api/summary'), api('/api/agents')]);

  document.getElementById('summary').innerHTML = [
    card('有効エージェント', summary.activeAgents),
    card('24h成功実行', summary.success24h),
    card('未解決アラート', summary.openAlerts)
  ].join('');

  document.getElementById('agents').innerHTML = agents
    .map((a) => `
      <div class="agent">
        <div class="row" style="justify-content:space-between">
          <strong>${a.name}</strong>
          <span class="badge ${a.state}">${stateLabel(a.state)}</span>
        </div>
        <div class="small">key: ${a.key}</div>
        <div class="small">次回: ${a.nextRun}</div>
        <div class="small">最終: ${a.lastRun?.started_at || '-'} / ${a.lastRun?.status || '-'}</div>
        <div style="margin-top:8px" class="row">
          <button class="primary" onclick="runNow('${a.key}')">今すぐ実行</button>
          <button class="${a.enabled ? 'warn' : 'ok'}" onclick="pauseResume('${a.key}', ${a.enabled})">
            ${a.enabled ? '停止' : '再開'}
          </button>
        </div>
        ${a.lastRun?.summary ? `<div class="small" style="margin-top:8px">${a.lastRun.summary}</div>` : ''}
        ${a.openAlert ? `<div class="small" style="margin-top:4px;color:#fca5a5">Alert: ${a.openAlert.message}</div>` : ''}
      </div>
    `)
    .join('');
}

load();
setInterval(load, 15000);
