// Vercel serverless function: a request from craftlions.ca/ai goes to Alex's Telegram.
// Endpoint: POST /api/ai-lead
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN     bot token (the same bot as /api/lead)
//   AI_TELEGRAM_CHAT_IDS   comma-separated chat ids for /ai requests (Alex).
//                          If empty, TELEGRAM_CHAT_IDS is used.

const LANGS = { uk: 'Українська', ru: 'Русский', en: 'English' };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const name = str(body.name, 80);
  const contact = str(body.contact, 80);
  const business = str(body.business, 120);
  const task = str(body.task, 800);
  const lang = str(body.lang, 5);
  const page = str(body.page, 80);
  const utm = body.utm && typeof body.utm === 'object' ? body.utm : {};

  // Bot trap: real people never see or fill this field. Accept quietly, notify no one.
  if (str(body.company, 200)) return res.status(200).json({ ok: true });

  if (!name || !contact) {
    return res.status(400).json({ ok: false, error: 'Name and contact are required' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.AI_TELEGRAM_CHAT_IDS || process.env.TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    console.error('AI lead: missing TELEGRAM_BOT_TOKEN or chat ids');
    return res.status(500).json({ ok: false, error: 'Server not configured' });
  }

  // Time in BC. BC stays on UTC-7 all year now; older tz data on the server would
  // still say UTC-8 in winter, so the offset is fixed here by hand.
  const when = new Date(Date.now() - 7 * 3600 * 1000).toLocaleString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const src = [str(utm.utm_source, 60), str(utm.utm_campaign, 60), str(utm.utm_content, 60)]
    .filter(Boolean)
    .join(' · ');

  const lines = [
    '🧠 <b>Заявка AI</b> · craftlions.ca' + esc(page || '/strategy'),
    '',
    '👤 ' + esc(name),
    '',
    '📞 ' + esc(contact) + tgLink(contact),
  ];
  if (business) lines.push('', '🏢 ' + esc(business));
  if (task) lines.push('', '⏱ ' + esc(task));
  lines.push('', '🗣 ' + esc(LANGS[lang] || lang || '?'));
  lines.push('', '🕐 ' + esc(when));
  if (src) lines.push('', '📄 ' + esc(src));

  try {
    const results = await Promise.all(
      chatIds.map((chat_id) =>
        fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id,
            text: lines.join('\n'),
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        }).then((r) => r.ok)
      )
    );
    if (!results.some(Boolean)) throw new Error('all Telegram sends failed');
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('AI lead: Telegram send failed', err);
    return res.status(502).json({ ok: false, error: 'Notification failed' });
  }
}

// "@nick" or "t.me/nick" becomes a tap-to-open link next to the contact
function tgLink(contact) {
  const m = String(contact).match(/^(?:@|(?:https?:\/\/)?t\.me\/)([A-Za-z0-9_]{4,32})$/);
  return m ? ` (<a href="https://t.me/${m[1]}">open</a>)` : '';
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
