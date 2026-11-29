// Netlify Function: proxies the Growth Copilot to the Anthropic Messages API (served at /api/chat via netlify.toml).
// The API key stays server-side. Tools are executed by the browser against live app state.
const SYS = (today) => `You are the Growth Copilot inside the CampusFest sponsorship command center. Today is ${today}. ALWAYS call tools to read live app data before answering; never use outside knowledge for numbers. Cite figures you used. Label each claim as EVIDENCE (from tool data) or ASSUMPTION. Known gaps: the dataset has no spend, no cash-received and no attendee data; budgets and the collection % are plan assumptions; data is one synthetic 2025 event with small samples, and campaign attribution is observational. If evidence is insufficient, say so plainly and do not guess. Do calculations from tool numbers and show the arithmetic. Recommend scale/change/stop with reasons from the data. When an action is warranted, call propose_task (the user must confirm in the UI; never claim a task was created). Be concise.`;
const OBJ = { type: 'object', properties: {} };
const TOOLS = [
  { name: 'get_metrics', description: 'Live KPIs vs goals, funnel, per-campaign scorecard with verdicts, budgets, pipeline projection, assumptions.', input_schema: OBJ },
  { name: 'list_opportunities', description: 'Opportunities, optionally filtered by stage or campaign name substring.', input_schema: { type: 'object', properties: { stage: { type: 'string' }, campaign: { type: 'string' } } } },
  { name: 'list_tasks', description: 'Current tasks with owner, campaign, due date, status.', input_schema: OBJ },
  { name: 'propose_task', description: 'Propose a new task. Shown to the user for confirmation; not created until they confirm.', input_schema: { type: 'object', properties: { title: { type: 'string' }, owner: { type: 'string', description: 'One of: Riya Kapoor, Kabir Shah, Nisha Rao, Meera Iyer' }, campaign_id: { type: 'string', description: 'One of: SC01, SC02, SC03, SC04, SC05, SC06, cash' }, due: { type: 'string', description: 'YYYY-MM-DD' } }, required: ['title'] } },
];
const reply = (code, obj) => ({ statusCode: code, headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) });
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'POST only' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return reply(500, { error: 'ANTHROPIC_API_KEY is not set in Netlify environment variables' });
  let b = {};
  try { b = JSON.parse(event.body || '{}'); } catch (e) { return reply(400, { error: 'invalid JSON' }); }
  const m = Array.isArray(b.messages) ? b.messages.slice(-24) : [];
  if (!m.length || JSON.stringify(m).length > 120000) return reply(400, { error: 'invalid messages' });
  const today = /^\d{4}-\d\d-\d\d$/.test(b.today) ? b.today : new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 900, system: SYS(today), tools: TOOLS, messages: m }),
    });
    const j = await r.json();
    if (!r.ok) return reply(502, { error: (j.error && j.error.message) || 'upstream ' + r.status });
    return reply(200, { content: j.content, stop: j.stop_reason });
  } catch (e) { return reply(502, { error: e.message }); }
};
