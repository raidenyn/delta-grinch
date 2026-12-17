# The Hollow Grinch (EX)

A one-boss Undertale/Deltarune-style browser game (original art, music and text, style
only) made as a Christmas surprise. Static site, Phaser 3 + TypeScript + Vite, deployed to
GitHub Pages.

## Read first
- Game design (what): `docs/superpowers/specs/2026-12-17-hollow-grinch-ex-design.md`
- Tech spec (how): `docs/superpowers/specs/2026-12-17-tech-spec.md`
- Math questions and wrong-answer rules: `docs/math-challenges.md`
- Implementation plan and milestone status: `docs/superpowers/plans/2026-12-17-implementation-plan.md`
- Asset prompts: `docs/assets/asset-prompts.md`

Where the design doc's old "Tech stack" section (plain JS, no build) disagrees with the
tech spec, the tech spec wins.

## Commands
- `npm run dev`: Vite dev server at http://localhost:5173
- `npm run check`: lint + typecheck + unit tests (must pass before every commit/PR)
- `npm run build`: production build into `dist/`
- Debug URL params (only when `DEBUG_ALLOWED` is true in `src/config.ts`):
  `?scene=title|intro|battle|fakedeath|ending`, `?run=2&locks=4`, `?god=1`, `?tier=4`,
  or the hash form `#battle-run2-locks4-god-tier4`

## Rules
- TypeScript `strict`. No `any`, no non-null `!` without a reason.
- ESLint: `sonarjs/cognitive-complexity` max **10** per function. Never disable it;
  split the function instead (one small `enterX()` per state, helper functions).
- `src/logic/` is pure TypeScript with **no Phaser import**; it is unit-tested with Vitest
  in `tests/`. Game rules (HP, tiers, damage, question picking, state machine) live there.
- All text and tunables (HP, damage, timings, dialogue, questions, riddles, `GIFT_SPOT`)
  live in `src/config.ts` (data only), so tuning never touches logic.
- Assets are served from `public/assets/` and loaded with relative paths (`assets/...`);
  Vite `base` is `./`. No runtime requests to other hosts (no CDNs).
- Target: latest desktop Chrome, keyboard only, 640×480 logical canvas.
- Raw art lives in `art-src/` (not shipped). Never ship copied Toby Fox assets.
- Answers to the math questions are in the source: that's accepted.
