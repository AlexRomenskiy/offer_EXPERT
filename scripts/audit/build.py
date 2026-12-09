#!/usr/bin/env python3
"""Build one Craft Lions express-audit page from its data.json.

Usage:
  python3 scripts/audit/build.py /mnt/project-files/audits/12-eurofood/data.json          # public page
  python3 scripts/audit/build.py /mnt/project-files/audits/12-eurofood/data.json --review # draft for Alex

The public page goes to public/audit/<slug>/index.html, screenshots from <data dir>/shots/
are copied to public/audit/<slug>/img/. The review draft (public/audit/<slug>/review.html,
git-ignored) shows which items Claude added (by: "claude") and the call hooks.
Items are strings or {"t": "...", "by": "claude"}.
"""
import html, json, os, shutil, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, 'public', 'audit')

CONTACT = {
    'calendly': 'https://calendly.com/alex-romenskii/craft-lions',
    'whatsapp': 'https://wa.me/17782514673',
    'whatsapp_label': '+1 778 251 4673',
    'telegram': 'https://t.me/alexander_romenskyi',
    'telegram_label': '@alexander_romenskyi',
    'site': 'https://craftlions.ca',
}

T = {
 'ru': {
  'kind': 'Экспресс-аудит', 'h1_acc': 'глазами клиента онлайн',
  'lead': 'Я посмотрел на ваш бизнес так, как его видит новый клиент: сайт, Google, соцсети. Только открытые данные, без доступа к вашим системам.',
  'name': 'Александр Роменский', 'role': 'Craft Lions · маркетинг и AI для бизнеса',
  'btn_talk': 'Обсудить за 20 минут', 'btn_wa': 'Написать в WhatsApp', 'pdf': 'Скачать PDF-версию',
  'panel': 'Ключевые цифры', 'live': 'открытые данные',
  's1_eb': 'Главное за 30 секунд', 's1_h': 'Три вещи, которые <span class="acc">стоит знать</span>',
  'strong': 'Что уже сильно', 'lost': 'Где теряете клиентов', 'first': 'Что сделать первым',
  's2_eb': 'Разбор по каналам', 's2_h': 'Что видит <span class="acc">ваш клиент</span>',
  'works': 'Работает', 'hurts': 'Мешает', 'do': 'Что сделать', 'check': 'Проверка',
  's3_eb': 'План на 2 недели', 's3_h': 'Быстрые шаги, <span class="acc">которые дают эффект</span>',
  'self': 'Можно своими силами', 'help': 'Лучше с помощью',
  's4_eb': 'Что дальше', 's4_h': 'Это взгляд снаружи за 15 минут. <span class="acc">Полный аудит</span> идёт глубже',
  'n1': ('Аудит', 'весь путь клиента онлайн: сайт, реклама, соцсети, отзывы'),
  'n2': ('Конкуренты', '3-5 компаний: процессы, сильные и слабые стороны, идеи для вас'),
  'n3': ('Стратегия', '2-3 пути: от простого до расширенного, выбираете вы'),
  'deadline': 'До 3 рабочих дней',
  'callback': 'Я перезвоню вам {when}, чтобы ответить на вопросы.', 'callback_default': 'в ближайшие 1-2 дня',
  'sources': 'Источники', 'note': 'Аудит по открытым данным на {date}. Без доступа к вашим системам.',
  'months': ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  'for': 'для', 'shot_note': 'Скриншот: {what}', 'online': 'Онлайн-версия',
 },
 'uk': {
  'kind': 'Експрес-аудит', 'h1_acc': 'очима клієнта онлайн',
  'lead': 'Я подивився на ваш бізнес так, як його бачить новий клієнт: сайт, Google, соцмережі. Лише відкриті дані, без доступу до ваших систем.',
  'name': 'Олександр Роменський', 'role': 'Craft Lions · маркетинг і AI для бізнесу',
  'btn_talk': 'Обговорити за 20 хвилин', 'btn_wa': 'Написати у WhatsApp', 'pdf': 'Завантажити PDF-версію',
  'panel': 'Ключові цифри', 'live': 'відкриті дані',
  's1_eb': 'Головне за 30 секунд', 's1_h': 'Три речі, які <span class="acc">варто знати</span>',
  'strong': 'Що вже сильне', 'lost': 'Де втрачаєте клієнтів', 'first': 'Що зробити першим',
  's2_eb': 'Розбір по каналах', 's2_h': 'Що бачить <span class="acc">ваш клієнт</span>',
  'works': 'Працює', 'hurts': 'Заважає', 'do': 'Що зробити', 'check': 'Перевірка',
  's3_eb': 'План на 2 тижні', 's3_h': 'Швидкі кроки, <span class="acc">які дають ефект</span>',
  'self': 'Можна своїми силами', 'help': 'Краще з допомогою',
  's4_eb': 'Що далі', 's4_h': 'Це погляд ззовні за 15 хвилин. <span class="acc">Повний аудит</span> йде глибше',
  'n1': ('Аудит', 'увесь шлях клієнта онлайн: сайт, реклама, соцмережі, відгуки'),
  'n2': ('Конкуренти', '3-5 компаній: процеси, сильні й слабкі сторони, ідеї для вас'),
  'n3': ('Стратегія', '2-3 шляхи: від простого до розширеного, обираєте ви'),
  'deadline': 'До 3 робочих днів',
  'callback': 'Я зателефоную вам {when}, щоб відповісти на запитання.', 'callback_default': 'найближчими 1-2 днями',
  'sources': 'Джерела', 'note': 'Аудит за відкритими даними станом на {date}. Без доступу до ваших систем.',
  'months': ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],
  'for': 'для', 'shot_note': 'Скриншот: {what}', 'online': 'Онлайн-версія',
 },
}

I = {
 'check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
 'cross': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
 'ok': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>',
 'alert': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'cal': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
 'wa': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
 'dl': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
 'star': '<svg viewBox="0 0 24 24"><path fill="{c}" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
 'site': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
 'google': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 'social': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 'ads': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>',
 'other': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>',
}

e = html.escape
STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z'


def item(x, review):
    """Return (html_text, css_class) for a string or {"t","by"} item."""
    if isinstance(x, dict):
        t, by = x.get('t', ''), x.get('by')
    else:
        t, by = x, None
    cls = ' class="by-claude"' if by == 'claude' else ''
    return e(t), cls


def li_list(items, review):
    out = []
    for x in items:
        t, cls = item(x, review)
        out.append(f'<li{cls}>{t}</li>')
    return ''.join(out)


def fmt_date(iso, L):
    d = date.fromisoformat(iso)
    return f"{d.day} {T[L]['months'][d.month-1]} {d.year}"


def metric_html(m):
    kind = m.get('kind', 'num')
    label, src = e(m.get('label', '')), e(m.get('src', ''))
    if kind == 'ring':
        v = float(m['value'])
        col = '#34d399' if v >= 90 else ('#fbbf24' if v >= 50 else '#fb923c')
        val = f'''<div class="val"><svg class="ring" data-v="{v:g}" viewBox="0 0 68 68"><circle class="bg" cx="34" cy="34" r="30"/><circle class="fg" cx="34" cy="34" r="30" stroke="{col}"/></svg><div><b data-count="{v:g}">{v:g}</b><small>/ 100</small></div></div>'''
    elif kind == 'stars':
        v = float(m['value'])
        stars = ''
        for i in range(5):
            part = max(0.0, min(1.0, v - i))
            pct = round(part * 100)
            stars += (f'<span class="st"><svg viewBox="0 0 24 24"><path fill="rgba(255,255,255,.18)" d="{STAR}"/></svg>'
                      f'<span style="width:{pct}%"><svg viewBox="0 0 24 24"><path fill="#fbbf24" d="{STAR}"/></svg></span></span>')
        val = f'<div class="val"><div><b data-count="{v:.1f}">{v:.1f}</b><small>/ 5</small></div></div>'
        label = f'{label}<div class="stars">{stars}</div>'
    else:
        cls = {'bad': 'c-bad', 'ok': 'c-ok', 'mid': 'c-mid'}.get(m.get('tone'), '')
        val = f'<div class="val"><div><b class="big-frac {cls}">{e(str(m["value"]))}</b></div></div>'
    return f'<div class="metric">{val}<div class="txt"><b>{label}</b><span>{src}</span></div></div>'


def channel_html(c, L, review, img_prefix):
    t = T[L]
    icon = I.get(c.get('icon', 'other'), I['other'])
    url = c.get('url')
    link = f'<a href="{e(url if url.startswith("http") else "https://" + url)}" target="_blank" rel="noopener">{e(url.replace("https://", "").replace("http://", "").rstrip("/"))}</a>' if url else ''
    # left visual: screenshot(s) or facts checklist
    vis = ''
    shot = c.get('shot')
    if shot:
        src = img_prefix + shot['file']
        if shot.get('kind') == 'phone':
            vis += f'<div class="frame-phone"><img src="{e(src)}" alt="" loading="lazy"></div>'
        else:
            bar = e(shot.get('bar', url or ''))
            vis += f'<div class="frame"><div class="frame-bar"><i></i><i></i><i></i><span>{bar}</span></div><img src="{e(src)}" alt="" loading="lazy"></div>'
        if shot.get('note'):
            vis += f'<p class="shot-note">{e(shot["note"])}</p>'
    if c.get('facts'):
        lis = ''
        for f in c['facts']:
            ok = f.get('ok')
            t_, cls = item(f, review)
            cls = cls.replace('class="', f'class="{"y" if ok else "n"} ') if cls else f' class="{"y" if ok else "n"}"'
            lis += f'<li{cls}>{I["ok"] if ok else I["cross"]}<span>{t_}</span></li>'
        sp = ' style="margin-top:1rem"' if shot else ''
        vis += f'<div class="facts"{sp}><div class="facts-h"><span>{t["check"]}</span><span>{e(c.get("facts_date", ""))}</span></div><ul>{lis}</ul></div>'
    groups = ''
    for key, cls, lab in (('works', 'g-ok', t['works']), ('hurts', 'g-bad', t['hurts']), ('do', 'g-go', t['do'])):
        if c.get(key):
            groups += f'<div class="grp {cls}"><h4>{lab}</h4><ul>{li_list(c[key], review)}</ul></div>'
    head = f'<div class="ch-name"><span class="ic">{icon}</span><div><h3>{e(c["title"])}</h3>{link}</div></div>'
    if vis:
        return f'<article class="card ch rv"><div>{head}{vis}</div><div class="groups">{groups}</div></article>'
    return f'<article class="card ch rv" style="grid-template-columns:1fr"><div>{head}<div class="groups">{groups}</div></div></article>'


def build(data_path, review=False):
    d = json.load(open(data_path, encoding='utf-8'))
    L = d.get('lang', 'ru')
    t = T[L]
    slug = d['slug']
    out_dir = os.path.join(PUB, slug)
    os.makedirs(out_dir, exist_ok=True)
    data_dir = os.path.dirname(os.path.abspath(data_path))
    shots = os.path.join(data_dir, 'shots')
    if os.path.isdir(shots):
        os.makedirs(os.path.join(out_dir, 'img'), exist_ok=True)
        for fn in os.listdir(shots):
            used = any((c.get('shot') or {}).get('file') == 'img/' + fn for c in d.get('channels', []))
            if used:
                shutil.copy2(os.path.join(shots, fn), os.path.join(out_dir, 'img', fn))
    biz = e(d['business'])
    when = e(d.get('callback') or t['callback_default'])
    dt = fmt_date(d['date'], L)
    pdf_name = d.get('pdf', f"craft-lions-audit-{slug.rsplit('-', 1)[0]}.pdf")

    metrics = ''.join(metric_html(m) for m in d.get('metrics', []))
    s = d['summary']
    def sumcard(k, cls, icon, lab):
        txt, c = item(s[k], review)
        return f'<div class="card rv {cls}" data-d="{ {"strong":0,"lost":120,"first":240}[k] }"><span class="ic">{icon}</span><h3>{lab}</h3><p{c}>{txt}</p></div>'
    summary = sumcard('strong', 'k-ok', I['check'], t['strong']) + sumcard('lost', 'k-bad', I['alert'], t['lost']) + sumcard('first', 'k-go', I['arrow'], t['first'])
    channels = ''.join(channel_html(c, L, review, '') for c in d.get('channels', []))
    steps = ''
    for i, st in enumerate(d.get('steps', []), 1):
        c = ' by-claude' if st.get('by') == 'claude' else ''
        chip = f'<span class="chip help">{t["help"]}</span>' if st.get('who') == 'help' else f'<span class="chip">{t["self"]}</span>'
        steps += f'<div class="card step rv" data-d="{(i-1)*90}"><span class="n">{i:02d}</span><h3 class="{c.strip()}">{e(st["t"])}</h3><p>{e(st.get("d", ""))}</p>{chip}</div>'
    sources = ' · '.join(e(x) for x in d.get('sources', []))
    hooks = ''
    if review and d.get('hooks'):
        hooks = '<div class="hooks"><b>Зацепки для звонка (видишь только ты)</b><ul>' + ''.join(f'<li>{e(h)}</li>' for h in d['hooks']) + '</ul></div>'
    banner = '<div class="rev-banner">Черновик для Алекса, клиент его не видит. Метка <b>Claude</b> = пункт добавил Claude: оставь или убери.</div>' if review else ''

    page = f'''<!DOCTYPE html>
<html lang="{'uk' if L == 'uk' else 'ru'}" class="{'rev' if review else ''}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#020f2d">
<title>{t['kind']}: {biz} · Craft Lions</title>
<meta property="og:title" content="{t['kind']}: {biz}">
<meta property="og:description" content="{e(t['lead'])}">
<link rel="icon" type="image/svg+xml" href="/logo/mark-on-light.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300..700&family=Playfair+Display:ital,wght@1,500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/audit/_a/audit.css?v=1">
</head>
<body>
{banner}
<header class="hero dark">
  <span class="glow g1"></span><span class="glow g2"></span>
  <div class="wrap">
    <div class="topbar"><a class="brand" href="{CONTACT['site']}" target="_blank" rel="noopener"><img src="/audit/_a/mark.webp" alt=""><span>CRAFT<i>LIONS</i></span></a><span class="tag"><span class="tk">{t['kind']} · </span>{dt}</span></div>
    <div class="hero-grid">
      <div class="rv">
        <span class="eyebrow">{t['kind']} {t['for']}</span>
        <h1>{biz}<span class="acc">{t['h1_acc']}</span></h1>
        <p class="lead">{e(d.get('lead') or t['lead'])}</p>
        <div class="author"><img src="/audit/_a/alex.webp" alt=""><div><b>{t['name']}</b><span>{t['role']}</span></div></div>
        <div class="ctas">
          <a class="btn btn-beam" href="{CONTACT['calendly']}" target="_blank" rel="noopener">{I['cal']}{t['btn_talk']}</a>
          <a class="btn btn-glass" href="{CONTACT['whatsapp']}" target="_blank" rel="noopener">{I['wa']}{t['btn_wa']}</a>
        </div>
        <a class="pdf-link" href="/audit/{slug}/{pdf_name}" download>{I['dl']}{t['pdf']}</a>
      </div>
      <div class="panel rv" data-d="150">
        <div class="panel-h"><span>{t['panel']}</span><i>{t['live']}</i></div>
        <div class="metrics">{metrics}</div>
      </div>
    </div>
  </div>
</header>
{hooks}
<main>
  <section class="sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['s1_eb']}</span><h2>{t['s1_h']}</h2></div>
    <div class="sum">{summary}</div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['s2_eb']}</span><h2>{t['s2_h']}</h2></div>
    {channels}
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['s3_eb']}</span><h2>{t['s3_h']}</h2></div>
    <div class="steps n{len(d.get('steps', []))}">{steps}</div>
  </div></section>
  <section class="next dark">
    <span class="glow g1"></span><span class="glow g2"></span>
    <div class="wrap">
      <div class="rv"><span class="eyebrow">{t['s4_eb']}</span><h2>{t['s4_h']}</h2><span class="deadline"><span class="acc-or">{t['deadline']}</span></span></div>
      <div class="nsteps">
        <div class="nstep rv"><span>01</span><b>{t['n1'][0]}</b><p>{t['n1'][1]}</p></div>
        <div class="nstep rv" data-d="100"><span>02</span><b>{t['n2'][0]}</b><p>{t['n2'][1]}</p></div>
        <div class="nstep rv" data-d="200"><span>03</span><b>{t['n3'][0]}</b><p>{t['n3'][1]}</p></div>
      </div>
      <div class="ctas rv">
        <a class="btn btn-beam" href="{CONTACT['calendly']}" target="_blank" rel="noopener">{I['cal']}{t['btn_talk']}</a>
        <a class="btn btn-glass" href="{CONTACT['whatsapp']}" target="_blank" rel="noopener">{I['wa']}{t['btn_wa']}</a>
      </div>
      <p class="callback rv">{t['callback'].format(when=when)}</p>
      <div class="contacts"><a href="{CONTACT['whatsapp']}" target="_blank" rel="noopener">WhatsApp {CONTACT['whatsapp_label']}</a><a href="{CONTACT['telegram']}" target="_blank" rel="noopener">Telegram {CONTACT['telegram_label']}</a><a href="{CONTACT['site']}" target="_blank" rel="noopener">craftlions.ca</a></div>
    </div>
  </section>
</main>
<footer class="foot"><div class="wrap"><span><b>Craft Lions</b> · Victoria, BC</span><span class="src">{t['note'].format(date=dt)} {t['sources']}: {sources}<br>{t['online']}: <a href="https://craftlions.ca/audit/{slug}">craftlions.ca/audit/{slug}</a></span></div></footer>
<script src="/audit/_a/audit.js?v=1" defer></script>
</body>
</html>
'''
    fn = 'review.html' if review else 'index.html'
    with open(os.path.join(out_dir, fn), 'w', encoding='utf-8') as f:
        f.write(page)
    return os.path.join(out_dir, fn), pdf_name


if __name__ == '__main__':
    p, pdf = build(sys.argv[1], '--review' in sys.argv)
    print(p, pdf)
