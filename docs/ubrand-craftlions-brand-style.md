# U-Brand × Craft Lions: brand style

Approved by Alex on Dec 12, 2026. Use this for any U-Brand work inside Craft Lions
(landing pages, brochures, social posts, decks). Reference build: `/ubrand` page
(`src/pages/UBrandCasesPage.jsx`, `src/sections/ubrand-cases/`) and the brochure
generator `scripts/make-ubrand-brochure.mjs`.

## Idea
Craft Lions is cool blue (system, marketing). Tania Lav / U-Brand is warm red (camera,
personal brand). The style blends them: blue at the top flowing into warm red at the
bottom. Balanced, never skewed fully to either side.

## Colors
| Role | Hex |
|---|---|
| Craft Lions blue | `#175ae8` |
| Blend midpoint (violet) | `#5a2a8a` |
| Tania burgundy | `#800020` |
| Text | `#1a1a1a` |
| Secondary text | `#555555` |
| Card border | `#e6e0da` |

- Accent gradient (buttons, badges, deadline bar, timeline line):
  `linear-gradient(135deg, #175ae8 0%, #5a2a8a 45%, #800020 100%)`
- Page background (top to bottom):
  `linear-gradient(180deg, #dbe7f6 0%, #e9eef6 18%, #f3efec 45%, #f1e3df 70%, #ead0cd 100%)`
- Steps or sequences go from blue (start) to burgundy (end), e.g. Day 1 blue, Day 15 burgundy.

## Typography
- Web: Montserrat. Headlines 600, tight tracking (-0.02 to -0.03em). Body 400.
- Print (brochure): Inter (Regular, Medium, SemiBold).
- Small caps labels: uppercase, letter spacing about 0.2em.

## Images
- Abstract still life in the original U-Brand way: one glass or crystal object, soft light,
  clean table, lots of air. One meaningful detail per block (steps = the path, stacked
  blocks = strategy, cube = packaged offer, glass sphere = camera lens).
- Color grade: cool blue light at the top, warm rose-red at the bottom. Current set lives in
  `public/ubrand/` (recolored from the original U-Brand images in the Tania_Lav_V0 repo,
  `public/images/day1-5.png`).
- No busy realistic scenes, no AI-looking people. Real photos only of Tania and Oleksandr.

## Shapes
- Rounded cards (24-28px radius), white cards on the gradient, soft shadows.
- Pills for badges and buttons.
- No em dashes in copy.
