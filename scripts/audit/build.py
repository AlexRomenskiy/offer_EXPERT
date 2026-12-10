#!/usr/bin/env python3
"""Build one Craft Lions express-audit page (v2) from its data.json.

Usage:
  python3 scripts/audit/build.py /mnt/project-files/audits/12-eurofood-tri-city/data.json          # public page
  python3 scripts/audit/build.py /mnt/project-files/audits/12-eurofood-tri-city/data.json --review # draft for Alex

The public page goes to public/audit/<slug>/index.html. Screenshots referenced as "img/<file>"
are copied from <data dir>/shots/ to public/audit/<slug>/img/. The review draft
(public/audit/<slug>/review.html, git-ignored) marks items Claude added ("by": "claude")
and shows the call hooks. Text items are strings or {"t": "...", "by": "claude"}.
Any template text can be overridden per audit in data.json "text": {"key": "..."}.
"""
import html, json, os, shutil, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, 'public', 'audit')
NAME = 'Oleksandr Romenskyi'

CONTACT = {
    'calendly': 'https://calendly.com/alex-romenskii/craft-lions',
    'whatsapp': 'https://wa.me/17782514673',
    'phone': 'tel:+17782514673',
    'phone_label': '+1 778 251 4673',
    'telegram': 'https://t.me/alexander_romenskyi',
    'telegram_label': 'Telegram',
    'site': 'https://craftlions.ca',
}

T = {
 'ru': {
  'kind': 'Экспресс-аудит', 'for': 'для',
  'sub': 'что видит клиент, прежде чем прийти к вам',
  'lead': 'Я прошёл путь нового клиента: нашёл вас в Google, открыл сайт и соцсети, почитал отзывы. Ниже то, что уже работает, где люди теряются и что поправить в первую очередь.',
  'role': 'Craft Lions · маркетинг и AI для бизнеса',
  'cta': 'Получить полный аудит', 'wa': 'Написать в WhatsApp', 'pdf': 'Скачать PDF',
  'k_eb': 'Главное за 30 секунд', 'k_h': 'Три вещи, которые <span class="hl">стоит знать</span>',
  'a_eb': 'Разбор по направлениям', 'a_h': 'Что видит <span class="hl">ваш клиент</span>',
  'a_sub': 'Круг показывает, сколько проверок пройдено. Нажмите на круг, чтобы открыть разбор.',
  'checks': 'проверок', 'of': 'из', 'works': 'Работает', 'hurts': 'Мешает', 'checked': 'Проверено',
  'r_eb': 'Отзывы Google за 12 месяцев', 'r_h': 'Что говорят <span class="hl">клиенты</span>',
  'r_ring': 'оценок за год на 4-5★', 'r_of': '{good} из {total}', 'r_text': 'отзывов с текстом: {n}',
  'praise': 'За что хвалят', 'complain': 'На что жалуются', 'rev': ('отзыв', 'отзыва', 'отзывов'),
  'p_eb': 'План на 2 недели', 'p_h': 'С чего начать: <span class="hl">по неделям</span>',
  'week': 'Неделя', 'self': 'Своими силами', 'help': 'Лучше с помощью',
  'n_eb': 'Что дальше', 'n_h': 'Это 15 минут снаружи. <span class="hl">Полный аудит</span> покажет, что внутри',
  'n1': ('Тайный покупатель', 'Звоню и оставляю заявку как новый клиент: как быстро отвечают, что говорят, перезванивают ли.'),
  'n1c': ('скорость ответа', 'что говорят', 'перезвон'),
  'n2': ('3-5 сильных конкурентов', 'Их процессы, сильные и слабые стороны и что из этого стоит внедрить у вас.'),
  'n2c': 'вы',
  'n3': ('Стратегия в 2-3 вариантах', 'От простого к расширенному: шаги, сроки и бюджет на каждом уровне. Выбираете вы.'),
  'n3c': ('старт', 'рост', 'система'),
  'sources': 'Источники', 'note': 'Аудит по открытым данным на {date}.', 'online': 'Онлайн-версия',
  'months': ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
 },
 'uk': {
  'kind': 'Експрес-аудит', 'for': 'для',
  'sub': 'що бачить клієнт, перш ніж прийти до вас',
  'lead': 'Я пройшов шлях нового клієнта: знайшов вас у Google, відкрив сайт і соцмережі, почитав відгуки. Нижче те, що вже працює, де люди губляться і що виправити насамперед.',
  'role': 'Craft Lions · маркетинг і AI для бізнесу',
  'cta': 'Отримати повний аудит', 'wa': 'Написати у WhatsApp', 'pdf': 'Завантажити PDF',
  'k_eb': 'Головне за 30 секунд', 'k_h': 'Три речі, які <span class="hl">варто знати</span>',
  'a_eb': 'Розбір за напрямками', 'a_h': 'Що бачить <span class="hl">ваш клієнт</span>',
  'a_sub': 'Коло показує, скільки перевірок пройдено. Натисніть на коло, щоб відкрити розбір.',
  'checks': 'перевірок', 'of': 'з', 'works': 'Працює', 'hurts': 'Заважає', 'checked': 'Перевірено',
  'r_eb': 'Відгуки Google за 12 місяців', 'r_h': 'Що кажуть <span class="hl">клієнти</span>',
  'r_ring': 'оцінок за рік на 4-5★', 'r_of': '{good} з {total}', 'r_text': 'відгуків з текстом: {n}',
  'praise': 'За що хвалять', 'complain': 'На що скаржаться', 'rev': ('відгук', 'відгуки', 'відгуків'),
  'p_eb': 'План на 2 тижні', 'p_h': 'З чого почати: <span class="hl">по тижнях</span>',
  'week': 'Тиждень', 'self': 'Своїми силами', 'help': 'Краще з допомогою',
  'n_eb': 'Що далі', 'n_h': 'Це 15 хвилин ззовні. <span class="hl">Повний аудит</span> покаже, що всередині',
  'n1': ('Таємний покупець', 'Телефоную і залишаю заявку як новий клієнт: як швидко відповідають, що кажуть, чи передзвонюють.'),
  'n1c': ('швидкість відповіді', 'що кажуть', 'передзвін'),
  'n2': ('3-5 сильних конкурентів', 'Їхні процеси, сильні й слабкі сторони і що з цього варто впровадити у вас.'),
  'n2c': 'ви',
  'n3': ('Стратегія у 2-3 варіантах', 'Від простого до розширеного: кроки, терміни і бюджет на кожному рівні. Обираєте ви.'),
  'n3c': ('старт', 'ріст', 'система'),
  'sources': 'Джерела', 'note': 'Аудит за відкритими даними станом на {date}.', 'online': 'Онлайн-версія',
  'months': ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'],
 },
}

_S = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
I = {
 'ok': f'<svg viewBox="0 0 24 24" {_S}><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>',
 'no': f'<svg viewBox="0 0 24 24" {_S}><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
 'phone': f'<svg viewBox="0 0 24 24" {_S}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.8 2z"/></svg>',
 'pin': f'<svg viewBox="0 0 24 24" {_S}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 'clock': f'<svg viewBox="0 0 24 24" {_S}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 'heart': f'<svg viewBox="0 0 24 24" {_S}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
 'cart': f'<svg viewBox="0 0 24 24" {_S}><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6.2"/></svg>',
 'bread': f'<svg viewBox="0 0 24 24" {_S}><path d="M5 11a4 4 0 0 1 1-7.9C8 2.6 10 3.5 12 3.5s4-.9 6-.4A4 4 0 0 1 19 11v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9.5 9.5 8 12M13 9.5 11.5 12M16.5 9.5 15 12"/></svg>',
 'alert': f'<svg viewBox="0 0 24 24" {_S}><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
 'shield': f'<svg viewBox="0 0 24 24" {_S}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
 'site': f'<svg viewBox="0 0 24 24" {_S}><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/><path d="M7 13h6M7 16h10"/></svg>',
 'google': '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>',
 'insta': '<svg viewBox="0 0 24 24"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="url(#igg)" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="url(#igg)" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.2" fill="#d62976"/></svg>',
 'fb': '<svg viewBox="0 0 24 24"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>',
 'ads': f'<svg viewBox="0 0 24 24" {_S}><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>',
 'star': f'<svg viewBox="0 0 24 24" {_S}><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
 'msg': f'<svg viewBox="0 0 24 24" {_S}><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg>',
 'gift': f'<svg viewBox="0 0 24 24" {_S}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
 'tag': f'<svg viewBox="0 0 24 24" {_S}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2.6 12.6A2 2 0 0 1 2 11.2V4a2 2 0 0 1 2-2h7.2a2 2 0 0 1 1.4.6l8 8a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
 'reply': f'<svg viewBox="0 0 24 24" {_S}><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
 'search': f'<svg viewBox="0 0 24 24" {_S}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 'bars': f'<svg viewBox="0 0 24 24" {_S}><path d="M4 20V14M10 20V9M16 20V4M2 20h20"/></svg>',
 'route': f'<svg viewBox="0 0 24 24" {_S}><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/></svg>',
 'zap': f'<svg viewBox="0 0 24 24" {_S}><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 'arrow': f'<svg viewBox="0 0 24 24" {_S}><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'dl': f'<svg viewBox="0 0 24 24" {_S}><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
 'cal': f'<svg viewBox="0 0 24 24" {_S}><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
 'wa': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
 'tg': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.1 1.4 11.6c-1-.3-1-1 .2-1.5L20.5 2.9c.9-.3 1.6.2 1.4 1.4z"/></svg>',
 'web': f'<svg viewBox="0 0 24 24" {_S}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
}

e = html.escape


def txt(x):
    """(escaped text, by) for a string or {"t","by"} item."""
    if isinstance(x, dict):
        return e(x.get('t', '')), x.get('by')
    return e(x), None


def bc(by, extra=''):
    cls = (extra + (' by-claude' if by == 'claude' else '')).strip()
    return f' class="{cls}"' if cls else ''


def plural(n, forms):
    n = abs(int(n))
    if n % 10 == 1 and n % 100 != 11:
        return forms[0]
    if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14:
        return forms[1]
    return forms[2]


def fmt_date(iso, t):
    d = date.fromisoformat(iso)
    return f"{d.day} {t['months'][d.month - 1]} {d.year}"


def tone(pct):
    return '#10b981' if pct >= 80 else ('#f59e0b' if pct >= 50 else '#f97316')


def ring(pct, size, stroke, col, inner, cls=''):
    r = (size - stroke) / 2
    c = size / 2
    return (f'<div class="ring-w {cls}" style="width:{size}px;height:{size}px">'
            f'<svg class="ring" data-v="{pct:g}" viewBox="0 0 {size} {size}">'
            f'<circle class="bg" cx="{c:g}" cy="{c:g}" r="{r:g}" stroke-width="{stroke}"/>'
            f'<circle class="fg" cx="{c:g}" cy="{c:g}" r="{r:g}" stroke-width="{stroke}" stroke="{col}"/></svg>'
            f'<div class="ring-t">{inner}</div></div>')


def shot_html(s, cls=''):
    src = e(s['file'])
    if s.get('kind') == 'phone':
        return f'<div class="f-phone {cls}"><img src="{src}" alt="" loading="lazy"></div>'
    bar = e(s.get('bar', ''))
    return f'<div class="f-desk {cls}"><div class="f-bar"><i></i><i></i><i></i><span>{bar}</span></div><img src="{src}" alt="" loading="lazy"></div>'


def hero_mock(h):
    if not h:
        return ''
    out = ''
    if h.get('desk'):
        out += shot_html({'file': h['desk'], 'bar': h.get('bar', '')}, 'm-desk')
    if h.get('phone'):
        out += shot_html({'file': h['phone'], 'kind': 'phone'}, 'm-phone')
    for i, b in enumerate(h.get('badges', [])):
        t_, by = txt(b)
        ic = I.get(b.get('i', 'ok' if b.get('tone') == 'ok' else 'no'), I['ok'])
        out += f'<div class="m-badge p-{b.get("pos", "tl")} t-{b.get("tone", "ok")}{" by-claude" if by == "claude" else ""}"><span>{ic}</span>{t_}</div>'
    return f'<div class="mock rv" data-d="150">{out}</div>'


def key_card(k, i):
    kind = k.get('kind', 'ok')
    label, _ = txt(k.get('label', ''))
    title, by = txt(k.get('title', ''))
    body, by2 = txt(k.get('text', ''))
    vis = ''
    if k.get('icons'):
        cells = ''
        for c in k['icons']:
            n = f'<b>{e(str(c["n"]))}</b>' if c.get('n') is not None else ''
            cells += f'<div class="ki{" x" if c.get("x") else ""}"><span class="ki-ic">{I.get(c["i"], I["ok"])}</span>{n}<small>{e(c.get("l", ""))}</small></div>'
        vis += f'<div class="k-icons">{cells}</div>'
    if k.get('big'):
        vis = f'<div class="k-big">{e(k["big"])}</div>' + vis
    if k.get('dist'):
        mx = max(x['n'] for x in k['dist']) or 1
        rows = ''.join(f'<div class="kd{" hot" if x.get("hl") else ""}"><span>{e(x["l"])}</span><i><b style="--w:{round(x["n"] / mx * 100)}%"></b></i><em>{x["n"]}</em></div>' for x in k['dist'])
        cap = f'<p class="kd-cap">{e(k["dist_cap"])}</p>' if k.get('dist_cap') else ''
        dist = f'<div class="k-dist">{cap}{rows}</div>'
    else:
        dist = ''
    foot = f'<p class="k-foot">{e(k["foot"])}</p>' if k.get('foot') else ''
    return (f'<article class="card kc k-{kind} rv" data-d="{i * 110}"><span class="k-lab">{label}</span>'
            f'{vis}<h3{bc(by)}>{title}</h3><p{bc(by2)}>{body}</p>{dist}{foot}</article>')


def channel_tab(c, i, t):
    ok = sum(1 for x in c['checks'] if x.get('ok'))
    n = len(c['checks'])
    pct = round(ok / n * 100) if n else 0
    inner = f'<span class="ring-ic">{I.get(c.get("icon"), I["site"])}</span>'
    on = ' on' if i == 0 else ''
    return (f'<button class="tab{on}" type="button" role="tab" aria-selected="{"true" if i == 0 else "false"}" data-tab="{i}">'
            f'{ring(pct, 92, 7, tone(pct), inner)}<span class="tab-l">{e(c["title"])}</span>'
            f'<span class="tab-n"><b style="color:{tone(pct)}">{ok} {t["of"]} {n}</b> {t["checks"]}</span></button>')


def channel_panel(c, i, t):
    shots = c.get('shots', [])
    kinds = {s.get('kind', 'desk') for s in shots}
    combo = 'combo' if kinds == {'desk', 'phone'} else ('solo-phone' if kinds == {'phone'} else 'solo')
    vis = ''.join(shot_html(s, 'p-' + s.get('kind', 'desk')) for s in shots)
    checks = ''
    for x in c['checks']:
        t_, by = txt(x)
        y = 'y' if x.get('ok') else 'n'
        checks += f'<li{bc(by, y)}>{I["ok"] if x.get("ok") else I["no"]}<span>{t_}</span></li>'
    url = c.get('url')
    link = ''
    if url:
        label = url.replace('https://', '').replace('http://', '').replace('www.', '').rstrip('/')
        link = f'<a class="p-link" href="{e(url)}" target="_blank" rel="noopener">{e(label)}</a>'
    groups = ''
    for key, cls in (('works', 'g-ok'), ('hurts', 'g-bad')):
        if c.get(key):
            lis = ''.join(f'<li{bc(b)}>{s}</li>' for s, b in (txt(x) for x in c[key]))
            groups += f'<div class="grp {cls}"><h4>{t[key]}</h4><ul>{lis}</ul></div>'
    on = ' on' if i == 0 else ''
    ok = sum(1 for x in c['checks'] if x.get('ok'))
    head = (f'<div class="pc-h"><span class="pc-ic">{I.get(c.get("icon"), I["site"])}</span><b>{e(c["title"])}</b>{link}'
            f'<span class="pc-n">{ok} {t["of"]} {len(c["checks"])} {t["checks"]}</span></div>')
    date_ = f'<span>{e(c.get("checked", ""))}</span>' if c.get('checked') else ''
    return (f'<div class="panel-c{on}" role="tabpanel" data-panel="{i}">{head}'
            f'<div class="pc-top"><div class="pc-vis {combo}">{vis}</div>'
            f'<div class="pc-checks"><div class="pc-ch">{t["checked"]}{date_}</div><ul class="checks">{checks}</ul></div></div>'
            f'<div class="pc-txt">{groups}</div></div>')


def bars(items, kind, t):
    mx = max([x['n'] for x in items] or [1])
    out = ''
    for x in items:
        t_, by = txt(x)
        w = round(x['n'] / mx * 100)
        out += (f'<div class="bar b-{kind}{" by-claude" if by == "claude" else ""}"><div class="bar-l"><span>{t_}</span>'
                f'<b>{x["n"]} <small>{plural(x["n"], t["rev"])}</small></b></div><div class="bar-tr"><i style="--w:{w}%"></i></div></div>')
    return out


def reviews_html(r, t):
    if not r:
        return ''
    pct = round(r['good'] / r['total'] * 100)
    inner = f'<b data-count="{pct}">{pct}</b><small>%</small>'
    summ = (f'<div class="card rev-sum rv">{ring(pct, 150, 12, tone(pct), inner, "big")}'
            f'<p><b>{t["r_of"].format(good=r["good"], total=r["total"])}</b> {t["r_ring"]}</p>'
            f'<span>{t["r_text"].format(n=r["text_n"])}</span></div>')
    praise = f'<div class="card rev-col rv" data-d="100"><h4 class="rc-ok">{I["heart"]}{t["praise"]}</h4>{bars(r["praise"], "ok", t)}</div>'
    comp = f'<div class="card rev-col rv" data-d="200"><h4 class="rc-bad">{I["alert"]}{t["complain"]}</h4>{bars(r["complain"], "bad", t)}</div>'
    ins = ''
    for j, x in enumerate(r.get('insights', [])):
        t_, by = txt(x)
        ins += f'<div class="ins t-{x.get("tone", "go")} rv{" by-claude" if by == "claude" else ""}" data-d="{j * 90}"><span>{I.get(x.get("i"), I["zap"])}</span><p>{t_}</p></div>'
    return (f'<section class="sec rev-sec"><div class="wrap"><div class="sec-head rv"><span class="eyebrow">{t["r_eb"]}</span><h2>{t["r_h"]}</h2></div>'
            f'<div class="rev-grid">{summ}{praise}{comp}</div><div class="ins-row">{ins}</div></div></section>')


def plan_html(plan, t):
    cols = ''
    for j, wk in enumerate(plan):
        items = ''
        for x in wk['items']:
            by = x.get('by')
            chip = f'<span class="chip help">{t["help"]}</span>' if x.get('who') == 'help' else f'<span class="chip">{t["self"]}</span>'
            eff = f'<p class="eff">{I["arrow"]}<span>{e(x["eff"])}</span></p>' if x.get('eff') else ''
            items += (f'<div class="pi"><span class="pi-ic">{I.get(x.get("i"), I["zap"])}</span><div class="pi-b">'
                      f'<h3{bc(by)}>{e(x["t"])}</h3><p>{e(x.get("d", ""))}</p>{eff}{chip}</div></div>')
        cols += f'<div class="card wk rv" data-d="{j * 120}"><div class="wk-h"><span>{t["week"]}</span><b>{wk.get("week", j + 1)}</b></div>{items}</div>'
    return cols


def build(data_path, review=False):
    d = json.load(open(data_path, encoding='utf-8'))
    L = d.get('lang', 'ru')
    t = {**T[L], **d.get('text', {})}
    slug = d['slug']
    out_dir = os.path.join(PUB, slug)
    os.makedirs(out_dir, exist_ok=True)
    data_dir = os.path.dirname(os.path.abspath(data_path))

    # copy every screenshot the page references
    raw = json.dumps(d, ensure_ascii=False)
    shots = os.path.join(data_dir, 'shots')
    if os.path.isdir(shots):
        for fn in os.listdir(shots):
            if f'"img/{fn}"' in raw:
                os.makedirs(os.path.join(out_dir, 'img'), exist_ok=True)
                shutil.copy2(os.path.join(shots, fn), os.path.join(out_dir, 'img', fn))

    biz = e(d['business'])
    dt = fmt_date(d['date'], t)
    pdf_name = d.get('pdf', f"craft-lions-audit-{slug.rsplit('-', 1)[0]}.pdf")
    keys = ''.join(key_card(k, i) for i, k in enumerate(d.get('keys', [])))
    chans = d.get('channels', [])
    tabs = ''.join(channel_tab(c, i, t) for i, c in enumerate(chans))
    panels = ''.join(channel_panel(c, i, t) for i, c in enumerate(chans))
    reviews = reviews_html(d.get('reviews'), t)
    plan = plan_html(d.get('plan', []), t)
    sources = ' · '.join(e(x) for x in d.get('sources', []))
    hooks = ''
    if review and d.get('hooks'):
        hooks = '<div class="hooks"><b>Зацепки для звонка (видишь только ты)</b><ul>' + ''.join(f'<li>{e(h)}</li>' for h in d['hooks']) + '</ul></div>'
    banner = '<div class="rev-banner">Черновик для Алекса, клиент его не видит. Метка <b>Claude</b> = пункт добавил Claude: оставь или убери.</div>' if review else ''
    lead = e(d.get('lead') or t['lead'])
    sub = e(d.get('sub') or t['sub'])
    n1c = ''.join(f'<span>{e(x)}</span>' for x in t['n1c'])
    n3c = ''.join(f'<span style="--h:{h}rem"><i></i>{e(x)}</span>' for x, h in zip(t['n3c'], (.9, 1.7, 2.6)))
    btns = (f'<a class="btn btn-beam" href="{CONTACT["calendly"]}" target="_blank" rel="noopener">{I["cal"]}{t["cta"]}</a>'
            f'<a class="btn btn-glass" href="{CONTACT["whatsapp"]}" target="_blank" rel="noopener">{I["wa"]}{t["wa"]}</a>')

    page = f'''<!DOCTYPE html>
<html lang="{'uk' if L == 'uk' else 'ru'}" class="{'rev' if review else ''}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#020f2d">
<title>{t['kind']}: {biz} · Craft Lions</title>
<meta property="og:title" content="{t['kind']}: {biz}">
<meta property="og:description" content="{sub}">
<link rel="icon" type="image/png" href="/audit/_a/mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300..800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/audit/_a/audit.css?v=2">
</head>
<body>
{banner}
<header class="hero dark">
  <span class="glow g1"></span><span class="glow g2"></span>
  <div class="wrap">
    <div class="topbar"><a class="brand" href="{CONTACT['site']}" target="_blank" rel="noopener"><img src="/audit/_a/mark.png" alt=""><span>CRAFT<i>LIONS</i></span></a><span class="tag"><span class="tk">{t['kind']} · </span>{dt}</span></div>
    <div class="hero-grid">
      <div class="rv">
        <span class="eyebrow">{t['kind']} {t['for']}</span>
        <h1>{biz}<span class="h1-sub">{sub}</span></h1>
        <p class="lead">{lead}</p>
        <div class="author"><img src="/audit/_a/alex.webp" alt=""><div><b>{NAME}</b><span>{t['role']}</span></div></div>
        <div class="ctas">{btns}</div>
        <a class="pdf-link no-print" href="/audit/{slug}/{pdf_name}" download>{I['dl']}{t['pdf']}</a>
      </div>
      {hero_mock(d.get('hero'))}
    </div>
  </div>
</header>
{hooks}
<main>
  <section class="sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['k_eb']}</span><h2>{t['k_h']}</h2></div>
    <div class="keys">{keys}</div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['a_eb']}</span><h2>{t['a_h']}</h2><p class="no-print">{t['a_sub']}</p></div>
    <div class="abox card rv">
      <div class="tabs n{len(chans)}" role="tablist">{tabs}</div>
      <div class="panels">{panels}</div>
    </div>
  </div></section>
  {reviews}
  <section class="sec plan-sec"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['p_eb']}</span><h2>{t['p_h']}</h2></div>
    <div class="weeks n{len(d.get('plan', []))}">{plan}</div>
  </div></section>
  <section class="next dark">
    <span class="glow g1"></span><span class="glow g2"></span>
    <div class="wrap">
      <div class="rv"><span class="eyebrow">{t['n_eb']}</span><h2>{t['n_h']}</h2></div>
      <div class="nsteps">
        <div class="nstep rv"><div class="ns-top"><span class="ns-ic">{I['phone']}</span><span class="ns-n">01</span></div><b>{t['n1'][0]}</b><p>{t['n1'][1]}</p><div class="ns-vis v-chips">{n1c}</div></div>
        <div class="nstep rv" data-d="100"><div class="ns-top"><span class="ns-ic">{I['search']}</span><span class="ns-n">02</span></div><b>{t['n2'][0]}</b><p>{t['n2'][1]}</p><div class="ns-vis v-dots"><span class="me">{t['n2c']}</span><i></i><i></i><i></i><i></i><i></i></div></div>
        <div class="nstep rv" data-d="200"><div class="ns-top"><span class="ns-ic">{I['route']}</span><span class="ns-n">03</span></div><b>{t['n3'][0]}</b><p>{t['n3'][1]}</p><div class="ns-vis v-lvls">{n3c}</div></div>
      </div>
      <div class="ctas rv">{btns}</div>
      <div class="contacts rv"><a href="{CONTACT['telegram']}" target="_blank" rel="noopener">{I['tg']}{CONTACT['telegram_label']}</a><a href="{CONTACT['phone']}">{I['phone']}{CONTACT['phone_label']}</a><a href="{CONTACT['site']}" target="_blank" rel="noopener">{I['web']}craftlions.ca</a></div>
    </div>
  </section>
</main>
<footer class="foot"><div class="wrap"><span class="brand sm"><img src="/audit/_a/mark.png" alt=""><span>CRAFT<i>LIONS</i></span></span><span class="src">{t['note'].format(date=dt)} {t['sources']}: {sources}<br>{t['online']}: <a href="https://craftlions.ca/audit/{slug}">craftlions.ca/audit/{slug}</a></span></div></footer>
<script src="/audit/_a/audit.js?v=2" defer></script>
</body>
</html>
'''
    # absolute image paths: the page is served at /audit/<slug> without a trailing slash
    page = page.replace('src="img/', f'src="/audit/{slug}/img/')
    fn = 'review.html' if review else 'index.html'
    with open(os.path.join(out_dir, fn), 'w', encoding='utf-8') as f:
        f.write(page)
    return os.path.join(out_dir, fn), pdf_name


if __name__ == '__main__':
    p, pdf = build(sys.argv[1], '--review' in sys.argv)
    print(p, pdf)
