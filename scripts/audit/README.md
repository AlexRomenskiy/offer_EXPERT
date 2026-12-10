# Express audits (craftlions.ca/audit/<slug>)

One hidden page per business (noindex, random slug) plus a PDF copy of the same page.

- Data per business (private, not in git): `/mnt/project-files/audits/<ID>-<name>/data.json`,
  screenshots in `shots/` next to it (taken in Alex's browser), raw notes in `raw/`. ID = № in the «RU/UA бизнесы» sheet.
  Example with every block: `/mnt/project-files/audits/12-eurofood-tri-city/data.json`.
- Build page: `python3 scripts/audit/build.py <data.json>` -> `public/audit/<slug>/index.html`
- Draft for Alex with Claude marks and call hooks: add `--review` -> `review.html` (git-ignored)
- PDF + preview shots: serve `public/` (e.g. `python3 -m http.server 8765` in public/), then
  `node scripts/audit/render.mjs http://127.0.0.1:8765 <slug> public/audit/<slug>/<pdf name> /tmp/shots review.html`
  PDF = A4, scale 0.6, all channel panels shown one after another, page break before the plan.
- Shared look: `public/audit/_a/` (audit.css, audit.js, alex.webp, mark.png). Changing it changes every audit.
- Languages: `"lang": "ru"` or `"uk"`. Text items are strings or `{"t": "...", "by": "claude"}`.
  Any template text can be overridden per audit in `"text": {...}` (keys of `T` in build.py).

Page blocks (data.json keys), v3:
- `lead`, `hero_line`: hero text. The hero shows no screenshots: only a "client path" card built from `channels`
  (one node per channel, green = ok, orange pulse = problem). Clicking a node opens that step below.
- `channels`: the steps of the client path, in order. Each is one clickable tab + one panel ("Главное за 30 секунд").
  Common: `title`, `icon` (site/google/insta/fb/ads/star), `step` (e.g. "Ищет в Google"), `status`
  (ok = Сильная сторона, up = Можно усилить, risk = Есть риск, bad = Теряете клиентов), `verdict` (one line on the tab),
  `url`, `url_label`, `checked` (date).
  - Normal channel: `shots` ([{file: "img/x.jpg", kind desk/phone, bar}], desk+phone = combo), optional `hl`
    ({big: "0 из 3", tone, icons: [{i, l, x}], text}), `checks` ([{ok, t}] shown as ✓/✗ under "Что я проверил"),
    `works`, `hurts`. No "what to do" here: actions live only in `plan`.
  - `"kind": "reviews"`: `summary` ({total, good (4-5★), text_n, dist: [{l, n, hl}]}), `praise`/`complain` ([{t, n}]
    = number of Google reviews mentioning it), `praise_shots`/`complain_shots` (["img/rev-*.jpg"], cropped review
    screenshots with names and photos blurred), `strengthen`, `fix`.
- `plan`: weeks [{week, items: [{i, t, d, eff, who self/help}]}].
- `sources`, `hooks` (call hooks, review draft only).
- Image paths in the page are rewritten to absolute `/audit/<slug>/img/...` (the page is served without a trailing slash).

Review screenshots (Google Maps in Alex's browser): open the place, Отзывы, sort newest, clone
`div[data-review-id]` into a white overlay, blur the name/avatar, hide photos and buttons, screenshot, crop.
