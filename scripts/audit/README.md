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

Page blocks (data.json keys):
- `hero`: their site screenshots (`desk`, `phone`, `bar`) + 1-2 `badges` (`pos` tl/bl/tr, `tone` ok/bad, icon `i`).
- `keys`: 3 cards, `kind` ok/bad/risk, `label`, `title`, `text`, optional `big` ("0 из 3"), `icons`
  ([{i, n, l, x}], x = crossed out), `dist` (rating rows, `hl` marks the bad one), `foot`.
- `channels`: one tab with a ring each: `title`, `icon` (site/google/insta/fb/ads), `url`, `checked`,
  `shots` ([{file, kind desk/phone, bar}]), `checks` ([{ok, t}] -> ring = share of ok), `works`, `hurts`.
  No "what to do" here: actions live only in `plan`.
- `reviews`: `total`, `good` (4-5★), `text_n`, `praise`/`complain` ([{t, n}]), `insights` ([{i, tone, t}]).
- `plan`: weeks [{week, items: [{i, t, d, eff, who self/help}]}].
- `sources`, `hooks` (call hooks, review draft only).
