# Express audits (craftlions.ca/audit/<slug>)

One hidden page per business (noindex, random slug) plus a PDF copy of the same page.

- Data per business (private, not in git): `/mnt/project-files/audits/<ID>-<name>/data.json`,
  Alex's screenshots in `shots/` next to it. ID = № in the «RU/UA бизнесы» sheet.
- Build page: `python3 scripts/audit/build.py <data.json>` -> `public/audit/<slug>/index.html`
- Draft for Alex with Claude marks and call hooks: add `--review` -> `review.html` (git-ignored)
- PDF + preview shots: serve `public/` (e.g. `python3 -m http.server 8765` in public/), then
  `node scripts/audit/render.mjs http://127.0.0.1:8765 <slug> public/audit/<slug>/<pdf name> /tmp/shots review.html`
- Shared look: `public/audit/_a/` (audit.css, audit.js, alex.webp, mark.webp). Changing it changes every audit.
- Languages: `"lang": "ru"` or `"uk"`. Items are strings or `{"t": "...", "by": "claude"}`.
