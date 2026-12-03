// Vercel serverless function for the /leads landing pages (Never Miss a Lead + Growth System).
// Endpoint: POST /api/leads-request
//
// Kept separate from /api/lead (U-Brand) on purpose: these leads go to their own Telegram bot.
// Required env vars (Vercel → Project → Settings → Environment Variables):
//   LEADS_TELEGRAM_BOT_TOKEN  — token of the dedicated bot from @BotFather
//   LEADS_TELEGRAM_CHAT_IDS   — comma-separated chat ids to notify
//
// Body types:
//   { type: "call", name, phone, business?, best_time?, interest?, page, utm_* }
//   { type: "gift", email, phone, call_consent: "yes", consent: "yes", name?, business?, website?, calls_per_week?, job_value?, page, utm_* }

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  const get = (k) => String(body[k] ?? '').trim().slice(0, 300);

  // Honeypot: real users never see or fill this field.
  if (get('company')) return res.status(200).json({ ok: true });

  const type = get('type') === 'gift' ? 'gift' : 'call';

  if (type === 'call' && (!get('name') || !get('phone'))) {
    return res.status(400).json({ ok: false, error: 'Name and phone are required' });
  }
  if (type === 'gift') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))) {
      return res.status(400).json({ ok: false, error: 'A valid email is required' });
    }
    if (!get('phone')) {
      return res.status(400).json({ ok: false, error: 'The phone number to test is required' });
    }
    // CRTC: consent to the test calls (they may be automated / AI) is required.
    if (get('call_consent') !== 'yes') {
      return res.status(400).json({ ok: false, error: 'Consent to the test calls is required' });
    }
    // CASL: express consent is required before we email the report and follow-ups.
    if (get('consent') !== 'yes') {
      return res.status(400).json({ ok: false, error: 'Consent is required' });
    }
  }

  const token = process.env.LEADS_TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.LEADS_TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    console.error('Leads landing: missing LEADS_TELEGRAM_BOT_TOKEN or LEADS_TELEGRAM_CHAT_IDS env');
    return res.status(503).json({ ok: false, error: 'Server not configured' });
  }

  const line = (label, key) => (get(key) ? `<b>${label}:</b> ${esc(get(key))}\n` : '');
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
    .filter((k) => get(k))
    .map((k) => `${k.replace('utm_', '')}=${esc(get(k))}`)
    .join(', ');

  const title =
    type === 'gift' ? '🦁 <b>Free Missed-Call Check requested</b>' : '🦁 <b>Call request</b>';

  const text =
    `${title}\n\n` +
    line('Name', 'name') +
    line('Business', 'business') +
    line('Phone', 'phone') +
    line('Email', 'email') +
    line('Website', 'website') +
    line('Calls/week', 'calls_per_week') +
    line('Avg job', 'job_value') +
    line('Best time', 'best_time') +
    line('Interest', 'interest') +
    (type === 'gift' ? '<b>Test-call consent (incl. AI):</b> yes\n<b>Email consent:</b> yes\n' : '') +
    line('Page', 'page') +
    (utm ? `<b>UTM:</b> ${utm}\n` : '');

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
    console.error('Leads landing: Telegram send failed', err);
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
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
