# Asset Prompts: The Hollow Grinch (EX)

Ready-to-paste prompts for every asset still missing. Music is done (3 tracks in
Google Drive). Sizes and file names match `docs/superpowers/specs/2026-12-17-tech-spec.md`.

## How to get good pixel art out of an image model

1. **Make the boss first.** Then attach that image as a reference to every later
   prompt ("same character as the attached image"). Gemini and ChatGPT both
   accept reference images; this keeps everything consistent.
2. **Ask for a solid magenta background (#FF00FF)**, not black. The boss has dark
   parts that vanish when you remove a black background; magenta keys out cleanly.
3. **Don't name the games** in prompts. "Retro 16-bit pixel art RPG" gets the look
   and gives more original results.
4. **Clean up**: remove background (remove.bg, or magic wand in Aseprite / free
   Pixelorama / Photopea), then shrink to the target size with **nearest
   neighbor** (Photopea: Image → Image Size → Resample: Nearest Neighbor).
   Optionally reduce to ~16 colors. Save as PNG.
5. **Animation frames**: ask for "a sprite sheet with N frames side by side, same
   size, same position", or make frame 2 yourself by moving a few pixels.

### Style suffix (paste at the end of every art prompt)
```
Retro 16-bit pixel art for a 2D RPG battle, crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors, strong dark outline, front-facing, centered, full body visible, solid flat magenta #FF00FF background, no text, no watermark.
```

Palette to mention when colors drift: black #000000, white #FFFFFF, emerald
#00FF66, candy crimson #FF2A55, yellow #FFFF00, Grinch green #5FA83A, cardboard
brown #B08050, gold #E8B830.

---

## A. Characters

### A1. Boss, EX battle form (`boss_ex_idle.png`, 2 frames, ~120×160 each) — MUST
```
A tall, lanky, grinning green furry Christmas villain with long thin arms and fingers, smug glowing yellow eyes and a wide sneaky grin. He wears homemade armor made from cardboard boxes painted red and gold, held together with brown packing tape and shipping labels that say "FRAGILE" and "TO: BKK". A crooked red Santa hat with a white pom-pom. A cracked white bug-like knight mask with two short horns is strapped to his shoulder like a trophy. Green tinsel strands dangle around him. He holds a long candy cane sharpened into a sword. Proud, theatrical pose.
```
+ style suffix. For frame 2: "Same character, same pose, chest slightly raised and
tinsel shifted, for a 2-frame idle breathing animation, side by side."

### A2. Boss, cloaked disguise (`boss_cloak.png`, ~80×100) — nice
```
Same character as the attached image, but hunched and hidden under a long tattered gray hooded cloak. Only two blank white glowing eye holes show in the shadow of the hood, plus a small tuft of green fur and the tip of a crooked red Santa hat poking out. He holds the sharpened candy cane like a small sword. Mysterious and small, a bit cute.
```

### A3. Dialogue portraits (`portraits.png`, 4 frames, 48×48 each) — MUST (1 frame minimum)
```
Pixel art character portrait sheet of the same green villain as the attached image, head and shoulders only, 1-bit pure white pixels on pure black, no gray. 4 square portraits in a single row, same size and framing: 1) smug half-lidded grin, 2) panicked, sweating, eyes wide, 3) furious scowl with jagged glitchy edges, 4) embarrassed blushing small smile. Retro RPG dialogue box portrait style, crisp pixels, no text.
```
(For this one black background is fine; it's white-on-black by design.)

### A4. Santa in snowglobe (`globe_santa.png`, 2 frames, ~64×80) — MUST
```
A floating glass snowglobe on a small gold base, with a tiny grumpy Santa Claus trapped inside, arms crossed, cheeks puffed. Little snowflakes inside the glass. A small hanging tag under the globe that reads "BKK". Frame 2: same, but Santa is knocking on the glass with his fist. Two frames side by side, same size.
```

### A5. Broken snowglobe (`globe_broken.png`, ~64×80) — nice
```
Same snowglobe as the attached image, shattered: glass shards flying outward, base empty, a burst of snow and sparkles. No Santa inside.
```

### A6. Free Santa (`santa_free.png`, ~40×48) — nice
```
The same tiny Santa from the attached image, now free and happy, jumping with both arms up, rosy cheeks, big smile.
```

## B. Battle pieces

### B1. Player soul (`soul.png`, 2 frames, 16×16) — MUST
```
A tiny glossy red Christmas ornament ball with a small gold cap, simple and iconic, drawn as a 16 by 16 pixel game icon. Frame 2: the same ornament flashing white. Two frames side by side.
```
(Or draw it by hand: 16×16 is quick in Pixelorama.)

### B2. Padlock (`lock.png`, 2 frames, 16×18) — MUST
```
A tiny golden padlock game icon, 16 by 18 pixels. Frame 1 closed, frame 2 open with the shackle popped up and a small sparkle. Two frames side by side.
```

### B3. Bullets (one sheet, then cut) — MUST
```
Pixel art projectile sprite sheet for a bullet-hell dodging game, 5 objects in a row, each on its own, evenly spaced: 1) a striped red and white candy cane (24x8), 2) a white six-pointed snowflake (12x12), 3) a shiny round Christmas ornament, red with a gold cap (12x12), 4) a small wrapped gift box, green with a red ribbon (16x16), 5) a small brown shipping label tag with "BKK" written on it (20x12). Bold readable shapes, bright colors, crisp pixels.
```
Save as `bullet_cane.png`, `bullet_flake.png`, `bullet_ornament.png`,
`bullet_gift.png`, `bullet_label.png`.

## C. Screens and props

### C1. Title logo (`title_logo.png`, ~480×120) — nice (can be plain text)
```
Retro pixel art video game title logo that reads "THE HOLLOW GRINCH EX", chunky pixel letters, white with an emerald green #00FF66 outline and a crimson #FF2A55 drop shadow, a small Santa hat on the letter G, a few pixel snowflakes, solid black background.
```
Image models often misspell text; if so, set the title in Press Start 2P in code.

### C2. Battle background — drawn in code
A slowly scrolling perspective grid (emerald + crimson lines) with drifting
snowflakes. No image needed. If you want an image anyway:
```
Retro 16-bit pixel art battle backdrop, pure black void with glowing emerald green and crimson grid lines receding into perspective toward the horizon, faint floating pixel snowflakes and tiny math symbols (+ − × ÷), minimalist, 640x480.
```

### C3. Ransom note with QR (printed, not in the game) — MUST
Make in Canva / Google Docs, or ask an image model for the frame only:
```
A crumpled paper ransom note design, letters cut out from magazines and glued crooked, green fingerprints and a smudge of tinsel, a bold red "PROPERTY OF THE HOLLOW GRINCH" stamp in a corner, an empty white square in the middle for a QR code, printable, A5 portrait.
```
Text to put on it: "Uh oh. Someone hijacked the tree. Scan to confront the thief."
plus the short URL under the QR and "Best played on a laptop."

---

## D. Sound effects

Easiest: **jsfxr** (free, in the browser: search "jsfxr"). Click the preset, then
tweak, then Export WAV. Alternatively an AI sound tool (e.g. ElevenLabs Sound
Effects) with the text prompt given.

| File | jsfxr preset + tweak | AI text prompt | Priority |
|---|---|---|---|
| `blip_grinch.wav` | Blip/Select, square wave, frequency low (~0.25), length very short | short low square-wave text blip, 8-bit, 40 ms | MUST |
| `blip_santa.wav` | Blip/Select, square, frequency high (~0.55), very short | short high cheerful 8-bit text blip, 40 ms | MUST |
| `blip_narrator.wav` | Blip/Select, triangle wave, mid frequency, very short | soft neutral 8-bit typewriter tick, 30 ms | MUST |
| `menu_move.wav` | Blip/Select, short | tiny 8-bit menu cursor tick | MUST |
| `menu_select.wav` | Pickup/Coin, short | bright 8-bit menu confirm chime | MUST |
| `slash.wav` | Laser/Shoot, lower pitch, quick | quick 8-bit sword slash whoosh | MUST |
| `hit.wav` | Hit/Hurt | crunchy 8-bit hit on cardboard armor | MUST |
| `crit.wav` | Explosion, short, high pitch | heavy 8-bit critical hit impact with sparkle | nice |
| `hurt.wav` | Hit/Hurt, lower pitch | 8-bit player damage sound, short and sharp | MUST |
| `heal.wav` | Powerup | rising 8-bit healing sparkle | MUST |
| `lock_open.wav` | Pickup/Coin, then Powerup tail | 8-bit padlock click then a happy jingle | MUST |
| `wrong.wav` | Hit/Hurt, square wave, falling pitch, longer | 8-bit wrong-answer buzzer, comedic | MUST |
| `glass_break.wav` | Explosion, high frequency, noise | 8-bit glass snowglobe shattering | nice |
| `soul_break.wav` | Explosion, short, mid | 8-bit small crack, something breaking in two | MUST |
| `resurrect.wav` | Powerup, long, slow rise | slow rising 8-bit revival chime, magical | nice |
| `dust.wav` | Explosion, very low volume, long decay | soft 8-bit crumbling dust fade | nice |
| `stamp.wav` | Hit/Hurt, low, noisy | heavy rubber stamp thunk, retro | nice |
| `heart_grow.wav` | Powerup x3 in a row, each higher | three rising 8-bit heartbeats, each bigger | nice |
| `music_box.mp3` | — | 6-second slow music box melody, sad but hopeful, Christmas feel | nice |

After exporting: put them in `public/assets/audio/sfx/`. Keep each under ~50 KB.

## E. Checklist by priority

**Must-have (game works without the rest):** A1 boss (1 frame is OK), A3 one
portrait, A4 snowglobe, B1 soul, B2 padlock, B3 bullets, C3 ransom note, the MUST
sound effects.

**Nice-to-have:** A2 cloak, A5–A6 broken globe and free Santa, other portraits,
C1 logo, the nice sound effects.
