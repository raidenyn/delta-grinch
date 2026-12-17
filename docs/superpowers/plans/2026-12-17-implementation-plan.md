# The Hollow Grinch (EX): Implementation Plan

> Implements `docs/superpowers/specs/2026-12-17-hollow-grinch-ex-design.md` (design),
> `docs/superpowers/specs/2026-12-17-tech-spec.md` (tech) and `docs/math-challenges.md`.
> Deadline: fully playable by **Dec 23** (repo goes public then for Pages).

## How each milestone is delivered and verified

Every milestone ends with:
1. `npm run check` and `npm run build` green locally and in CI.
2. A PR against `main` for Raiden to review (one milestone per PR).
3. An updated **private preview** (Claude artifact "Hollow Grinch EX preview") built from
   that PR, so Raiden can play it in the browser without cloning. Click inside it once so it
   gets keyboard focus and sound.
4. Screenshots / a short GIF of the new screens posted in the project thread.
5. A "How to check" list in the PR body: what to press, which debug URL to use.

Debug URL params (milestone 2+): `?scene=title|intro|battle|fakedeath|ending`,
`?run=2&locks=4`, `?god=1`, `?tier=4`. In the preview the same params work via the
hash-free in-game debug menu (press `D` on the title screen when `DEBUG_ALLOWED`), because
the artifact link can't carry a query string.

## File map (target)

```
src/main.ts                 Phaser.Game config, scene list
src/config.ts               all tunables + text + question bank + riddles + DEBUG flags
src/types.ts                shared types
src/debug.ts                parse URL params / debug menu into a DebugOptions object
src/logic/state.ts          BattleState data + pure updates (damage, heal, items, hits)
src/logic/tiers.ts          tierFor(lockIndex, state)
src/logic/questions.ts      pickQuestion(tier, seen), checkAnswer, wrongDamage, seen-store
src/logic/battleMachine.ts  transition table + next(state, event)
src/scenes/{Boot,Preload,Title,Intro,Battle,FakeDeath,Ending,NeedKeyboard}.ts
src/ui/{DialogueBox,Menu,HpBar,MathLock,SnowGlobe,Background}.ts
src/battle/{FightBar,Soul,BattleBox,Bullet}.ts
src/battle/waves/{index,tier0,tier1,tier2,tier3,tier4}.ts
tests/*.test.ts
```

## Milestones

### M0: Scaffold and preview pipeline (Dec 17)
- Vite + TS strict + Phaser 3.90, ESLint (strict type-checked + sonarjs complexity 10),
  Prettier, Vitest, GitHub Actions (check + build; deploy job only when the repo is public).
- Self-hosted fonts (Pixelify Sans, Press Start 2P via @fontsource, latin only).
- Boot (waits for fonts) → Preload (progress bar) → Title (logo, idle boss, "PRESS Z").
- CLAUDE.md, this plan.
- **Check:** preview shows the title screen; Z plays a sound.

### M1: Pure game logic + tests (Dec 17–18)
- `config.ts`: HP/damage/items/tier table/wave lengths/all script lines/65 questions/riddles.
- `state.ts`, `tiers.ts` (every row of the tier table incl. 2-miss drop), `questions.ts`
  (no repeats, localStorage seen list with least-recently-shown refill, answer parsing),
  `battleMachine.ts` (transition table from tech spec §5).
- Tests: tier table, damage math (boss survives 4 CRITs in run 2 at 30 HP, dies on 5th),
  question picking, wrong-answer damage, machine transitions, item use.
- **Check:** CI test count; no visual change.

### M2: Battle screen shell (Dec 18)
- Layout: dimmed scrolling grid background, boss with idle anim + bob tween, snowglobe with
  Santa + 6 padlocks, sign, dialogue box, player HP bar, FIGHT/ACT/ITEM/MERCY buttons.
- DialogueBox: typewriter ~30 cps, voice blips (random pitch variant, skip spaces and
  punctuation), portraits, Z advance / X skip.
- Menu navigation with sounds; ACT and ITEM sub-menus with their text (no waves yet).
- Debug param parsing (`?scene=`, `?run=`, `?locks=`, `?god=`, `?tier=`).
- **Check:** preview → battle; move through menus, read ACT/ITEM lines.

### M3: Fighting and dodging (Dec 19)
- FightBar (timing bar, CRIT stripe, slash/impact/damage number/boss HP drain).
- BattleBox morph, Soul (arrow movement, i-frames, hurt flash), bullet base with telegraph.
- Waves tier 0, 1, 2 (canes, snowflakes, bouncing ornaments).
- Player HP 0 → soul break → Santa line → restart turn with full HP.
- **Check:** FIGHT the boss, dodge, get hit, die and retry.

### M4: Run 1 loop and fake death (Dec 19–20)
- MERCY fail text in run 1; wave after every action.
- Boss HP 0 → FakeDeath scene (silence, armor falls, dust particles, Santa line,
  2nd-death hint, glowing [RESURRECT]) → Run 2 with "déjà vu" lines.
- **Check:** kill him once and twice (hint appears), resurrect.

### M5: Run 2 math locks (Dec 20)
- MERCY in run 2 → boss line → wave(tier) → MathLock (padlock flies in, question types,
  number entry, correct/wrong effects, gloat reveals answer) → result → menu.
- Tier rules (fight-before / mercy streak / 2-miss drop), taunts, cooldown line,
  min boss HP 30 in run 2 hits, Mercy meter on the globe.
- Waves tier 3 and 4 (gift boxes with gap, telegraphed slash lines, shrinking glitch box,
  homing BKK labels), music rate bump.
- After 6 locks: name turns yellow, SPARE.
- **Check:** `?run=2&locks=4`, answer right and wrong, see tier changes.

### M6: Intro, ending and audio (Dec 21)
- Intro cold open (cloak drop, title card, globe lights up, opening lines).
- Ending: heart grows three sizes, globe shatters, Santa free, manifest stamp,
  [CLAIM EMERGENCY DROP] riddle by `GIFT_SPOT`, end card + credits.
- Music (run1, run2, ending from Raiden's Drive, re-encoded 128k), crossfades, `M` mute,
  `F` fullscreen, touch-only device → "needs a keyboard" screen.
- Optional: save state to localStorage per turn and resume after reload.
- **Check:** full playthrough in the preview.

### M7: Polish and ship (Dec 22–23)
- Balance pass (wave speeds, CRIT zone), playtest checklist from tech spec §11.
- Set `DEBUG_ALLOWED=false`, make repo public, enable Pages (Source: GitHub Actions),
  verify live URL, generate QR for the ransom note.

## Branching
Work happens on `claude/project-thread-bjsn2c`. One PR at a time into `main`; after Raiden
merges, the branch restarts from `main` for the next milestone. If a review is pending
when the next milestone is ready, the next commits stack on the same PR and the PR body
lists both milestones.
