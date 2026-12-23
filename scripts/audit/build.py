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
    # "Learn more" goes to the offer page with the film and the cases (Alex, Dec 23). Until /strategy is
    # released, craftlions.ca/strategy falls back to the home page.
    'strategy': 'https://craftlions.ca/strategy',
    'cases': 'https://craftlions.ca/strategy#cases',
}

T = {
 'ru': {
  'kind': 'Экспресс-аудит', 'for': 'для',
  'sub': 'что видит клиент, прежде чем прийти к вам',
  'lead': 'Я прошёл путь клиента: нашёл вас в Google, зашёл на сайт и в соцсети, почитал отзывы. Ниже коротко: что уже хорошо, где люди теряются и что я бы поправил первым.',
  'role': 'стратегия развития бизнеса', 'sign': 'Подготовил',
  'nav': ('Разбор', 'Рекомендации', 'Полный аудит', 'Кейсы'),
  'site_cap': 'Ваш сайт на телефоне',
  'r_eb': 'Мои рекомендации', 'r_h': 'Что даст <span class="hl">больше всего</span>',
  'r_sub': 'Это мои наблюдения и идеи, а не список задач. Что из этого делать и когда, решаете вы.',
  'mx_h': 'Эффект и усилия', 'mx_q1': 'Быстро и с заметным эффектом', 'mx_q2': 'Больше усилий, сильный эффект',
  'mx_y': 'эффект', 'mx_x': 'усилия', 'mx_n': 'Номера на схеме совпадают с номерами карточек.',
  'seen': 'Что я заметил', 'idea': 'Что можно сделать', 'gives': 'Что это даёт', 'effort': 'Усилия',
  'f_sub': 'Я пройду весь путь вашего клиента, включая звонок и ответ на заявку, сравню вас с 3-5 похожими бизнесами рядом и предложу 2-3 варианта стратегии: от простого к расширенному.',
  'ex_tag': 'пример формата',
  'a': (('Карта пути клиента', '8 шагов от поиска до повторной покупки'), ('Вы и конкуренты', '3-5 похожих бизнесов рядом'), ('Стратегия', '2-3 варианта: шаги и сроки на каждом')),
  'b1': ('Путь клиента целиком', '{n} из {m} шагов я уже проверил'),
  'b_next': ('Звонок', 'Ответ на заявку', 'Покупка', 'Повторная покупка'),
  'b2': ('Вы и конкуренты', 'в полном аудите: 3-5 похожих бизнесов рядом'), 'b_rival': 'Конкурент {n}',
  'b3': ('Стратегия под ваш бизнес', 'вариант выбираете вы'),
  'b_lv': (('Старт', 'Самое нужное, чтобы не терять тех, кто уже ищет вас'), ('Рост', 'Больше заявок и повторных покупок'), ('Система', 'Всё связано: реклама, заявки и база постоянных клиентов')),
  'cs_h': 'Как это сработало у других', 'cs_more': 'Смотреть кейс',
  'cases': (('th-2', 'Продажи', 'Продавец плёнки', 'Заявок в месяц: с 15-20 до 70-80, приблизительно'), ('th-1', 'Производство', 'Колбасный цех', 'Своя платформа вместо бумаги'), ('th-4', 'Воронка продаж', 'Startup Magic', 'Около $6,7 продаж на $1 рекламы')),
  'steps3': (('Путь клиента целиком', 'включая звонок и ответ на заявку'), ('3-5 конкурентов', 'что у них работает и что взять себе'), ('Стратегия в 2-3 вариантах', 'от простого к расширенному, выбираете вы')),
  'ab_eb': 'Кто подготовил разбор', 'ab_role': 'Стратегия развития бизнеса · 7+ лет в маркетинге',
  'ab_p': ('За 7 лет в маркетинге я построил десятки систем продаж для разных сфер: от e-commerce до онлайн-школ, в Украине, Грузии, Египте, США и Канаде.', 'Смотрю на бизнес глазами клиента и предлагаю простые шаги, которые приносят заявки. Что внедрять, решаете вы.'),
  'ab_btn': 'Кейсы и подробнее о работе',
  'cta': 'Получить полный аудит', 'wa': 'Написать в WhatsApp', 'pdf': 'Скачать PDF',
  'ph_src': 'фото: {src}',
  'snd_hint': 'Нажмите, чтобы включить звук', 'snd_on': 'Включить звук', 'snd_off': 'Выключить звук',
  'v_print': 'Видеообращение: в онлайн-версии',
  'j_h': 'Путь клиента к вам', 'j_ok': 'работает', 'j_bad': 'здесь теряете', 'j_more': 'Смотреть разбор',
  'k_eb': 'Главное за 30 секунд', 'k_h': 'Путь клиента: <span class="hl">где он теряется</span>',
  'k_sub': 'Нажмите на шаг, чтобы открыть подробности.',
  'st': {'ok': 'Сильная сторона', 'up': 'Можно усилить', 'risk': 'Есть риск', 'bad': 'Теряете клиентов'},
  'checked': 'Что я проверил', 'works': 'Работает', 'hurts': 'Мешает',
  'r_of': '{good} из {total}', 'r_ring': 'оценок за год на 4-5★',
  'r_cap': 'По отзывам в Google за 12 месяцев: {total} оценок, {text_n} из них с текстом.',
  'good_t': 'Хорошо: за что хвалят', 'bad_t': 'Плохо: на что жалуются',
  'up_t': 'Что усилить', 'fix_t': 'Над чем поработать', 'rev': ('отзыв', 'отзыва', 'отзывов'),
  'p_eb': 'План на 2 недели', 'p_h': 'С чего начать: <span class="hl">по неделям</span>',
  'week': 'Неделя', 'self': 'Своими силами', 'help': 'Лучше с помощью',
  'n_eb': 'Что дальше', 'n_h': 'Это 15 минут снаружи. <span class="hl">Полный аудит</span> покажет, что внутри',
  'n1': ('Где уходят клиенты', 'Пройду весь путь клиента от поиска до покупки, в том числе как отвечают на звонок и заявку. Покажу, где люди уходят и почему.'),
  'n1c': ('поиск', 'сайт', 'звонок', 'покупка'),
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
  'lead': 'Я пройшов шлях клієнта: знайшов вас у Google, зайшов на сайт і в соцмережі, почитав відгуки. Нижче коротко: що вже добре, де люди губляться і що я б виправив першим.',
  'role': 'стратегія розвитку бізнесу', 'sign': 'Підготував',
  'nav': ('Розбір', 'Рекомендації', 'Повний аудит', 'Кейси'),
  'site_cap': 'Ваш сайт на телефоні',
  'r_eb': 'Мої рекомендації', 'r_h': 'Що дасть <span class="hl">найбільше</span>',
  'r_sub': 'Це мої спостереження та ідеї, а не список завдань. Що з цього робити і коли, вирішуєте ви.',
  'mx_h': 'Ефект і зусилля', 'mx_q1': 'Швидко і з помітним ефектом', 'mx_q2': 'Більше зусиль, сильний ефект',
  'mx_y': 'ефект', 'mx_x': 'зусилля', 'mx_n': 'Номери на схемі збігаються з номерами карток.',
  'seen': 'Що я помітив', 'idea': 'Що можна зробити', 'gives': 'Що це дає', 'effort': 'Зусилля',
  'f_sub': 'Я пройду весь шлях вашого клієнта, зокрема дзвінок і відповідь на заявку, порівняю вас із 3-5 схожими бізнесами поруч і запропоную 2-3 варіанти стратегії: від простого до розширеного.',
  'ex_tag': 'приклад формату',
  'a': (('Карта шляху клієнта', '8 кроків від пошуку до повторної покупки'), ('Ви і конкуренти', '3-5 схожих бізнесів поруч'), ('Стратегія', '2-3 варіанти: кроки й терміни на кожному')),
  'b1': ('Шлях клієнта повністю', '{n} з {m} кроків я вже перевірив'),
  'b_next': ('Дзвінок', 'Відповідь на заявку', 'Покупка', 'Повторна покупка'),
  'b2': ('Ви і конкуренти', 'у повному аудиті: 3-5 схожих бізнесів поруч'), 'b_rival': 'Конкурент {n}',
  'b3': ('Стратегія під ваш бізнес', 'варіант обираєте ви'),
  'b_lv': (('Старт', 'Найпотрібніше, щоб не втрачати тих, хто вже шукає вас'), ('Ріст', 'Більше заявок і повторних покупок'), ('Система', 'Усе пов’язано: реклама, заявки і база постійних клієнтів')),
  'cs_h': 'Як це спрацювало в інших', 'cs_more': 'Дивитися кейс',
  'cases': (('th-2', 'Продажі', 'Продавець плівки', 'Заявок на місяць: з 15-20 до 70-80, приблизно'), ('th-1', 'Виробництво', 'Ковбасний цех', 'Своя платформа замість паперу'), ('th-4', 'Воронка продажів', 'Startup Magic', 'Близько $6,7 продажів на $1 реклами')),
  'steps3': (('Шлях клієнта повністю', 'зокрема дзвінок і відповідь на заявку'), ('3-5 конкурентів', 'що в них працює і що взяти собі'), ('Стратегія у 2-3 варіантах', 'від простого до розширеного, обираєте ви')),
  'ab_eb': 'Хто підготував розбір', 'ab_role': 'Стратегія розвитку бізнесу · 7+ років у маркетингу',
  'ab_p': ('За 7 років у маркетингу я побудував десятки систем продажів для різних сфер: від e-commerce до онлайн-шкіл, в Україні, Грузії, Єгипті, США та Канаді.', 'Дивлюся на бізнес очима клієнта і пропоную прості кроки, які приносять заявки. Що впроваджувати, вирішуєте ви.'),
  'ab_btn': 'Кейси і докладніше про роботу',
  'cta': 'Отримати повний аудит', 'wa': 'Написати у WhatsApp', 'pdf': 'Завантажити PDF',
  'ph_src': 'фото: {src}',
  'snd_hint': 'Натисніть, щоб увімкнути звук', 'snd_on': 'Увімкнути звук', 'snd_off': 'Вимкнути звук',
  'v_print': 'Відеозвернення: в онлайн-версії',
  'j_h': 'Шлях клієнта до вас', 'j_ok': 'працює', 'j_bad': 'тут втрачаєте', 'j_more': 'Дивитися розбір',
  'k_eb': 'Головне за 30 секунд', 'k_h': 'Шлях клієнта: <span class="hl">де він губиться</span>',
  'k_sub': 'Натисніть на крок, щоб відкрити подробиці.',
  'st': {'ok': 'Сильна сторона', 'up': 'Можна посилити', 'risk': 'Є ризик', 'bad': 'Втрачаєте клієнтів'},
  'checked': 'Що я перевірив', 'works': 'Працює', 'hurts': 'Заважає',
  'r_of': '{good} з {total}', 'r_ring': 'оцінок за рік на 4-5★',
  'r_cap': 'За відгуками в Google за 12 місяців: {total} оцінок, {text_n} з них з текстом.',
  'good_t': 'Добре: за що хвалять', 'bad_t': 'Погано: на що скаржаться',
  'up_t': 'Що посилити', 'fix_t': 'Над чим попрацювати', 'rev': ('відгук', 'відгуки', 'відгуків'),
  'p_eb': 'План на 2 тижні', 'p_h': 'З чого почати: <span class="hl">по тижнях</span>',
  'week': 'Тиждень', 'self': 'Своїми силами', 'help': 'Краще з допомогою',
  'n_eb': 'Що далі', 'n_h': 'Це 15 хвилин ззовні. <span class="hl">Повний аудит</span> покаже, що всередині',
  'n1': ('Де йдуть клієнти', 'Пройду весь шлях клієнта від пошуку до покупки, зокрема як відповідають на дзвінок і заявку. Покажу, де люди йдуть і чому.'),
  'n1c': ('пошук', 'сайт', 'дзвінок', 'покупка'),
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
 'mute': f'<svg class="i-mute" viewBox="0 0 24 24" {_S}><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
 'vol': f'<svg class="i-vol" viewBox="0 0 24 24" {_S}><path d="M11 5 6 9H3v6h3l5 4z"/><path class="w1" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M18.6 5.4a9.5 9.5 0 0 1 0 13.2"/></svg>',
 'play': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
 'lock': f'<svg viewBox="0 0 24 24" {_S}><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
 'repeat': f'<svg viewBox="0 0 24 24" {_S}><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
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


def ul(items, cls=''):
    lis = ''.join(f'<li{bc(b)}>{s}</li>' for s, b in (txt(x) for x in items))
    return f'<ul class="{cls}">{lis}</ul>' if cls else f'<ul>{lis}</ul>'


def hero_journey(chans, d, t):
    if not chans:
        return ''
    nodes = ''
    for i, c in enumerate(chans):
        good = c.get('status') in ('ok', 'up')
        nodes += (f'<a class="jn {"j-ok" if good else "j-bad"}" href="#razbor" data-go="{i}">'
                  f'<span class="jn-ic">{I.get(c.get("icon"), I["site"])}</span><b>{e(c["title"])}</b></a>')
    line = f'<p class="jr-line">{e(d["hero_line"])}</p>' if d.get('hero_line') else ''
    return (f'<div class="jr rv" data-d="150"><div class="jr-h"><span>{t["j_h"]}</span>'
            f'<span class="jr-leg"><i class="l-ok"></i>{t["j_ok"]}<i class="l-bad"></i>{t["j_bad"]}</span></div>'
            f'<div class="jr-row">{nodes}</div>{line}'
            f'<a class="jr-more" href="#razbor">{t["j_more"]}{I["arrow"]}</a></div>')


def hero_photo(d, t):
    """Right side of the hero: a photo of their place (shop, counter, storefront) with a quiet caption."""
    p = d['hero_photo']
    pos = f' style="object-position:{e(p["pos"])}"' if p.get('pos') else ''
    src = f'<span class="hp-src">{e(t["ph_src"].format(src=p["src"]))}</span>' if p.get('src') else ''
    place = f'<i>{e(p["place"])}</i>' if p.get('place') else ''
    return (f'<figure class="hp rv" data-d="150"><div class="hp-img"><img src="{e(p["file"])}" alt="{e(d["business"])}"{pos}></div>'
            f'<figcaption><span class="hp-pin">{I["pin"]}</span><span class="hp-t"><b>{e(d["business"])}</b>{place}</span>{src}</figcaption></figure>')


def hero_video(d, t):
    """Right side of the hero: Alex's (or Tania's) video in a phone frame, muted autoplay, subtitles,
    a hint to turn the sound on. Alone on the right (Alex, Dec 10: no photo behind it, phone straight).
    The PDF never shows the video: print uses the no-video variant (hero_photo) instead."""
    v = d['hero_video']
    subs = json.dumps(v.get('subs', []), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    who = v.get('who', NAME)
    return (f'<div class="hv rv no-print" data-d="150">'
            f'<div class="hv-phone"><video class="hv-v" muted playsinline loop preload="auto" poster="{e(v["poster"])}">'
            f'<source src="{e(v["file"])}" type="video/mp4"></video>'
            f'<div class="hv-top"><div class="hv-bar"><i></i></div><div class="hv-who"><img src="/audit/_a/alex.webp" alt=""><span><b>{e(who)}</b>Craft Lions</span></div></div>'
            f'<div class="hv-subs" aria-hidden="true"></div>'
            f'<button class="hv-snd" type="button" data-on="{e(t["snd_on"])}" data-off="{e(t["snd_off"])}" aria-label="{e(t["snd_on"])}">'
            f'<span class="hv-ic">{I["mute"]}{I["vol"]}</span><span class="hv-tx">{t["snd_hint"]}</span></button>'
            f'<div class="hv-print"><span>{I["play"]}</span>{t["v_print"]}</div>'
            f'<script type="application/json" class="hv-data">{subs}</script></div></div>')


def hero_site(d, t):
    """No-video hero, variant "site": their own site in the same phone frame as the video (Alex, Dec 23:
    the owner should see "that's mine" at once)."""
    h = d.get('hero_site') or {}
    y = f' style="--hs-y:{e(h["scroll"])}"' if h.get('scroll') else ''
    return (f'<div class="hs rv" data-d="150"><div class="hs-phone"><img src="{e(h.get("file", "img/site-phone.jpg"))}" alt="{e(d["business"])}"{y}></div>'
            f'<span class="hs-cap">{I["site"]}<span>{t["site_cap"]}: <b>{e(h.get("label", ""))}</b></span></span></div>')


def alt_mode(d):
    """The no-video first screen: photo (their place on the right), site (their site in a phone) or
    cover (their photo as the background of the whole first screen). Also used for every PDF."""
    # Alex chose cover (Dec 23); use hero_alt "photo" when the business has no good wide photo
    m = d.get('hero_alt') or ('cover' if d.get('hero_photo') else 'site')
    if m in ('photo', 'cover') and not d.get('hero_photo'):
        m = 'site'
    return m


def hero_mode(d):
    """video = personal/common video on the right; otherwise the no-video variant (alt_mode)."""
    if d.get('hero_video') and not d.get('no_video'):
        return 'video'
    return alt_mode(d)


def hero_right(d, chans, t):
    m = hero_mode(d)
    if m == 'video':
        # the PDF shows the no-video variant instead of the video
        alt = alt_mode(d)
        alt_html = hero_site(d, t) if alt == 'site' else hero_photo(d, t)
        return hero_video(d, t) + alt_html.replace('class="hs rv', 'class="hs rv print-only', 1).replace('class="hp rv', 'class="hp rv print-only', 1)
    if m == 'photo':
        return hero_photo(d, t)
    if m == 'site':
        return hero_site(d, t)
    return ''


def hero_cover(d, t):
    """Variant "cover": their photo fills the first screen, darkened on the left for the text."""
    if hero_mode(d) != 'cover':
        return '', ''
    p = d['hero_photo']
    pos = f' style="object-position:{e(p["pos"])}"' if p.get('pos') else ''
    place = f' · {e(p["place"])}' if p.get('place') else ''
    src = f' · {e(t["ph_src"].format(src=p["src"]))}' if p.get('src') else ''
    return (f'<div class="hbg" aria-hidden="true"><img src="{e(p["file"])}" alt=""{pos}></div>',
            f'<span class="cover-cap">{I["pin"]}{e(d["business"])}{place}{src}</span>')


def recs_html(d, t):
    """My recommendations (Alex, Dec 23): no weeks and no instructions; what I noticed, what could be done,
    what it gives, plus one effect/effort scheme. The owner decides."""
    recs = d.get('recs')
    if not recs:  # older audits: build from the plan by weeks
        recs = [{'t': x['t'], 'idea': x.get('d', ''), 'eff': x.get('eff', ''), 'by': x.get('by'),
                 'effort': 2 if x.get('who') == 'help' else 1, 'impact': 2} for wk in d.get('plan', []) for x in wk['items']]
    pos = {1: 17, 2: 50, 3: 83}
    keys = [(int(r.get('effort', 1)), int(r.get('impact', 2))) for r in recs]
    seen_at = {}
    dots, cards = '', ''
    for n, r in enumerate(recs, 1):
        ef, im = keys[n - 1]
        k = (ef, im)
        shift = seen_at.get(k, 0)
        seen_at[k] = shift + 1
        x = pos[ef] + (shift - (keys.count(k) - 1) / 2) * 14  # spread dots that share a cell
        dots += f'<span class="mx-d" style="--x:{x:.0f}%;--y:{pos[im]}%" title="{e(r["t"])}">{n}</span>'
        rows = ''
        if r.get('seen'):
            rows += f'<div><dt>{t["seen"]}</dt><dd>{e(r["seen"])}</dd></div>'
        if r.get('idea'):
            rows += f'<div><dt>{t["idea"]}</dt><dd>{e(r["idea"])}</dd></div>'
        if r.get('eff'):
            rows += f'<div><dt>{t["gives"]}</dt><dd class="eff">{I["arrow"]}<span>{e(r["eff"])}</span></dd></div>'
        meter = ''.join(f'<i class="{"on" if j < ef else ""}"></i>' for j in range(3))
        cards += (f'<article class="card rc rv" data-d="{(n - 1) % 2 * 100}"><div class="rc-h"><span class="rc-n">{n}</span><h3{bc(r.get("by"))}>{e(r["t"])}</h3></div>'
                  f'<dl>{rows}</dl><div class="rc-f"><span>{t["effort"]}</span>{meter}</div></article>')
    mx = (f'<aside class="card mx rv"><div class="mx-h">{t["mx_h"]}</div><div class="mx-grid">'
          f'<span class="mx-q q1">{t["mx_q1"]}</span><span class="mx-q q2">{t["mx_q2"]}</span>'
          f'<span class="mx-y">{t["mx_y"]} →</span><span class="mx-x">{t["mx_x"]} →</span>{dots}</div>'
          f'<p class="mx-n">{t["mx_n"]}</p></aside>')
    return f'<div class="rx">{mx}<div class="rcards">{cards}</div></div>'


def cases_html(t, mini=False):
    out = ''
    for img, kind, name, res in t['cases']:
        if mini:
            out += (f'<a class="cs-mini" href="{CONTACT["cases"]}" target="_blank" rel="noopener"><img src="/audit/_a/cases/{img}.webp" alt="">'
                    f'<span><b>{e(name)}</b><small>{e(res)}</small></span></a>')
        else:
            out += (f'<a class="cs rv" href="{CONTACT["cases"]}" target="_blank" rel="noopener"><img src="/audit/_a/cases/{img}.webp" alt="">'
                    f'<span class="cs-b"><em>{e(kind)}</em><b>{e(name)}</b><span>{e(res)}</span><u>{t["cs_more"]} →</u></span></a>')
    return out


def full_html(d, t, chans):
    """The last screen. Variants (Alex asked to see 3, Dec 23): a = preview of the full report,
    b = continuation of their own audit, c = cases from craftlions.ca/strategy."""
    v = d.get('full', 'b')
    if v == 'a':
        names = t['a']
        page1 = ('<div class="pv-map">' + ''.join(f'<span class="{"x" if j in (4, 5) else ""}">{j + 1}</span>' for j in range(8)) + '</div>'
                 '<span class="sk w8"></span><span class="sk w6"></span><span class="sk w8"></span><span class="sk w4"></span>')
        rows = ''.join(f'<tr class="{"me" if j == 1 else ""}"><td>{"" if j == 0 else (e(d["business"]) if j == 1 else "████████")}</td><td>{"Google" if j == 0 else "████"}</td><td>{"www" if j == 0 else "███"}</td><td>{"★" if j == 0 else "███"}</td></tr>' for j in range(6))
        page2 = f'<table class="pv-t">{rows}</table><span class="sk w8"></span><span class="sk w6"></span>'
        page3 = '<div class="pv-lv">' + ''.join(f'<div><b>{e(x[0])}</b><span class="sk w8"></span><span class="sk w6"></span><span class="sk w8"></span><span class="sk w4"></span></div>' for x in t['b_lv']) + '</div><span class="sk w8"></span><span class="sk w6"></span>'
        pages = ''.join(f'<div class="pv-p"><div class="pv-h"><span>{j + 1:02d}</span><span class="ex-tag">{t["ex_tag"]}</span></div><h4>{e(names[j][0])}</h4><div class="blur">{body}</div></div>'
                        for j, body in enumerate((page1, page2, page3)))
        cap = ''.join(f'<span><i>{j + 1:02d}</i>{e(x[0])}: {e(x[1])}</span>' for j, x in enumerate(names))
        return f'<div class="fx pv-w"><div class="pv">{pages}</div><div class="pv-cap">{cap}</div></div>'
    if v == 'c':
        steps = ''.join(f'<div><i>{j + 1:02d}</i><span><b>{e(a)}</b>{e(b)}</span></div>' for j, (a, b) in enumerate(t['steps3']))
        return f'<div class="fx"><div class="cs3">{cases_html(t)}</div><div class="steps3">{steps}</div></div>'
    # b: their own audit, continued
    done = ''.join(f'<span class="p8 done"><i>{I.get(c.get("icon"), I["site"])}</i>{e(c["title"])}</span>' for c in chans)
    nxt = ''.join(f'<span class="p8 todo"><i>{I[ic]}</i>{e(x)}</span>' for x, ic in zip(t['b_next'], ('phone', 'msg', 'cart', 'repeat')))
    n, m = len(chans), len(chans) + len(t['b_next'])
    cmp = d.get('compare') or {}
    cols = cmp.get('cols', [])
    head = '<tr><th></th>' + ''.join(f'<th>{e(c)}</th>' for c in cols) + '</tr>'
    me = cmp.get('me', [])
    me_row = f'<tr class="me"><td>{e(d["business"])}</td>' + ''.join(f'<td class="{e(x[0])}">{e(x[1])}</td>' for x in me) + '</tr>'
    rivals = ''.join(f'<tr class="lk"><td><span class="lock">{I["lock"]}</span> {t["b_rival"].format(n=j)}</td>' + ''.join('<td><span class="blur">████</span></td>' for _ in cols) + '</tr>' for j in (1, 2, 3))
    lv = ''.join(f'<div class="lv3"><b>{e(a)}</b><p>{e(b)}</p><span class="sk w8 blur"></span><span class="sk w6 blur"></span></div>' for a, b in t['b_lv'])
    return (f'<div class="fx cx">'
            f'<div class="cx-row rv"><div class="cx-h"><em>01</em><b>{t["b1"][0]}</b><small>{t["b1"][1].format(n=n, m=m)}</small></div><div class="path8">{done}{nxt}</div></div>'
            f'<div class="cx-row rv"><div class="cx-h"><em>02</em><b>{t["b2"][0]}</b><small>{t["b2"][1]}</small></div><table class="cmp">{head}{me_row}{rivals}</table></div>'
            f'<div class="cx-row rv"><div class="cx-h"><em>03</em><b>{t["b3"][0]}</b><small>{t["b3"][1]}</small></div><div class="lvls3">{lv}</div></div>'
            f'<div class="cs-strip rv"><span>{t["cs_h"]}:</span>{cases_html(t, mini=True)}</div>'
            f'</div>')


def about_html(t):
    first, last = NAME.split(' ', 1)
    return (f'<section class="about" id="about"><div class="wrap">'
            f'<div class="sec-head rv"><span class="eyebrow">{t["ab_eb"]}</span><h2>{first} <span class="hl">{last}</span></h2><span class="ab-role">{t["ab_role"]}</span></div>'
            f'<div class="ab rv"><div class="ab-ph"><img src="/audit/_a/alex-ab.jpg" alt="{NAME}" loading="lazy"></div>'
            f'<div class="card ab-c"><p>{t["ab_p"][0]}</p><p>{t["ab_p"][1]}</p>'
            f'<a class="btn btn-grad" href="{CONTACT["strategy"]}" target="_blank" rel="noopener">{t["ab_btn"]}{I["arrow"]}</a></div></div>'
            f'</div></section>')


def step_tab(c, i, t):
    st = c.get('status', 'ok')
    v, by = txt(c.get('verdict', ''))
    on = ' on' if i == 0 else ''
    return (f'<button class="tab s-{st}{on}" type="button" role="tab" aria-selected="{"true" if i == 0 else "false"}" data-tab="{i}">'
            f'<span class="tb-n">{i + 1:02d}</span><span class="tb-ic">{I.get(c.get("icon"), I["site"])}</span>'
            f'<span class="tb-step">{e(c.get("step", ""))}</span><span class="tb-t">{e(c["title"])}</span>'
            f'<span class="chip-s">{t["st"][st]}</span><span class="tb-v{" by-claude" if by == "claude" else ""}">{v}</span></button>')


def panel_head(c, t):
    url = c.get('url')
    link = ''
    if url:
        label = c.get('url_label') or url.replace('https://', '').replace('http://', '').replace('www.', '').rstrip('/')
        link = f'<a class="p-link" href="{e(url)}" target="_blank" rel="noopener">{e(label)}</a>'
    st = c.get('status', 'ok')
    return (f'<div class="pc-h"><span class="pc-ic">{I.get(c.get("icon"), I["site"])}</span><b>{e(c["title"])}</b>{link}'
            f'<span class="chip-s s-{st}">{t["st"][st]}</span></div>')


def highlight(h):
    if not h:
        return ''
    cells = ''.join(f'<div class="ki{" x" if x.get("x") else ""}"><span class="ki-ic">{I.get(x["i"], I["ok"])}</span><small>{e(x.get("l", ""))}</small></div>' for x in h.get('icons', []))
    t_, by = txt(h.get('text', ''))
    return (f'<div class="pc-hl t-{h.get("tone", "bad")}"><b class="hl-big">{e(h.get("big", ""))}</b>'
            f'<div class="k-icons">{cells}</div><p{bc(by)}>{t_}</p></div>')


def channel_panel(c, i, t):
    shots = c.get('shots', [])
    kinds = {s.get('kind', 'desk') for s in shots}
    combo = 'combo' if kinds == {'desk', 'phone'} else ('solo-phone' if kinds == {'phone'} else 'solo')
    vis = ''.join(shot_html(s, 'p-' + s.get('kind', 'desk')) for s in shots)
    checks = ''
    for x in c.get('checks', []):
        t_, by = txt(x)
        y = 'y' if x.get('ok') else 'n'
        checks += f'<li{bc(by, y)}>{I["ok"] if x.get("ok") else I["no"]}<span>{t_}</span></li>'
    groups = ''
    for key, cls in (('works', 'g-ok'), ('hurts', 'g-bad')):
        if c.get(key):
            groups += f'<div class="grp {cls}"><h4>{t[key]}</h4>{ul(c[key])}</div>'
    date_ = f'<span>{e(c.get("checked", ""))}</span>' if c.get('checked') else ''
    on = ' on' if i == 0 else ''
    return (f'<div class="panel-c{on}" role="tabpanel" data-panel="{i}">{panel_head(c, t)}{highlight(c.get("hl"))}'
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


def reviews_panel(c, i, t):
    r = c['summary']
    pct = round(r['good'] / r['total'] * 100)
    inner = f'<b data-count="{pct}">{pct}</b><small>%</small>'
    dist = ''
    if r.get('dist'):
        mx = max(x['n'] for x in r['dist']) or 1
        dist = '<div class="k-dist">' + ''.join(
            f'<div class="kd{" hot" if x.get("hl") else ""}"><span>{e(x["l"])}</span><i><b style="--w:{round(x["n"] / mx * 100)}%"></b></i><em>{x["n"]}</em></div>'
            for x in r['dist']) + '</div>'
    top = (f'<div class="rv-top"><div class="rv-ring">{ring(pct, 128, 11, tone(pct), inner)}'
           f'<p><b>{t["r_of"].format(good=r["good"], total=r["total"])}</b> {t["r_ring"]}</p></div>{dist}'
           f'<p class="rv-cap">{t["r_cap"].format(total=r["total"], text_n=r["text_n"])}</p></div>')

    def col(kind, title, icon, items, shots):
        sh = ''.join(f'<img class="rv-shot" src="{e(s)}" alt="" loading="lazy">' for s in shots)
        return f'<div class="rv-col c-{kind}"><h4>{I[icon]}{title}</h4>{bars(items, kind, t)}<div class="rv-shots">{sh}</div></div>'
    cols = ('<div class="rv-cols">' + col('ok', t['good_t'], 'heart', c['praise'], c.get('praise_shots', []))
            + col('bad', t['bad_t'], 'alert', c['complain'], c.get('complain_shots', [])) + '</div>')
    act = (f'<div class="rv-act"><div class="ra a-up"><h4>{I["zap"]}{t["up_t"]}</h4>{ul(c.get("strengthen", []))}</div>'
           f'<div class="ra a-fix"><h4>{I["reply"]}{t["fix_t"]}</h4>{ul(c.get("fix", []))}</div></div>')
    on = ' on' if i == 0 else ''
    return f'<div class="panel-c rvp{on}" role="tabpanel" data-panel="{i}">{panel_head(c, t)}{top}{cols}{act}</div>'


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


def build(data_path, review=False, overrides=None):
    d = json.load(open(data_path, encoding='utf-8'))
    d.update(overrides or {})
    L = d.get('lang', 'ru')
    t = {**T[L], **d.get('text', {})}
    slug = d['slug']
    out_dir = os.path.join(PUB, slug)
    os.makedirs(out_dir, exist_ok=True)
    data_dir = os.path.dirname(os.path.abspath(data_path))

    # copy every screenshot the page references
    # the video files go out only when the page really shows the video
    raw = json.dumps(d if hero_mode(d) == 'video' else {k: v for k, v in d.items() if k != 'hero_video'}, ensure_ascii=False)
    shots = os.path.join(data_dir, 'shots')
    if os.path.isdir(shots):
        for fn in os.listdir(shots):
            if f'"img/{fn}"' in raw:
                os.makedirs(os.path.join(out_dir, 'img'), exist_ok=True)
                shutil.copy2(os.path.join(shots, fn), os.path.join(out_dir, 'img', fn))

    biz = e(d['business'])
    dt = fmt_date(d['date'], t)
    pdf_name = d.get('pdf', f"craft-lions-audit-{slug.rsplit('-', 1)[0]}.pdf")
    chans = d.get('channels', [])
    tabs = ''.join(step_tab(c, i, t) for i, c in enumerate(chans))
    panels = ''.join((reviews_panel if c.get('kind') == 'reviews' else channel_panel)(c, i, t) for i, c in enumerate(chans))
    hooks = ''
    if review and d.get('hooks'):
        hooks = '<div class="hooks"><b>Зацепки для звонка (видишь только ты)</b><ul>' + ''.join(f'<li>{e(h)}</li>' for h in d['hooks']) + '</ul></div>'
    banner = '<div class="rev-banner">Черновик для Алекса, клиент его не видит. Метка <b>Claude</b> = пункт добавил Claude: оставь или убери.</div>' if review else ''
    lead = e(d.get('lead') or t['lead'])
    sub = e(d.get('sub') or t['sub'])
    btns = (f'<a class="btn btn-beam" href="{CONTACT["calendly"]}" target="_blank" rel="noopener"><span>{t["cta"]}</span>{I["arrow"]}</a>'
            f'<a class="btn btn-glass" href="{CONTACT["whatsapp"]}" target="_blank" rel="noopener">{I["wa"]}{t["wa"]}</a>')
    mode = hero_mode(d)
    cover_bg, cover_cap = hero_cover(d, t)
    nav = t['nav']
    navh = (f'<nav class="tnav"><a href="#razbor">{nav[0]}</a><a href="#recs">{nav[1]}</a><a href="#full">{nav[2]}</a>'
            f'<a class="out" href="{CONTACT["cases"]}" target="_blank" rel="noopener">{nav[3]}</a></nav>')
    sign = f'<p class="sign">{t["sign"]} <b>{NAME}</b> · Craft Lions · {t["role"]}</p>'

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
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300..800&family=Playfair+Display:ital,wght@1,500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/audit/_a/audit.css?v=7">
</head>
<body>
{banner}
<header class="hero dark" id="top">
 <div class="hcard{' cover' if mode == 'cover' else ''}">
  {cover_bg}
  <div class="wrap">
    <div class="topbar"><a class="brand" href="{CONTACT['strategy']}" target="_blank" rel="noopener"><img src="/audit/_a/mark.png" alt=""><span>CRAFT<i>LIONS</i></span></a>{navh}<span class="tag"><span class="tk">{t['kind']} · </span>{dt}</span></div>
    <div class="hero-grid hm-{mode}">
      <div class="rv">
        <span class="eyebrow">{t['kind']} {t['for']}</span>
        <h1>{biz}<span class="h1-sub">{sub}</span></h1>
        <p class="lead">{lead}</p>
        {sign}
        <div class="ctas">{btns}</div>
        <a class="pdf-link no-print" href="/audit/{slug}/{pdf_name}" download>{I['dl']}{t['pdf']}</a>
      </div>
      {hero_right(d, chans, t)}
    </div>
  </div>
  {cover_cap}
 </div>
</header>
{hooks}
<main>
  <section class="sec" id="razbor"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['k_eb']}</span><h2>{t['k_h']}</h2><p class="no-print">{t['k_sub']}</p></div>
    <div class="abox rv">
      <div class="tabs n{len(chans)}" role="tablist">{tabs}</div>
      <div class="panels card">{panels}</div>
    </div>
  </div></section>
  <section class="sec plan-sec" id="recs"><div class="wrap">
    <div class="sec-head rv"><span class="eyebrow">{t['r_eb']}</span><h2>{t['r_h']}</h2><p>{t['r_sub']}</p></div>
    {recs_html(d, t)}
  </div></section>
  <section class="full" id="full"><div class="fcard dark"><div class="wrap">
    <div class="rv"><span class="eyebrow">{t['n_eb']}</span><h2>{t['n_h']}</h2><p class="f-sub">{t['f_sub']}</p></div>
    {full_html(d, t, chans)}
    <div class="ctas rv">{btns}</div>
    <div class="contacts rv"><a href="{CONTACT['telegram']}" target="_blank" rel="noopener">{I['tg']}{CONTACT['telegram_label']}</a><a href="{CONTACT['phone']}">{I['phone']}{CONTACT['phone_label']}</a><a href="{CONTACT['strategy']}" target="_blank" rel="noopener">{I['web']}craftlions.ca/strategy</a></div>
  </div></div></section>
  {about_html(t)}
</main>
<footer class="foot"><div class="wrap"><span class="brand sm"><img src="/audit/_a/mark.png" alt=""><span>CRAFT<i>LIONS</i></span></span><span class="foot-l"><a href="{CONTACT['strategy']}" target="_blank" rel="noopener">craftlions.ca/strategy</a><a href="{CONTACT['telegram']}" target="_blank" rel="noopener">Telegram</a><a href="{CONTACT['phone']}">{CONTACT['phone_label']}</a><span>© {d['date'][:4]} Craft Lions</span></span></div></footer>
<script src="/audit/_a/audit.js?v=7" defer></script>
</body>
</html>
'''
    # absolute image paths: the page is served at /audit/<slug> without a trailing slash
    page = page.replace('src="img/', f'src="/audit/{slug}/img/').replace('poster="img/', f'poster="/audit/{slug}/img/')
    fn = 'review.html' if review else 'index.html'
    with open(os.path.join(out_dir, fn), 'w', encoding='utf-8') as f:
        f.write(page)
    return os.path.join(out_dir, fn), pdf_name


if __name__ == '__main__':
    sets = {}
    for i, a in enumerate(sys.argv):
        if a == '--set':
            k, v = sys.argv[i + 1].split('=', 1)
            sets[k] = {'true': True, 'false': False}.get(v, v)
    p, pdf = build(sys.argv[1], '--review' in sys.argv, sets)
    print(p, pdf)
