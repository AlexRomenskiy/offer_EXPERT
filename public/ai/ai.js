(function () {
  // craftlions.ca/ai: language switch (UA in the HTML, RU and EN here), Alex's Calendly, lead form.
  var CALENDLY_URL = 'https://calendly.com/alex-romenskii/craft-lions';
  var TG = 'https://t.me/alexander_romenskyi';
  var WA = 'https://wa.me/17782514673';

  var T = {
    ru: {
      title: 'Внедрение AI в бизнес · Victoria и Vancouver | Craft Lions',
      desc: 'Разбираю, как работает ваш бизнес, и внедряю AI и автоматизации там, где они экономят время и деньги. На украинском, русском и английском. Алекс, Craft Lions, Victoria, BC.',
      navHow: 'Как работаем', navCases: 'Кейсы', navPrices: 'Цены', navFaq: 'Вопросы', navBook: 'Записаться',
      heroEyebrow: 'Внедрение AI в бизнес',
      h1a: 'Найдём, где бизнес теряет время',
      h1b: 'и передадим это AI',
      heroLead: 'Я Алекс. Сначала разбираю, как работает ваш бизнес сегодня. Потом внедряю AI и автоматизации там, где они действительно экономят часы и деньги.',
      chip1: 'Учёт и CRM', chip2: 'Заявки и клиенты', chip3: 'Документы', chip4: 'Отчёты владельцу',
      heroGift: 'Первые 2 разбора бесплатно за видеоотзыв',
      heroCta: 'Записаться на 20 минут', heroCases: 'Посмотреть кейсы',
      heroName: 'Алекс Роменский',
      planAria: 'Пример плана после разбора',
      planT: 'План после разбора', planS: 'Пример для сервисного бизнеса',
      p1: 'Заявки', p1a: 'отвечают, когда дойдут руки', p1b: 'клиент сразу получает ответ, заявка в списке',
      p2: 'Оплаты', p2a: 'разносят по счетам вручную', p2b: 'разносятся сами, долги видны сразу',
      p3: 'Отчёт владельцу', p3a: 'собирают в конце месяца', p3b: 'главные цифры каждый день на телефоне',
      p4: 'Напоминания клиентам', p4a: 'кто-то должен не забыть', p4b: 'уходят сами, в нужный день',
      planF: 'Цену и срок каждого шага вы знаете до старта',
      howEyebrow: 'Как работаем', howH1: 'Три шага', howH2: 'без лишних трат',
      howSub: 'Сначала разбираемся, потом считаем, и только тогда внедряем. Вы платите за то, что даёт результат.',
      s1tag: '20 мин · бесплатно', s1h: 'Знакомство',
      s1p: 'Рассказываете, чем занимаетесь и что отнимает больше всего времени. Я говорю, могу ли помочь. Если нет, скажу честно.',
      s2tag: '60-90 мин + план', s2h: 'AI-разбор точки А',
      s2p: 'Смотрю, как у вас движутся заявки, документы, деньги и отчёты. За 5 рабочих дней даю план: 3-5 задач, что даёт каждая, цена и порядок.',
      s3tag: 'фиксированная цена', s3h: 'Внедрение',
      s3p: 'Настраиваю, тестирую на ваших данных, обучаю команду. 14 дней поддержки после запуска включены.',
      howRule: 'Внедряю только то, чем люди действительно будут пользоваться.',
      tEyebrow: 'Что можно передать AI', tH1: 'Рутина, которая съедает часы', tH2: 'каждую неделю',
      t1h: 'Заявки и ответы', t1p: 'Клиент сразу получает ответ, заявка попадает в список, вы видите её на телефоне.',
      t2h: 'Документы', t2p: 'Накладные, счета, договоры: AI читает, заполняет и проверяет.',
      t3h: 'Учёт и CRM', t3p: 'Простая система вместо таблиц и тетрадей: склад, продажи, оплаты, долги.',
      t4h: 'Отчёты владельцу', t4p: 'Главные цифры бизнеса каждый день, без ручного сведения.',
      t5h: 'Напоминания', t5p: 'Клиентам о визите и оплате, команде о задачах. Никому не нужно помнить.',
      t6h: 'Сайты и лендинги', t6p: 'Страница, которая понятно объясняет ваше предложение и приводит заявки.',
      cEyebrow: 'Кейсы', cH1: 'Что я уже сделал', cH2: 'своими руками',
      cSub: 'Задача, что сделано и что это даёт бизнесу. Только реальные проекты.',
      lTask: 'Задача', lDone: 'Сделано', lGives: 'Что даёт',
      k1lbl: 'Производство · Украина · 28 сотрудников',
      k1h: 'Учёт для колбасного цеха вместо 1С',
      k1a: 'В 1С было сложно и долго. Владелец не видел реальной картины: себестоимость, долги, возвраты.',
      k1b: 'Простая система: закупки, рецептуры, продажи, возвраты, склад, касса и банк. Работает с телефона, каждую ночь делает резервную копию.',
      k1c: 'Себестоимость считается из рецептур сама. Оплаты и возвраты разносятся по накладным автоматически. Владелец в любой момент видит долг каждого клиента.',
      k1f1: 'видов продукции', k1f2: 'позиций сырья', k1f3: 'накладных в день',
      k1lt: 'Урок',
      k1l: 'Я сделал AI-сканер накладных, но бухгалтер им не пользовалась, и мы его отключили. Теперь сначала спрашиваю, чем люди действительно будут пользоваться.',
      mTitle: 'Монитор', mN1: 'Сегодня', mN2: 'Неделя', mN3: 'Месяц',
      m1: 'Продажи', m2: 'Оплаты', m3: 'Возвраты', m4: 'Долги клиентов',
      mPaid: 'оплачено', mRet: 'возврат зачтён', mDebt: 'долг',
      mNote: 'Интерфейс упрощён. Данные клиента не показываю.',
      k2lbl: 'Свой продукт · веб + Android',
      k2h: 'English Lions: приложение для английского с AI',
      k2a: 'Учить английский на живых видео, а не по учебнику, и говорить, а не только читать.',
      k2b: 'Уроки с YouTube с субтитрами и переводом, голосовой AI-преподаватель, разбор ошибок после разговора, повторение слов по интервалам, напоминания на телефон.',
      k2c: 'Показывает, что я могу собрать сложный AI-продукт: голос, разговор, анализ, мобильное приложение. Сделал для себя и сам в нём учусь.',
      k3lbl: 'Маркетинг · Craft Lions', k3h: 'Сайты, сделанные с AI',
      k3a: 'Сайт, который быстро объясняет предложение и превращает посетителей в заявки.',
      k3b: 'craftlions.ca: анимированные страницы, запись в календарь, заявки сразу в Telegram, юридические страницы под Канаду.',
      k3c: 'Страница появляется за дни, а не за месяцы. Эта страница сделана так же.',
      k4lbl: 'Автоматизации для клиентов', k4h: 'CRM, заявки и документы работают сами',
      a1h: 'Zoho CRM: минус 50%+ времени на админработу', a1p: 'Рутинные действия в CRM, которые делали руками, теперь выполняются автоматически.',
      a2h: 'Резюме за 15 секунд вместо 3 минут', a2p: 'AI разбирает резюме и заносит данные в систему (Microsoft 365).',
      a3h: 'Маршрутизация заявок: ROI 670%', a3p: 'Каждая заявка сама попадает к нужному человеку.',
      k4note: 'Имена клиентов не называю.',
      aboutAlt: 'Алекс Роменский',
      aEyebrow: 'Кто делает', aH: 'Алекс Роменский',
      aP: 'С 2019 года в маркетинге и автоматизации. Сейчас строю AI-системы для бизнеса: от учёта и CRM до голосовых помощников. Живу в Victoria, BC. Говорю на украинском, русском и английском.',
      prEyebrow: 'Цены · CAD + GST', prH1: 'Честные цены', prH2: 'для первых клиентов',
      prSub: 'Эти цены действуют для первых 5 клиентов. Кто соглашается на видеоотзыв, платит меньше.',
      pr1h: 'Знакомство', pr1a: 'Бесплатно', pr1s: '20 минут',
      pr1p: 'Телефон или Google Meet. Рассказываете о бизнесе, я говорю, могу ли помочь.',
      pr2badge: 'Первые 2 бесплатно', pr2h: 'AI-разбор точки А', pr2s: 'с видеоотзывом · $500 без него',
      pr2p: 'Первые 2 разбора бесплатны в обмен на видеоотзыв и разрешение показать кейс. Вы получаете план: 3-5 задач, что даёт каждая, цена и порядок.',
      pr2c: 'Цена разбора на 100% засчитывается во внедрение в течение 30 дней.',
      pr3h: 'Внедрение', pr3from: 'от', pr3s: 'фиксированная цена после разбора',
      pr3p: 'Вы знаете сумму до старта. Подписки на сервисы, если они нужны, оплачиваете напрямую, без моей наценки.',
      prNote: 'Видеоотзыв: 30-60 секунд на телефон о том, что изменилось. Без сценария.',
      fEyebrow: 'Вопросы', fH1: 'Перед тем', fH2: 'как записаться',
      fSub: 'Другой вопрос? Напишите мне в', fOr: 'или',
      q1: 'Мне нужно разбираться в AI?', a1: 'Нет. Вы рассказываете, как работает бизнес. Я подбираю инструменты, настраиваю и объясняю команде простыми словами.',
      q2: 'А если AI мне не нужен?', a2: 'Так тоже бывает. Тогда я скажу, что можно упростить без AI, или что сейчас ничего менять не стоит.',
      q3: 'Сколько времени занимает внедрение?', a3: 'Зависит от задачи. Простая автоматизация занимает несколько дней, своя система учёта несколько недель. Точный срок будет в плане после разбора.',
      q4: 'Что с моими данными?', a4: 'Я работаю только с тем доступом, который вы даёте, и вы можете забрать его в любой момент. В плане пишу, какие сервисы используются и где хранятся данные.',
      q5: 'Вы работаете только в Victoria?', a5: 'Нет. Работаю онлайн с бизнесами по всей BC и Канаде. Звонок и разбор проходят по телефону или в Google Meet.',
      cEy: 'Следующий шаг · 20 мин', callH1: 'Поговорим', callH2: '20 минут',
      callSub: 'Выберите время в календаре или оставьте заявку, и я сам вам напишу. Бесплатно и без обязательств.',
      r1: '20 минут', r2: 'Бесплатно', r3: 'Телефон или Google Meet',
      meName: 'Алекс', meRole: 'Разбирает и внедряет сам',
      msgrT: 'Удобнее в мессенджере?',
      tabCal: 'Выбрать время', tabForm: 'Оставить заявку',
      calT: '20 минут с Алексом', calS: 'Телефон или Google Meet · бесплатно',
      agT: 'На звонке обсудим', ag1: 'Как работает ваш бизнес сегодня', ag2: 'Что отнимает больше всего времени и денег', ag3: 'Поможет ли здесь AI и с чего начать',
      calWait: 'Загружаю календарь…', calOr: 'Или напишите в Telegram',
      calLang: 'Календарь на английском. Время показано в вашем часовом поясе.',
      fmT: 'Заявка Алексу', fmS: 'Напишу вам сам и договоримся о времени',
      fName: 'Имя', fContact: 'Телефон или Telegram', fContactPh: '+1 604 ... или @nick',
      fBiz: 'Ваш бизнес', fBizPh: 'Например, автосервис, клининг, кафе',
      fTask: 'Что отнимает больше всего времени?', fTaskPh: 'Пару слов своими словами',
      fLang: 'Язык разговора', fSend: 'Отправить заявку',
      consent: 'Ваши данные использую только для связи с вами. Сервисы записи могут хранить их в США. Записываясь или отправляя заявку, вы соглашаетесь с', and: 'и',
      fHome: 'Главная', stickyBook: 'Записаться · 20 мин',
      msgNeed: 'Напишите имя и телефон или Telegram.',
      msgSending: 'Отправляю…',
      msgOk: 'Спасибо! Заявка у меня. Напишу вам в ближайшее время.',
      msgErr: 'Не получилось отправить. Напишите мне в <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> или <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.',
      calSlow: 'Календарь долго грузится. Можно написать мне в Telegram или WhatsApp.',
      calFrame: 'Выберите время для 20-минутного звонка с Алексом'
    },
    en: {
      title: 'AI for your business · Victoria and Vancouver | Craft Lions',
      desc: 'I look at how your business runs and set up AI and automation where it saves time and money. In English, Ukrainian and Russian. Alex, Craft Lions, Victoria, BC.',
      navHow: 'How it works', navCases: 'Cases', navPrices: 'Prices', navFaq: 'FAQ', navBook: 'Book a call',
      heroEyebrow: 'AI for your business',
      h1a: 'Let\'s find where your business loses time',
      h1b: 'and hand it to AI',
      heroLead: 'I\'m Alex. First I look at how your business runs today. Then I set up AI and automation where it really saves hours and money.',
      chip1: 'Accounting and CRM', chip2: 'Leads and customers', chip3: 'Documents', chip4: 'Owner reports',
      heroGift: 'First 2 reviews free for a video testimonial',
      heroCta: 'Book a 20-min call', heroCases: 'See the cases',
      heroName: 'Alex Romenskyi',
      planAria: 'Example of a plan after the review',
      planT: 'Your plan after the review', planS: 'Example for a service business',
      p1: 'Leads', p1a: 'answered when someone has time', p1b: 'the customer gets a reply right away, the lead is on the list',
      p2: 'Payments', p2a: 'matched to invoices by hand', p2b: 'matched on their own, debts are clear at once',
      p3: 'Owner report', p3a: 'put together at month end', p3b: 'key numbers on your phone every day',
      p4: 'Customer reminders', p4a: 'someone has to remember', p4b: 'go out on their own, on the right day',
      planF: 'You know the price and time of each step before we start',
      howEyebrow: 'How it works', howH1: 'Three steps', howH2: 'no wasted money',
      howSub: 'First we look, then we count, and only then we build. You pay for what brings results.',
      s1tag: '20 min · free', s1h: 'Intro call',
      s1p: 'You tell me what you do and what takes the most time. I tell you if I can help. If I can\'t, I\'ll say so.',
      s2tag: '60-90 min + plan', s2h: 'AI review of where you are now',
      s2p: 'I look at how leads, documents, money and reports move in your business. Within 5 business days you get a plan: 3-5 tasks, what each one gives you, the price and the order.',
      s3tag: 'fixed price', s3h: 'Setup',
      s3p: 'I set it up, test it on your data and train your team. 14 days of support after launch are included.',
      howRule: 'I only set up what people will really use.',
      tEyebrow: 'What AI can take over', tH1: 'Routine that eats hours', tH2: 'every week',
      t1h: 'Leads and replies', t1p: 'The customer gets a reply right away, the lead goes on a list, you see it on your phone.',
      t2h: 'Documents', t2p: 'Invoices, bills, contracts: AI reads them, fills them in and checks them.',
      t3h: 'Accounting and CRM', t3p: 'A simple system instead of spreadsheets and notebooks: stock, sales, payments, debts.',
      t4h: 'Owner reports', t4p: 'Your key business numbers every day, with no manual work.',
      t5h: 'Reminders', t5p: 'To customers about visits and payments, to your team about tasks. Nobody has to remember.',
      t6h: 'Websites and landing pages', t6p: 'A page that explains your offer clearly and brings in leads.',
      cEyebrow: 'Cases', cH1: 'What I\'ve built', cH2: 'with my own hands',
      cSub: 'The task, what was done and what it gives the business. Real projects only.',
      lTask: 'Task', lDone: 'What I did', lGives: 'What it gives',
      k1lbl: 'Manufacturing · Ukraine · 28 staff',
      k1h: 'Accounting system for a sausage plant, instead of 1C',
      k1a: 'Their old accounting software (1C) was complex and slow. The owner couldn\'t see the real picture: costs, debts, returns.',
      k1b: 'A simple system for purchases, recipes, sales, returns, stock, cash and bank. Works on a phone and makes a backup every night.',
      k1c: 'Product cost is calculated from recipes on its own. Payments and returns are matched to invoices automatically. The owner sees each customer\'s debt at any moment.',
      k1f1: 'products', k1f2: 'raw materials', k1f3: 'invoices a day',
      k1lt: 'Lesson',
      k1l: 'I built an AI invoice scanner, but the accountant didn\'t use it, so we turned it off. Now I first ask what people will really use.',
      mTitle: 'Dashboard', mN1: 'Today', mN2: 'Week', mN3: 'Month',
      m1: 'Sales', m2: 'Payments', m3: 'Returns', m4: 'Customer debts',
      mPaid: 'paid', mRet: 'return applied', mDebt: 'debt',
      mNote: 'Simplified screen. I don\'t show client data.',
      k2lbl: 'My own product · web + Android',
      k2h: 'English Lions: an English learning app with AI',
      k2a: 'Learn English from real videos, not a textbook, and speak, not just read.',
      k2b: 'YouTube lessons with subtitles and translation, a voice AI teacher, a review of mistakes after each talk, spaced repetition for words, reminders on the phone.',
      k2c: 'It shows I can build a complex AI product: voice, conversation, analysis, a mobile app. I built it for myself and I learn with it.',
      k3lbl: 'Marketing · Craft Lions', k3h: 'Websites built with AI',
      k3a: 'A website that explains the offer fast and turns visitors into leads.',
      k3b: 'craftlions.ca: animated pages, calendar booking, leads straight to Telegram, legal pages for Canada.',
      k3c: 'A page goes live in days, not months. This page was built the same way.',
      k4lbl: 'Automation for clients', k4h: 'CRM, leads and documents that run on their own',
      a1h: 'Zoho CRM: 50%+ less admin time', a1p: 'Routine CRM steps that were done by hand now run automatically.',
      a2h: 'A resume in 15 seconds instead of 3 minutes', a2p: 'AI reads each resume and puts the data into the system (Microsoft 365).',
      a3h: 'Lead routing: 670% ROI', a3p: 'Every lead goes to the right person on its own.',
      k4note: 'I don\'t name clients.',
      aboutAlt: 'Alex Romenskyi',
      aEyebrow: 'Who does the work', aH: 'Alex Romenskyi',
      aP: 'In marketing and automation since 2019. Now I build AI systems for business: from accounting and CRM to voice assistants. I live in Victoria, BC. I speak English, Ukrainian and Russian.',
      prEyebrow: 'Prices · CAD + GST', prH1: 'Fair prices', prH2: 'for the first clients',
      prSub: 'These prices are for the first 5 clients. If you agree to a video testimonial, you pay less.',
      pr1h: 'Intro call', pr1a: 'Free', pr1s: '20 minutes',
      pr1p: 'Phone or Google Meet. You tell me about your business, I tell you if I can help.',
      pr2badge: 'First 2 free', pr2h: 'AI review', pr2s: 'with a video testimonial · $500 without',
      pr2p: 'The first 2 reviews are free in exchange for a video testimonial and permission to show the case. You get a plan: 3-5 tasks, what each one gives you, the price and the order.',
      pr2c: '100% of the review price goes toward the setup if you start within 30 days.',
      pr3h: 'Setup', pr3from: 'from', pr3s: 'fixed price after the review',
      pr3p: 'You know the total before we start. If you need any software subscriptions, you pay for them directly, with no markup from me.',
      prNote: 'Video testimonial: 30-60 seconds on your phone about what changed. No script.',
      fEyebrow: 'Questions', fH1: 'Before', fH2: 'you book',
      fSub: 'Another question? Message me on', fOr: 'or',
      q1: 'Do I need to understand AI?', a1: 'No. You tell me how your business works. I pick the tools, set them up and explain them to your team in plain words.',
      q2: 'What if I don\'t need AI?', a2: 'That happens too. Then I\'ll tell you what can be made simpler without AI, or that nothing needs to change right now.',
      q3: 'How long does a setup take?', a3: 'It depends on the task. A simple automation takes a few days, your own accounting system a few weeks. You get the exact timeline in the plan after the review.',
      q4: 'What about my data?', a4: 'I only work with the access you give me, and you can take it back at any time. The plan lists which services are used and where the data is stored.',
      q5: 'Do you only work in Victoria?', a5: 'No. I work online with businesses across BC and Canada. The call and the review happen by phone or on Google Meet.',
      cEy: 'Next step · 20 min', callH1: 'Let\'s talk', callH2: 'for 20 minutes',
      callSub: 'Pick a time in the calendar or leave a request, and I\'ll message you. Free, no strings attached.',
      r1: '20 minutes', r2: 'Free', r3: 'Phone or Google Meet',
      meName: 'Alex', meRole: 'Does the review and the setup himself',
      msgrT: 'Prefer a messenger?',
      tabCal: 'Pick a time', tabForm: 'Leave a request',
      calT: '20 minutes with Alex', calS: 'Phone or Google Meet · free',
      agT: 'On the call we talk about', ag1: 'How your business runs today', ag2: 'What takes the most time and money', ag3: 'Whether AI can help and where to start',
      calWait: 'Loading the calendar…', calOr: 'Or message me on Telegram',
      calLang: 'Times are shown in your time zone.',
      fmT: 'Request to Alex', fmS: 'I\'ll message you and we\'ll pick a time',
      fName: 'Name', fContact: 'Phone or Telegram', fContactPh: '+1 604 ... or @nick',
      fBiz: 'Your business', fBizPh: 'For example, auto repair, cleaning, cafe',
      fTask: 'What takes the most time?', fTaskPh: 'A few words in your own words',
      fLang: 'Language for the call', fSend: 'Send request',
      consent: 'I use your details only to contact you. Booking tools may store them in the US. By booking or sending a request, you agree to our', and: 'and',
      fHome: 'Home', stickyBook: 'Book a 20-min call',
      msgNeed: 'Please add your name and a phone number or Telegram.',
      msgSending: 'Sending…',
      msgOk: 'Thank you! I have your request and will message you soon.',
      msgErr: 'It didn\'t go through. Please message me on <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> or <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.',
      calSlow: 'The calendar is slow to load. You can also message me on Telegram or WhatsApp.',
      calFrame: 'Pick a time for a 20-minute call with Alex'
    },
    uk: {
      // UA texts live in the HTML; only the strings made in JS are here
      msgNeed: 'Напишіть ім\'я і телефон або Telegram.',
      msgSending: 'Надсилаю…',
      msgOk: 'Дякую! Заявка в мене. Напишу вам найближчим часом.',
      msgErr: 'Не вдалося надіслати. Напишіть мені в <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> або <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.',
      calSlow: 'Календар довго вантажиться. Можна написати мені в Telegram або WhatsApp.',
      calFrame: 'Оберіть час для 20-хвилинного дзвінка з Алексом'
    }
  };

  // Keep the original UA texts from the HTML so we can switch back to them
  var nodes = document.querySelectorAll('[data-i]');
  var ph = document.querySelectorAll('[data-i-ph]');
  var aria = document.querySelectorAll('[data-i-aria]');
  var alts = document.querySelectorAll('[data-i-alt]');
  nodes.forEach(function (el) { var k = el.getAttribute('data-i'); if (!(k in T.uk)) T.uk[k] = el.innerHTML; });
  ph.forEach(function (el) { T.uk[el.getAttribute('data-i-ph')] = el.getAttribute('placeholder'); });
  aria.forEach(function (el) { T.uk[el.getAttribute('data-i-aria')] = el.getAttribute('aria-label'); });
  alts.forEach(function (el) { T.uk[el.getAttribute('data-i-alt')] = el.getAttribute('alt'); });
  var metaDesc = document.getElementById('meta-desc');
  T.uk.title = document.title;
  T.uk.desc = metaDesc ? metaDesc.getAttribute('content') : '';

  var lang = 'uk';
  var t = function (k) { return (T[lang] && T[lang][k] != null) ? T[lang][k] : T.uk[k]; };
  var form = document.getElementById('pane-form');

  function apply(l, save) {
    lang = T[l] ? l : 'uk';
    nodes.forEach(function (el) { var v = t(el.getAttribute('data-i')); if (v != null && el.innerHTML !== v) el.innerHTML = v; });
    ph.forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i-ph'))); });
    aria.forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i-aria'))); });
    alts.forEach(function (el) { el.setAttribute('alt', t(el.getAttribute('data-i-alt'))); });
    document.title = t('title');
    if (metaDesc) metaDesc.setAttribute('content', t('desc'));
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (form && !form.classList.contains('touched')) form.elements.lang.value = lang;
    if (save) {
      try { localStorage.setItem('cl_ai_lang', lang); } catch (e) {}
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', lang);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    document.documentElement.classList.remove('i18n-wait');
  }
  apply(window.__aiLang || 'uk', false);
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-lang'), true); });
  });

  // UTM tags go to Calendly and to the form, so every lead shows where it came from
  var params = new URLSearchParams(location.search);
  var utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (params.get(k)) utm[k] = params.get(k); });
  if (!utm.utm_source) utm.utm_source = 'craftlions.ca';
  if (!utm.utm_content) utm.utm_content = '/ai/';

  // Tabs: calendar or form
  var cal = document.getElementById('ai-cal');
  var tabs = document.querySelectorAll('.tabs [role=tab]');
  function showTab(name) {
    tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === name)); });
    if (cal) cal.hidden = name !== 'cal';
    if (form) form.hidden = name !== 'form';
    if (name === 'cal') startCal();
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); }); });

  // Alex's Calendly in a plain iframe, loaded when the booking block gets close (same way as /leads)
  var started = false;
  function startCal() {
    if (started || !cal || cal.hidden) return;
    started = true;
    var body = cal.querySelector('.cal-body');
    var q = new URLSearchParams({
      embed_domain: location.hostname,
      embed_type: 'Inline',
      hide_event_type_details: '1',
      hide_gdpr_banner: '1',
      primary_color: '175ae8',
      text_color: '0b1630'
    });
    Object.keys(utm).forEach(function (k) { q.set(k, utm[k]); });
    var f = document.createElement('iframe');
    f.title = t('calFrame');
    f.src = CALENDLY_URL + '?' + q.toString();
    f.addEventListener('load', function () { setTimeout(function () { cal.classList.add('ready'); }, 700); });
    body.appendChild(f);
    setTimeout(function () {
      if (cal.classList.contains('ready')) return;
      var w = cal.querySelector('.cal-wait span');
      if (w) w.textContent = t('calSlow');
    }, 15000);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    if (e.data.event.indexOf('calendly.') === 0 && cal) cal.classList.add('ready');
  });
  if (cal) {
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { startCal(); co.disconnect(); } }, { rootMargin: '900px 0px' });
      co.observe(cal);
      var saveData = navigator.connection && navigator.connection.saveData;
      if (!saveData) {
        var early = function () {
          setTimeout(function () {
            if (window.requestIdleCallback) requestIdleCallback(startCal, { timeout: 3000 }); else startCal();
          }, 2500);
        };
        if (document.readyState === 'complete') early(); else window.addEventListener('load', early);
      }
    } else { startCal(); }
  }

  // Lead form: goes to Alex's Telegram through /api/ai-lead
  if (form) {
    var msg = form.querySelector('.fm-msg');
    var btn = form.querySelector('button[type=submit]');
    form.elements.lang.addEventListener('change', function () { form.classList.add('touched'); });
    form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = form.elements;
      var name = el.name.value.trim(), contact = el.contact.value.trim();
      el.name.classList.toggle('bad', !name);
      el.contact.classList.toggle('bad', !contact);
      if (!name || !contact) {
        msg.className = 'fm-msg err'; msg.textContent = t('msgNeed');
        (name ? el.contact : el.name).focus();
        return;
      }
      btn.disabled = true;
      msg.className = 'fm-msg'; msg.textContent = t('msgSending');
      var data = {
        name: name,
        contact: contact,
        business: el.business.value.trim(),
        task: el.task.value.trim(),
        lang: el.lang.value,
        pageLang: lang,
        company: el.company.value,
        page: location.pathname,
        utm: utm
      };
      fetch('/api/ai-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || r.status); }); })
        .then(function () {
          form.classList.add('sent');
          msg.className = 'fm-msg ok'; msg.textContent = t('msgOk');
        })
        .catch(function () {
          btn.disabled = false;
          msg.className = 'fm-msg err'; msg.innerHTML = t('msgErr');
        });
    });
  }
})();
