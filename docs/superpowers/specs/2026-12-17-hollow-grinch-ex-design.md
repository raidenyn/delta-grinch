# The Hollow Grinch (EX): Game Design

A one-boss browser game in the style of Undertale / Deltarune, made as a Christmas
surprise for an 11-year-old fan. Base plan written with Gemini by Raiden; this doc
keeps that plan and fills the gaps (math questions, dodge waves, full script, tech
stack, schedule). Lines marked **[Claude's call]** are proposals Raiden can change.

## 1. Why and for whom

- **Player:** Raiden's daughter, 11. Big fan of Undertale, Deltarune, Hollow Knight
  and Silksong. Last Christmas she beat the "Hollow Grinch" math-challenge site.
- **Why:** the family travels over Christmas and can't bring the gifts. Instead of
  gifts, a QR code sits under the tree. It opens this game.
- **Outcome:** she beats/spares the boss (~10 minutes), learns the big gifts (Lego
  etc.) are waiting at home in Bangkok, and gets a clue to a small gift hidden on
  the trip (a new board game).

### Goals
- Feels like a Toby Fox boss fight: black void, white box, FIGHT/ACT/ITEM/MERCY,
  dodging as a heart, typewriter dialogue, chiptune.
- Average difficulty, ~10 minutes, math questions from easy to hard.
- Runs from a static site on GitHub Pages, played on a laptop with a keyboard.

### Non-goals
- No mobile/touch controls (laptop only). No save system, accounts or backend.
- No more than one boss. No overworld.

### Anti-goals (would make it a failure even if it "works")
- She gets stuck and gives up before the reveal on Christmas morning.
- It uses copied art, fonts or music from Toby Fox's games (style only).
- Sound doesn't play, or the page is broken on the hotel laptop/browser.

## 2. Entry point

A folded "ransom note" under the tree with a QR code:

> Uh oh. Someone hijacked the tree. Scan to confront the thief.

The QR opens the GitHub Pages URL. **[Claude's call]** Since she plays on a laptop,
also print the short URL under the QR in case she scans with a phone. If a phone
opens it, show a screen: "THIS BATTLE REQUIRES A KEYBOARD. Bring a laptop, hero."

## 3. Characters and look

### The Hollow Grinch (EX)
*Keeper of the Delayed Sleigh · Back From Hallownest*

- **Phase 1, the disguise (intro):** hunched figure in a tattered gray cloak, two
  blank white eye holes, a sharpened candy cane held like a nail-sword. Only green
  fur tufts and a crooked red Santa hat peek out.
- **Phase 2, EX form (battle):** tall, lanky, green, in makeshift red-and-gold armor
  taped together with shipping labels (FRAGILE, TO: BKK). A cracked white bug-knight
  mask strapped to his shoulder as a trophy. Tinsel and tape strings dangle above.
- **Personality:** loud, dramatic, sore loser from last year, secretly lonely.
  Talks in CAPS when excited. Thinks cardboard armor is invincible.

### Santa in a snowglobe
A tiny grumpy Santa trapped in a floating pixel snowglobe behind the boss, under a
neon sign "SLEIGH REDIRECTED → BANGKOK". Six small padlocks on the globe = the six
math locks (the Mercy meter).

### Palette and UI
- Background `#000000`, UI borders white 4px, highlight text yellow `#FFFF00`.
- Background grid lines: emerald `#00FF66` and crimson `#FF2A55`, slow scroll.
- Player soul: a small red heart (or **[Claude's call]** a red ornament, to make it
  our own).
- Center: full-color idle boss sprite. Dialogue box: 1-bit white-on-black portrait
  with 4 expressions (smug, sweating, angry/glitched, blushing).

### Fonts **[Claude's call]**
The Gemini plan names "Determination Mono", which is a fan copy of Undertale's own
font. Use free look-alike pixel fonts instead, which also are safe to host:
- Dialogue: **Pixelify Sans** or **VT323** (Google Fonts, OFL licensed).
- Buttons/titles: **Press Start 2P** (Google Fonts, OFL).
Self-host the font files in the repo (no runtime CDN).

## 4. Controls

| Key | Action |
|---|---|
| ← → | move between FIGHT / ACT / ITEM / MERCY, and in menus |
| ↑ ↓ | menus |
| Z or Enter | confirm, advance dialogue |
| X or Shift | back, fast-forward dialogue |
| Arrow keys | move the heart during dodge waves |
| 0–9, Backspace, Enter | type a math answer |
| M | mute/unmute |

A tiny "Z = confirm · X = back · arrows = move" hint shows on the title screen only.

## 5. Battle rules

| Thing | Value |
|---|---|
| Player HP | 20 |
| Boss HP | 250 |
| FIGHT damage | 50 normal, 55 on CRIT (timing bar, generous CRIT zone) |
| Bullet damage | 1–3 depending on tier; 1 second of invulnerability after a hit |
| Items | one of each: Mama noodles +10, Pepperoni pizza +15, Hong Kong waffle +8 |

### Buttons (all plain, no hints, as in the Gemini plan)
- **FIGHT:** timing bar slides across; press Z. Then a short, easy dodge wave.
  In Run 2, a hit right before a lock lowers that lock's tier by one.
- **ACT:** Check, Ask Santa, Mock Hallownest (comedy only, no strategy).
  **[Claude's call]** add a 4th, **Offer Snack**, for one more joke (see script).
- **ITEM:** the three travel snacks.
- **MERCY:** in Run 1, a "SPARE" that fails with a joke. In Run 2, it starts the
  next math lock. Once all 6 locks are open, SPARE works and the ending plays.

### Player HP reaching 0 **[Claude's call]**
The Gemini plan doesn't cover this. Proposal: screen cracks, short sad jingle,
Santa says "Get up, kid. The cookies are counting on you." She restarts the
**current turn** with full HP. No progress is lost.

## 6. Story flow

```
Title → Cold open → RUN 1 (FIGHT bait) → fake death → [RESURRECT]
      → RUN 2 (6 math locks via MERCY) → SPARE → Reveal 1 (Bangkok) → Reveal 2 (gift clue)
```

### Cold open (~15 s)
Black screen, typing blips. Cloaked figure drops in, sheds the cloak, title card
"VS. THE HOLLOW GRINCH (EX)". Snowglobe lights up with Santa inside.

> GRINCH: So you beat me in Hallownest last year?
> GRINCH: Let's settle this PROPERLY! My taped-up armor is INVINCIBLE!

### Run 1: the FIGHT bait
- FIGHT is the default selection. 5 hits = 250 HP = knockout.
- Waves are short and gentle (4–5 s, slow candy canes, wide gaps, 1 HP).
- Santa gives no hints; he only waves or knocks on the glass.
- MERCY in Run 1: "You offered MERCY. The Grinch is too busy gloating to notice."

**Fake-out death:** music cuts to silence. Armor falls off. He slumps and types
slowly:

> GRINCH: Without me... you'll never know... where your gifts are...

He fades into gray pixel dust. Santa, from the still-locked globe:

> SANTA: ...Okay. Well. That solved nothing.

A single glowing yellow **[RESURRECT]** button appears.

### Run 2: déjà vu and the true path
[RESURRECT] restores everything; he's back with one extra crooked strip of tape.

> GRINCH: HOLD ON. Why does everything smell like pixel dust...?
> GRINCH: Anyway! Round two!

If she kills him again, the fake-out repeats. **[Claude's call] safety net:** after
the 2nd fake death, Santa adds one line before [RESURRECT]:
> SANTA: Kid. Maybe stop hitting the green guy and try being... nice?
This protects the anti-goal "she gets stuck" without spoiling it on the first try.

## 7. Math locks and difficulty

Run 2 has 6 locks (Q1–Q6), shown as padlocks on the snowglobe and a 0→100% Mercy bar.

Tier rules (from the Gemini plan):
- Q1 and Q2 are always Tier 1.
- 2+ MERCY in a row with no FIGHT before the lock → that lock and its wave go **up**
  one tier (taunt plays).
- A FIGHT hit right before a lock → that lock and its wave go **down** one tier
  ("OW! You dented my cardboard!").
- ACT and ITEM don't change tiers.
- Boss can't drop below 30 HP from tactical hits (4 × 55 = 220). If she reaches 5
  hits he "dies" again.

| Lock | Fought right before | Didn't fight |
|---|---|---|
| Q1 | Tier 1 | Tier 1 |
| Q2 | Tier 1 | Tier 1 |
| Q3 | Tier 2 | Tier 3 + Taunt 1 |
| Q4 | Tier 2 | Tier 3 |
| Q5 | Tier 3 | Tier 4 + Taunt 2 + glitch border |
| Q6 | Tier 3 | Tier 4 + finale wave |

Order inside a MERCY turn: boss line → dodge wave → math lock appears in the box →
she types the answer → result.

### Wrong answers **[Claude's call]**
- Wrong 1: Grinch laughs, one quick 3 s wave, same question again.
- Wrong 2: Santa gives a hint (written per question below), same question.
- Wrong 3: the question turns into 3 multiple-choice options.
She can never be locked out.

### Question bank **[Claude's call, Raiden to check the level]**
Answers are whole numbers she types. Hints are what Santa says after 2 wrong tries.

| Slot | Tier | Question | Answer | Santa's hint |
|---|---|---|---|---|
| Q1-A | 1 | I stole 7 red gifts and 8 green ones. How many gifts? | 15 | "Just add them, kid." |
| Q1-B | 1 | I had 12 candy canes and ate 5. How many are left? | 7 | "Twelve take away five." |
| Q2-A | 1 | 6 sacks with 4 gifts each. How many gifts? | 24 | "Six groups of four." |
| Q2-B | 1 | 3 reindeer, each with 9 bells. How many bells? | 27 | "Three nines." |
| Q3-Calm | 2 | 48 gifts split evenly into 6 sacks. Gifts per sack? | 8 | "What times 6 makes 48?" |
| Q3-Boost | 3 | The sleigh flies 120 km per hour. How far in 2.5 hours? | 300 | "Two hours, plus half of 120." |
| Q4-Calm | 2 | A candy cane costs 15 baht. How much for 7? | 105 | "7 × 10, plus 7 × 5." |
| Q4-Boost | 3 | 3 × (8 + 4) − 10 = ? | 26 | "Brackets first!" |
| Q5-Calm | 3 | A Lego set costs 1200 baht. It's 25% off. New price? | 900 | "25% is one quarter." |
| Q5-EX | 4 | I taped 1/3 of the gifts on Monday and 1/4 of all gifts on Tuesday. 30 gifts are still untaped. How many gifts in total? | 72 | "What fraction is left? That fraction is 30." |
| Q6-Calm | 3 | 4 × ? + 6 = 30. What is ? | 6 | "Take 6 away first, then divide." |
| Q6-EX | 4 | Three numbers in a row add up to 87. What is the biggest one? | 30 | "The middle one is 87 ÷ 3." |

Pick A or B for Q1/Q2 at random; Q3–Q6 use Calm or Boost/EX by the tier rules.

## 8. Dodge waves **[Claude's call]**

The box is ~160×160 px (logical), heart moves at constant speed.

| Tier | Length | Pattern | Damage |
|---|---|---|---|
| 0 (Run 1, after FIGHT) | 4 s | slow candy canes falling, wide gaps | 1 |
| 1 | 5 s | candy canes falling + a few drifting snowflakes | 1 |
| 2 | 6 s | snowflakes drifting diagonally + bouncing ornaments | 2 |
| 3 | 7 s | gift boxes sliding in from both sides with one gap; candy-cane "nail slash" lines that flash first, then strike | 2 |
| 4 (EX) | 8 s | box shrinks and glitches; mix of tier 2 + 3; slow-homing "TO: BKK" shipping labels | 3 |

Make every attack telegraph for ~0.5 s (flash or outline) before it hurts.

## 9. Script snippets

**Taunt 1** (no fight before Q3): "Oh, you're NOT going to fight me? Are you so weak?
Then I have to challenge you even MORE!"

**Taunt 2** (no fight before Q5): "Still refusing to swing? Fine. MAXIMUM SECURITY.
Don't cry to Santa!"

**Cooldown** (FIGHT hit before a lock): "OW! Hey, you actually dented my cardboard!
...Ugh, fine, let me re-tape my clipboard before this next lock..."

**Lock opened** (random): "NO! That was my FAVORITE padlock!" / "Lucky guess. Totally
lucky." / "Santa, stop cheering, it's embarrassing."

**Wrong answer** (random): "HA! Even my socks know that's wrong!" / "Wrong! I'll
add that to my Naughty Spreadsheet."

**ACT, Check:** "THE HOLLOW GRINCH (EX). ATK 8, DEF 2. His armor is 90% cardboard,
10% confidence."

**ACT, Ask Santa:** "SANTA: Mmmph! It's very cozy in here but the snow is FAKE!"

**ACT, Mock Hallownest:** "GRINCH: Hallownest was RIGGED! The bugs were on your side!
...I practiced for a whole YEAR, you know."

**ACT, Offer Snack:** "You offer a cookie. GRINCH: ...Is that homemade? No! Focus!
(He pockets it anyway.)"

**ITEM lines:** "You slurp the Mama noodles. Recovered 10 HP!" / "Pepperoni pizza.
Still warm somehow. Recovered 15 HP!" / "Hong Kong waffle. Bubbly. Recovered 8 HP!"

**After lock 6, SPARE available:** his name turns yellow.
> GRINCH: Six locks... you opened all six... Nobody ever tried that hard to talk to me.

**SPARE:** his pixel heart grows three sizes, the snowglobe shatters, Santa pops out.
> SANTA: FREEDOM! Okay, about your presents...

## 10. Ending: double reveal

**Reveal 1, Bangkok manifest:** a green-on-black shipping manifest stamps onto the
screen:

```
SHIPPING MANIFEST #2026-XMAS
STATUS: ......... SAFE & SOUND
DESTINATION: .... BANGKOK (HOME)
NOTE: Too big for luggage. All main gifts are waiting for you back home!
```

**Reveal 2, right-now gift:** golden button **[CLAIM EMERGENCY DROP]** shows the
clue/riddle to the board game hidden on the trip.
The hotel room is unknown in advance, so the game ships with riddles for spots
every hotel room has. `src/config.js` holds `GIFT_SPOT = "suitcase"` (the default,
since Raiden controls the suitcase wherever they stay). To change it at the hotel,
edit that one word on github.com (works from a phone) and Pages redeploys in about
a minute. The QR code doesn't change.

| Key | Riddle |
|---|---|
| `suitcase` (default) | I flew with you but never got a seat. / I'm stuffed with socks and smell like feet. / Unzip my belly, look inside: / that's where the Emergency Drop supplies hide. |
| `pillow` | Every night I hold your head, / the softest guard upon your bed. / Lift me up and you will see / what the Grinch left under me. |
| `wardrobe` | I'm tall and full of hangers, / I keep your clothes from dust and dangers. / Open my doors and look down low, / a box is waiting, row by row. |
| `underbed` | I'm dark and low and flat and wide, / where socks and monsters like to hide. / Get on your knees and take a peek / at the treasure that you seek. |
| `fridge` | I'm small and cold, I hum all night, / my snacks cost more than they should, alright? / Open my door (the chill won't bite), / the gift is chilling just inside. |
| `bathtub` | I'm where you splash but I'm not the sea, / no fish or sharks swim inside me. / Pull back the curtain, look and see. |

Optional twist (nice-to-have): if the room has a safe, set a 4-digit code that
matches answers from the game (e.g. Q1 + Q2 answers), and the clue says
"The safe remembers your best answers."

End card: "THE END · Merry Christmas from the Grinch (who is now on the Nice list,
probably)" + credits ("Made by Dad").

## 11. Art asset list

All original pixel art, generated with an image model (Gemini/ChatGPT) and cleaned
up (palette-reduced, background removed, scaled with nearest-neighbor). Prompts
from the Gemini plan are in Appendix A; **[Claude's call]** say "in a retro 16-bit
pixel RPG style" rather than naming the games, which tends to give more original
results.

| Asset | Size (logical px) | Frames |
|---|---|---|
| Boss EX idle | ~120×160 | 2–4 (bob/breathe) |
| Boss cloaked | ~80×100 | 1 + cloak-drop sequence (or tween) |
| Boss dust / death | — | particle effect in code |
| Snowglobe with Santa | ~64×80 | 2 (knock on glass) + shattered |
| Padlocks | 12×14 | locked / open |
| Portraits | 48×48 | smug, sweating, angry, blushing |
| Heart/soul | 8×8 | normal, hurt flash |
| Bullets | 8–24 px | candy cane, snowflake, ornament, gift box, BKK label |
| Buttons | 110×42 | 4 buttons × normal/selected |
| Background | 640×480 | grid (can be drawn in code) |
| Manifest stamp, emergency-drop button | — | can be text + code |

Game canvas: 640×480 logical, scaled up with integer scaling and `pixelArt: true`.

## 12. Sound

| Sound | Source |
|---|---|
| Battle themes and ending track (see table below) | generated by Raiden with an AI music tool |
| Fake death | silence, then a few soft music-box notes (jsfxr or generated) |
| Text blips (Grinch low, Santa high), hit, hurt, select, confirm, lock open, glass shatter | made with jsfxr (free, sfxr web tool) |

**Music direction (decided 2026-12-17):** no "Mean One" remix (she wouldn't get the
reference, and it's copyrighted). Original tracks inspired by what she listens to:
The Living Tombstone, Ado and Hatsune Miku. Describe the genre in prompts, not the
artist names (AI music tools often refuse or water down artist names).

| Track | Vibe | Prompt idea | Priority |
|---|---|---|---|
| Run 1 battle, "Cardboard Swagger" | Living Tombstone-style electro swing | Original electro-swing chiptune boss theme, 128 BPM, swung hi-hats, square-wave brass stabs, wobbly synth bass, sleigh bells, cocky mischievous Christmas villain, instrumental, seamless loop | must (one battle track is enough) |
| Run 2 / EX, "Maximum Security" | Ado-style intense J-rock | Original fast J-rock meets 8-bit chiptune, 180 BPM, distorted guitar riffs under a square-wave lead, dramatic stops and drum fills, frantic final boss energy, instrumental, seamless loop | nice |
| Ending / reveal, "Heart Grows Three Sizes" | Miku-style vocaloid chip-pop | Original bright J-pop chiptune, 150 BPM, sparkly synth arpeggios, chopped synthetic vocal chops with no words, sleigh bells, happy Christmas victory, 60 seconds | nice |

If only one track gets made, use the Run 1 track for both runs and play it ~10%
faster (Phaser `rate: 1.1`) during Tier 3–4 waves.

Export music as `.ogg` + `.mp3` (both, for browser coverage), SFX as `.wav`/`.ogg`.
Audio starts only after the first key press (browser autoplay rules), so the title
screen says "PRESS Z TO START".

## 13. Tech stack

| Choice | Pick |
|---|---|
| Engine | **Phaser 3.90** (last Phaser 3 release), vendored as `lib/phaser.min.js` |
| Language | plain JavaScript (ES modules), no build step |
| Hosting | GitHub Pages from the `main` branch root |
| Fonts/audio/images | all in the repo, no external CDNs |

Why Phaser 3 and not Phaser 4.3 (newest): v3 has years of examples, and AI coding
assistants write it very reliably. Why no build step: the folder works as-is on
GitHub Pages, and it's easy to test with `npx serve`.

Suggested layout:

```
index.html
lib/phaser.min.js
src/main.js            // Phaser config, scenes list
src/config.js          // texts, riddle, question bank, tunables (HP, damage, tiers)
src/scenes/Title.js
src/scenes/Intro.js
src/scenes/Battle.js   // state machine: MENU → ACTION → WAVE → LOCK → MENU
src/scenes/FakeDeath.js
src/scenes/Ending.js
src/battle/waves.js    // one function per tier
src/battle/dialogue.js // typewriter box with portraits and blips
assets/img/ assets/audio/ assets/fonts/
```

Test on: Chrome, Safari and Firefox on a laptop; also check the phone "needs a
keyboard" screen.

## 14. Schedule (8 days to Christmas)

| Day | Date | Work |
|---|---|---|
| 1 | Dec 17 | Design locked (this doc). Generate first art + music drafts. |
| 2 | Dec 18 | Skeleton: title, battle screen, menu, dialogue box, heart movement. |
| 3 | Dec 19 | FIGHT bar, HP, waves tier 0–2, Run 1 + fake death + resurrect. |
| 4 | Dec 20 | MERCY locks, math input, tier rules, waves tier 3–4. |
| 5 | Dec 21 | Ending, reveals, all script text, ACT/ITEM. |
| 6 | Dec 22 | Real art + audio in, polish, deploy to Pages. |
| 7 | Dec 23 | Full playtest (by Raiden), balance, fix bugs. Print the QR note. |
| 8 | Dec 24 | Buffer. Final check on the travel laptop. Freeze. |

### Must-have
Title, intro, battle menu, dodge waves (at least 3 patterns), FIGHT bar, Run 1 fake
death + resurrect, 6 math locks with tier rules, wrong-answer fallback, SPARE,
both reveals, battle music, text blips, GitHub Pages deploy.

### Nice-to-have
Cloak-drop animation, 4 portraits (1 is enough to start), glitch border on Tier 4,
Offer Snack ACT, multiple random lines, screen shake, separate sad theme, phone
warning screen, end-credits.

## 15. Open items for Raiden
1. ~~Where the board game will be hidden~~ Solved: preset hotel-room riddles, chosen by one config word (section 10).
2. ~~Music~~ Decided: original tracks in Living Tombstone / Ado / Miku-inspired styles (section 12). Fonts and safety net approved.
3. Check the question bank level for her.

## Approaches considered (tech)
1. **Phaser 3, no build step**: chosen. Handles input, audio unlock, scaling,
   scenes; most AI-friendly.
2. **Plain canvas + JavaScript**: no dependency, but more hand-written code for
   audio, scaling and timing.
3. **GDevelop / Godot web export**: visual editors, but heavy downloads, slower first
   load, harder to edit with an AI assistant.

## Appendix A: image prompts (from the Gemini plan)

- **Boss EX:** 16-bit pixel art boss sprite, a lanky grinning green Grinch villain
  wearing makeshift red-and-gold armor shoulder pads taped with brown shipping
  labels, a crooked Santa hat, and a cracked white bug-knight mask strapped to his
  shoulder, green tinsel strings dangling from above, smug glowing yellow eyes, pure
  solid black background, crisp pixel edges, centered.
- **Cloaked silhouette:** 16-bit pixel art game sprite, mysterious hunched figure
  wrapped in a tattered gray cloak with two blank white eye holes glowing in shadow,
  small green fur tuft and crooked red Santa hat peeking out, holding a candy cane
  shaped like a sword, solid pure black background, sharp retro pixels.
- **Santa snowglobe:** 16-bit pixel art video game prop, tiny grumpy Santa Claus
  trapped inside a cracked glowing glass snowglobe, banging on the glass, small neon
  red banner beneath saying "BKK", solid pure black background, crisp pixel art.
- **Portraits:** 1-bit black and white pixel art portrait sheet, 4 square icons in a
  2x2 grid of a grumpy green villain's face: smug smirk, panicked sweating, angry
  scowl, wholesome blushing smile, white pixels on pure black background.
- **Background:** retro 16-bit battle background, pure black void with glowing neon
  green and crimson grid lines receding into perspective, faint floating pixel
  snowflakes and math symbols, minimalist.
