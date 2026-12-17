# Asset Prompts: The Hollow Grinch (EX)

Ready-to-paste prompts for every asset still missing. Music is done (3 tracks in
Google Drive). Sizes and file names match `docs/superpowers/specs/2026-12-17-tech-spec.md`.

## How to get good pixel art out of an image model

1. **Make the boss first (A1).** Then attach that image as a reference to every later
   prompt ("same character as the attached image"). Gemini and ChatGPT both
   accept reference images; this keeps everything consistent.
2. **Ask for a transparent background** (already in every prompt). Your tool
   produced real transparency for the boss, which is the cleanest result. Check
   each image: if you see a gray-and-white **checkerboard** drawn into the
   picture, the tool faked it. Then regenerate with "solid flat magenta #FF00FF
   background" instead (not black: the dark outlines would vanish when keyed out).
3. **Don't name the games** in prompts. "Retro 16-bit pixel art RPG" gets the look
   and gives more original results.
4. **Clean up**: remove background (remove.bg, or magic wand in Aseprite / free
   Pixelorama / Photopea), then shrink to the target size with **nearest
   neighbor** (Photopea: Image → Image Size → Resample: Nearest Neighbor).
   Optionally reduce to ~16 colors. Save as PNG.
5. **Animation frames**: ask for "a sprite sheet with N frames side by side, same
   size, same position", or make frame 2 yourself by moving a few pixels.

All prompts below are **complete**: the style, palette and background are already
inside each one. Copy the whole block, paste, generate. For prompts that say
"the attached image", attach the image it names (the boss from A1, or the snowglobe from A4).

## A. Characters

### A1. Boss, EX battle form (`boss_ex_idle.png`, 2 frames, ~120×160 each) — MUST
Generate this one first; it becomes the reference for everything else.
```
Retro 16-bit pixel art sprite for a 2D RPG boss battle. A tall, lanky, grinning green furry Christmas villain with long thin arms and long fingers, smug glowing yellow eyes and a wide sneaky grin. He wears homemade armor made from cardboard boxes painted red and gold, held together with brown packing tape and shipping labels that say "FRAGILE" and "TO: BKK". A crooked red Santa hat with a white pom-pom. A cracked white bug-like knight mask with two short horns is strapped to his shoulder like a trophy. Green tinsel strands dangle around him. He holds a long candy cane sharpened into a sword. Proud, theatrical pose. Crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors (Grinch green #5FA83A, cardboard brown #B08050, gold #E8B830, candy crimson #FF2A55, white, black), strong dark outline, front-facing, centered, full body visible, transparent background (PNG with alpha), no text other than the labels, no watermark.
```

### A1b. Boss idle frame 2 (same file, second frame) — MUST
```
Using the attached image: the exact same character, same pose, same size, same position and same colors, but his chest is raised slightly as if breathing in, and the tinsel strands have swayed a little to the right. This is frame 2 of a 2-frame idle animation. Retro 16-bit pixel art, crisp hard-edged pixels, no anti-aliasing, no blur, same limited palette, strong dark outline, transparent background (PNG with alpha), no watermark.
```

### A2. Boss, cloaked disguise (`boss_cloak.png`, ~80×100) — nice
```
Using the attached image as the character reference: the same green villain, but hunched and hidden under a long tattered gray hooded cloak. Only two blank white glowing eye holes show in the shadow of the hood, plus a small tuft of green fur and the tip of a crooked red Santa hat poking out. He holds the sharpened candy cane like a small sword. Mysterious, small and a bit cute. Retro 16-bit pixel art sprite for a 2D RPG, crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors, strong dark outline, front-facing, centered, full body visible, transparent background (PNG with alpha), no text, no watermark.
```

### A3. Dialogue portraits (`portraits.png`, 4 frames, 48×48 each) — MUST (1 frame minimum)
```
Using the attached image as the character reference: a pixel art portrait sheet of the same green villain, head and shoulders only, in strict 1-bit style: pure white pixels on a pure black background, no gray, no color. Four square portraits in a single horizontal row, identical size and framing: 1) smug half-lidded grin, 2) panicked and sweating with wide eyes, 3) furious scowl with jagged glitchy edges, 4) embarrassed small smile with blush lines. Retro RPG dialogue box portrait style, crisp hard-edged pixels, no anti-aliasing, no text, no watermark.
```

### A4. Santa in snowglobe (`globe_santa.png`, 2 frames, ~64×80) — MUST
```
Retro 16-bit pixel art game prop, two frames side by side with identical size and position. A floating glass snowglobe on a small gold base, with a tiny grumpy Santa Claus trapped inside, little snowflakes inside the glass, and a small hanging tag under the globe that reads "BKK". Frame 1: Santa with arms crossed and puffed-out cheeks. Frame 2: the same, but Santa is knocking on the glass with his fist. Crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors (red, white, gold #E8B830, light blue glass highlights, black outline), strong dark outline, front-facing, centered, transparent background (PNG with alpha), no other text, no watermark.
```

### A5. Broken snowglobe (`globe_broken.png`, ~64×80) — nice
```
Using the attached snowglobe image as reference: the same snowglobe on its gold base, now shattered, with glass shards flying outward, an empty base, and a burst of snow and sparkles. No Santa inside. Retro 16-bit pixel art game prop, crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors, strong dark outline, centered, transparent background (PNG with alpha), no text, no watermark.
```

### A6. Free Santa (`santa_free.png`, ~40×48) — nice
```
Using the attached snowglobe image as reference for the character: the same tiny Santa Claus, now free and happy, jumping with both arms up, rosy cheeks and a big smile. Retro 16-bit pixel art sprite for a 2D RPG, crisp hard-edged pixels, no anti-aliasing, no blur, limited palette of about 16 colors, strong dark outline, front-facing, centered, full body visible, transparent background (PNG with alpha), no text, no watermark.
```

## B. Battle pieces

### B1. Player soul (`soul.png`, 2 frames, 16×16) — MUST
```
A tiny game icon of a glossy red Christmas ornament ball with a small gold cap, simple and iconic, designed to be read at 16 by 16 pixels. Two frames side by side with identical size and position: frame 1 red (#FF2A55) with a white shine dot, frame 2 the same ornament flashing pure white. Retro pixel art, crisp hard-edged pixels, no anti-aliasing, no blur, strong dark outline, centered, transparent background (PNG with alpha), no text, no watermark.
```
(At 16×16 it may be quicker to draw it yourself in Pixelorama.)

### B2. Padlock (`lock.png`, 2 frames, 16×18) — MUST
```
A tiny golden padlock game icon, designed to be read at 16 by 18 pixels. Two frames side by side with identical size and position: frame 1 closed, frame 2 open with the shackle popped up and a small white sparkle. Retro pixel art, gold #E8B830 with darker gold shading, crisp hard-edged pixels, no anti-aliasing, no blur, strong dark outline, centered, transparent background (PNG with alpha), no text, no watermark.
```

### B3. Bullets (one sheet, then cut into 5 files) — MUST
```
Retro pixel art projectile sprite sheet for a bullet-hell dodging game. Five separate objects in one horizontal row, evenly spaced, not touching: 1) a striped red and white candy cane, 2) a white six-pointed snowflake, 3) a shiny round Christmas ornament, red with a gold cap, 4) a small wrapped gift box, green with a red ribbon, 5) a small brown shipping label tag with "BKK" written on it. Bold readable shapes, bright saturated colors, each designed to be read at 8 to 24 pixels. Crisp hard-edged pixels, no anti-aliasing, no blur, strong dark outline, transparent background (PNG with alpha), no other text, no watermark.
```
Target sizes when cutting: cane 24×8, snowflake 12×12, ornament 12×12, gift
16×16, label 20×12. Save as `bullet_cane.png`, `bullet_flake.png`,
`bullet_ornament.png`, `bullet_gift.png`, `bullet_label.png`.

## C. Screens and props

### C1. Title logo (`title_logo.png`, ~480×120) — nice (can be plain text)
```
Retro pixel art video game title logo that reads exactly "THE HOLLOW GRINCH EX". Chunky blocky pixel letters, white fill with an emerald green #00FF66 outline and a crimson #FF2A55 drop shadow, a small red Santa hat on top of the letter G, a few white pixel snowflakes around it. Wide horizontal layout, crisp hard-edged pixels, no anti-aliasing, no blur, solid pure black #000000 background, no other text, no watermark.
```
Image models often misspell text; if so, set the title in Press Start 2P in code.

### C2. Battle background — drawn in code
A slowly scrolling perspective grid (emerald + crimson lines) with drifting
snowflakes. No image needed. If you want an image anyway:
```
Retro 16-bit pixel art battle backdrop for a 2D RPG, 640 by 480, pure black void with glowing emerald green #00FF66 and crimson #FF2A55 grid lines receding into perspective toward the horizon, faint floating white pixel snowflakes and tiny math symbols (plus, minus, times, divide), minimalist, crisp hard-edged pixels, no anti-aliasing, no characters, no text, no watermark.
```

### C3. Ransom note with QR (printed, not in the game) — MUST
```
A printable A5 portrait ransom note design on crumpled off-white paper. Letters cut out from colorful magazines and glued crooked spell: "UH OH. SOMEONE HIJACKED THE TREE. SCAN TO CONFRONT THE THIEF." Green fingerprints and a smudge of green tinsel on the paper, a bold red rubber stamp in the bottom corner reading "PROPERTY OF THE HOLLOW GRINCH". In the center, an empty plain white square with a thin black border, left blank for a QR code. Playful, funny, kid-friendly, flat top-down view, no watermark.
```
Then paste the QR into the white square (Canva or Google Docs), and add the short
URL under it and "Best played on a laptop."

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
