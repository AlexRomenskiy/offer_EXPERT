// Vercel serverless function: U-Brand "5 free cases" application -> Telegram.
// Endpoint: POST /api/ubrand-apply
//
// Env vars (Vercel -> Project -> Settings -> Environment Variables):
//   UBRAND_BOT_TOKEN  - token of the dedicated applications bot (optional)
//   UBRAND_CHAT_IDS   - comma-separated chat ids for that bot (optional)
// Until the dedicated bot is set, applications go through the existing
// U-Brand lead bot: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_IDS.

const DEADLINE = new Date('2026-12-14T12:00:00-08:00').getTime();

const LABELS = [
  ['name', 'Name'],
  ['business', 'Business'],
  ['link', 'Instagram / site'],
  ['what', 'What & for whom'],
  ['social', 'Social media now'],
  ['goal', 'Goal (3 months)'],
  ['blockers', 'Holds back'],
  ['ready', '15 min/day x 15 days'],
  ['review', 'Video review + case'],
  ['why', 'Why her'],
  ['contact', 'Contact'],
];

const REQUIRED = ['name', 'business', 'what', 'social', 'goal', 'ready', 'review', 'why', 'contact'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (Date.now() >= DEADLINE) {
    return res.status(410).json({ ok: false, error: 'Applications are closed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot

  const data = {};
  for (const [key] of LABELS) {
    const v = body[key];
    data[key] = Array.isArray(v) ? v.map(String).join(', ') : String(v ?? '').slice(0, 2000);
  }
  const missing = REQUIRED.filter((k) => !data[k].trim());
  if (missing.length) {
    return res.status(400).json({ ok: false, error: 'Missing: ' + missing.join(', ') });
  }

  const token = process.env.UBRAND_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.UBRAND_CHAT_IDS || process.env.TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  // Always leave a copy in the function log, whatever happens with Telegram.
  console.log('UBRAND_APPLICATION', JSON.stringify({ at: new Date().toISOString(), ...data }));

  if (!token || chatIds.length === 0) {
    console.error('U-Brand apply: bot token or chat ids are not set');
    return res.status(500).json({ ok: false, error: 'Server not configured' });
  }

  const text =
    `🦁 <b>U-Brand: new case application</b>\n\n` +
    LABELS.map(([k, label]) => `<b>${label}:</b> ${esc(data[k]) || '-'}`).join('\n');

  try {
    const results = await Promise.all(
      chatIds.map((chat_id) =>
        fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true }),
        }).then((r) => r.ok)
      )
    );
    if (!results.some(Boolean)) throw new Error('all Telegram sends failed');
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('U-Brand apply: Telegram send failed', err);
    return res.status(502).json({ ok: false, error: 'Notification failed' });
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}

function esc(s) {
  return String(s).trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
