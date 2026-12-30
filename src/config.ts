import type { ActId, GiftSpot, ItemId, Line, Question, QuizTier, WaveTier } from "./types";

/** Debug URL params (?scene=, ?run=, ?locks=, ?god=, ?tier=). Turn off before Christmas. */
export const DEBUG_ALLOWED = true;

/** Where the emergency-drop gift is hidden. Edit this one word at the hotel. */
export const GIFT_SPOT: GiftSpot = "wardrobe";

export const PLAYER = { maxHp: 20, invulnMs: 1000, speed: 120 } as const;

/** Her name, used in a few lines and on the manifest. */
export const PLAYER_NAME = "Veronika";

export const BOSS = {
  name: "THE HOLLOW GRINCH (EX)",
  maxHp: 250,
  fightDamage: 50,
  critDamage: 55,
  /** FIGHT hits that knock him out (5 × 50 = 250). */
  hitsToKill: 5,
} as const;

export const LOCK_COUNT = 6;

/**
 * Tier per lock (design doc §7): [fought right before, didn't fight].
 * Index = lock number − 1.
 */
export const TIER_TABLE: readonly (readonly [QuizTier, QuizTier])[] = [
  [1, 1],
  [1, 1],
  [2, 3],
  [2, 3],
  [3, 4],
  [3, 4],
];

/**
 * EX+ (unlocked after the first full clear): no intro, harder lock tiers (T4 from lock 3),
 * a tougher boss. The first playthrough keeps the tables above.
 */
export const EX_PLUS = {
  bossMaxHp: 300,
  /** FIGHT hits that knock him out in EX+ (6 × 50 = 300). */
  hitsToKill: 6,
  tierTable: [
    [1, 2],
    [2, 3],
    [3, 4],
    [3, 4],
    [4, 4],
    [4, 4],
  ] as readonly (readonly [QuizTier, QuizTier])[],
} as const;

/** Taunt shown before a lock when she didn't fight first (lock index → taunt). */
export const TAUNT_AT: Readonly<Partial<Record<number, 1 | 2>>> = { 2: 1, 4: 2 };

/** HP lost on a wrong answer, by question tier. */
export const WRONG_DAMAGE: Readonly<Record<QuizTier, number>> = { 1: 5, 2: 5, 3: 5, 4: 5 };

/** Wrong answers on the same lock before its next question drops one tier. */
export const MISSES_PER_TIER_DROP = 2;

export const WAVES: Readonly<
  Record<WaveTier, { readonly seconds: number; readonly damage: number }>
> = {
  0: { seconds: 4, damage: 1 },
  1: { seconds: 5, damage: 1 },
  2: { seconds: 6, damage: 2 },
  3: { seconds: 7, damage: 2 },
  4: { seconds: 8, damage: 3 },
};

/**
 * Boss attack tier on ordinary turns (FIGHT, ACT, ITEM), indexed by FIGHT hits landed so far
 * (0..4). Gets harder as the boss gets angrier, but stays below the math locks' EX tier 4.
 */
export const FIGHT_WAVE_TIERS: readonly WaveTier[] = [0, 1, 1, 2, 3];
/** Ordinary turns in Run 2 start at least at this tier. */
export const RUN2_MIN_WAVE_TIER: WaveTier = 1;
/** Waves at this tier or above open with the boss's attack animation. */
export const BOSS_ATTACK_ANIM_TIER: WaveTier = 3;

export const ITEMS: Readonly<
  Record<ItemId, { readonly name: string; readonly heal: number; readonly text: string }>
> = {
  noodles: { name: "Mama Noodles", heal: 10, text: "You slurp the Mama noodles. Recovered 10 HP!" },
  pizza: {
    name: "Pepperoni Pizza",
    heal: 15,
    text: "Pepperoni pizza. Still warm somehow. Recovered 15 HP!",
  },
  waffle: { name: "HK Waffle", heal: 8, text: "Hong Kong waffle. Bubbly. Recovered 8 HP!" },
};

export const ACTS: Readonly<
  Record<ActId, { readonly name: string; readonly variants: readonly (readonly Line[])[] }>
> = {
  check: {
    name: "Check",
    variants: [
      [
        {
          speaker: "narrator",
          text: "THE HOLLOW GRINCH (EX). ATK 8, DEF 2. His armor is 90% cardboard, 10% confidence.",
        },
      ],
      [
        {
          speaker: "narrator",
          text: "THE HOLLOW GRINCH (EX). Likes: tape, stealing, loud music. Dislikes: math, hugs.",
        },
      ],
      [
        {
          speaker: "narrator",
          text: "THE HOLLOW GRINCH (EX). Weak spot: kindness. Probably. Nobody has ever tried.",
        },
      ],
      [
        {
          speaker: "narrator",
          text: "THE HOLLOW GRINCH (EX). His clipboard is full of math. He looks proud of it.",
        },
      ],
    ],
  },
  santa: {
    name: "Ask Santa",
    variants: [
      [{ speaker: "santa", text: "Mmmph! It's very cozy in here but the snow is FAKE!" }],
      [{ speaker: "santa", text: "Psst! Hitting him makes him grumpy. Being NICE confuses him." }],
      [{ speaker: "santa", text: "I've been stuck in here since Tuesday. Is it New Year yet?" }],
      [{ speaker: "santa", text: "Ho ho... ho? Could someone shake the globe? I'm bored." }],
      [{ speaker: "santa", text: "Each lock on this globe is a math question. You've got this!" }],
      [
        {
          speaker: "santa",
          text: `${PLAYER_NAME}! Over here! Don't let the green guy see me waving!`,
        },
      ],
    ],
  },
  mock: {
    name: "Mock Hallownest",
    variants: [
      [
        {
          speaker: "grinch",
          mood: "angry",
          text: "Hallownest was RIGGED! The bugs were on your side!",
        },
        { speaker: "grinch", mood: "sweating", text: "...I practiced for a whole YEAR, you know." },
      ],
      [
        { speaker: "narrator", text: "You remind him his Hallownest fight had only ONE attack." },
        {
          speaker: "grinch",
          mood: "angry",
          text: "It had THREE! I just never got to use the other two!",
        },
      ],
      [
        { speaker: "narrator", text: "You call his armor 'a recycling bin with feelings'." },
        { speaker: "grinch", mood: "angry", text: "It's ARTISANAL cardboard! Hand-taped!" },
      ],
      [
        { speaker: "narrator", text: "You hum a Hollow Knight tune." },
        { speaker: "grinch", mood: "sweating", text: "Stop! That song gives me flashbacks!" },
      ],
    ],
  },
  snack: {
    name: "Offer Snack",
    variants: [
      [
        { speaker: "narrator", text: "You offer a cookie." },
        { speaker: "grinch", mood: "blushing", text: "...Is that homemade? No! Focus!" },
        { speaker: "narrator", text: "(He pockets it anyway.)" },
      ],
      [
        { speaker: "narrator", text: "You offer a candy cane." },
        {
          speaker: "grinch",
          mood: "sweating",
          text: "Is it poisoned? ...Is it peppermint? ...I'll allow it.",
        },
      ],
      [
        { speaker: "narrator", text: "You offer hot cocoa." },
        {
          speaker: "grinch",
          mood: "blushing",
          text: "With the tiny marshmallows?! ...I mean, ew. Leave it there.",
        },
      ],
      [
        { speaker: "narrator", text: "You offer a gingerbread man." },
        {
          speaker: "grinch",
          mood: "sweating",
          text: "He's looking at me. Why is he LOOKING at me?",
        },
      ],
    ],
  },
};

export const SCRIPT = {
  intro: [
    {
      speaker: "grinch",
      mood: "smug",
      text: `So, ${PLAYER_NAME}... you beat me in Hallownest last year?`,
    },
    {
      speaker: "grinch",
      mood: "angry",
      text: "Let's settle this PROPERLY! My taped-up armor is INVINCIBLE!",
    },
  ],
  /** Back after a reload (Continue on the title screen). */
  continued: [
    {
      speaker: "grinch",
      mood: "smug",
      text: "Oh, you're BACK? Good. I used the break to re-tape EVERYTHING.",
    },
  ],
  /** First line of an EX+ replay (no intro). */
  exPlusIntro: [
    {
      speaker: "grinch",
      mood: "angry",
      text: `YOU again, ${PLAYER_NAME}?! Fine. EX+ MODE. Extra tape. Extra HP. EXTRA MATH.`,
    },
  ],
  run2Intro: [
    {
      speaker: "grinch",
      mood: "sweating",
      text: "HOLD ON. Why does everything smell like pixel dust...?",
    },
    { speaker: "grinch", mood: "smug", text: "Anyway! Round two!" },
  ],
  mercyRun1: [
    { speaker: "narrator", text: "You offered MERCY. The Grinch is too busy gloating to notice." },
  ],
  fightMiss: [
    "HA! Missed me! My armor is too FAST!",
    "Whoosh! Was that a breeze? Felt like a breeze.",
    "Missed! I've been doing Grinch yoga.",
    "You hit my shadow. My shadow says ouch. I don't.",
  ],
  /** Boss reaction after a FIGHT hit, one pool per hit (1st..4th); the 5th knocks him down. */
  fightReact: [
    [
      "OW! That's my good cardboard!",
      "Hey! I JUST taped that!",
      "Ha! Barely a scratch! ...Okay, a medium scratch.",
    ],
    [
      "You'll pay for that tape!",
      "My armor! It cost me THREE rolls of tape!",
      "Stop that! I bruise like a gingerbread man!",
    ],
    [
      "Is that a crack? No. That's a DESIGN feature.",
      "Okay. OKAY. That one actually hurt.",
      "My armor is held together by hope and stickers now!",
    ],
    [
      "My HP bar is doing the scary color!",
      "One more and I'm... no, no, I'm FINE. Totally fine.",
      "If I fall, you'll NEVER find your gifts! Think about THAT!",
    ],
  ],
  /** Boss line after she uses an item (before his attack). */
  itemReact: [
    "Hey! No snacking during MY boss fight!",
    "Healing? That's cheating! ...Is it? I never read the rules.",
    "Enjoy it while it lasts! My next attack is extra pointy!",
    "Did you bring enough for everyone? No? RUDE.",
    "Fine, heal up. I'll just steal THAT next year too.",
  ],
  /** Narrator text on the menu, picked by what's going on. */
  menuFlavor: [
    "The Grinch adjusts his cardboard armor.",
    "Santa knocks on the glass.",
    "Smells like tape and gingerbread.",
    "The Grinch counts the stolen gifts. Then counts them again.",
    "The Grinch's clipboard says: TO DO: be mean, ruin New Year, buy tape.",
    "Santa draws a smiley face on the inside of the glass.",
    "The Grinch hums a villain song. Off key.",
    "Somewhere far away, a reindeer sighs.",
    "The Grinch is pretending he isn't nervous.",
  ],
  menuHurt: [
    "The Grinch holds his armor together with one hand.",
    "A piece of cardboard falls off. The Grinch kicks it away.",
    "The Grinch is breathing like he just climbed a chimney.",
  ],
  menuLocks: [
    "The Grinch keeps glancing at the snow globe.",
    "The Grinch quietly re-tapes a padlock.",
    "Santa gives you a thumbs up through the glass.",
  ],
  menuAllOpen: ["The Grinch can't look you in the eye. Maybe show some MERCY?"],
  fakeDeath: [
    {
      speaker: "grinch",
      mood: "sweating",
      text: "Without me... you'll never know... where your gifts are...",
    },
  ],
  fakeDeathSanta: [{ speaker: "santa", text: "...Okay. Well. That solved nothing." }],
  santaHint: [
    { speaker: "santa", text: "Kid. Maybe stop hitting the green guy and try being... nice?" },
  ],
  soulBreak: [
    { speaker: "santa", text: `Get up, ${PLAYER_NAME}! The cookies are counting on you.` },
  ],
  /** {n} is replaced with the lock number (1..6). */
  lockIntro: [
    "Let's see you crack THIS!",
    "Padlock number {n}! Bet you can't count that high.",
    "I wrote this one myself. With a crayon. A SCARY crayon.",
    "Quiz time! No calculators! I hid them all!",
    "Solve this and I'll... THINK about it.",
    "Math! Everybody's worst enemy! Mwahaha!",
  ],
  taunt1: [
    {
      speaker: "grinch",
      mood: "smug",
      text: "Oh, you're NOT going to fight me? Are you so weak? Then I have to challenge you even MORE!",
    },
  ],
  taunt2: [
    {
      speaker: "grinch",
      mood: "angry",
      text: "Still refusing to swing? Fine. MAXIMUM SECURITY. Don't cry to Santa!",
    },
  ],
  cooldown: [
    { speaker: "grinch", mood: "angry", text: "OW! Hey, you actually dented my cardboard!" },
    {
      speaker: "grinch",
      mood: "sweating",
      text: "...Ugh, fine, let me re-tape my clipboard before this next lock...",
    },
  ],
  lockOpened: [
    "NO! That was my FAVORITE padlock!",
    "Lucky guess. Totally lucky.",
    "Santa, stop cheering, it's embarrassing.",
    "Fine! FINE! But that was the EASY one!",
    "How?! I hid that answer under my bed!",
    "Click. I hate that sound now.",
    "Are you using a calculator? ...Show me your hands.",
    "Who taught you math?! Was it Santa? IT WAS SANTA.",
    `Okay, ${PLAYER_NAME}, that one was actually impressive. DON'T tell anyone I said that.`,
  ],
  /** {answer} is replaced with the right answer. */
  wrongAnswer: [
    "HA! Even my socks know that's wrong! It was {answer}!",
    "Wrong! It was {answer}! I'll add that to my Naughty Spreadsheet.",
    "It was {answer}, you festive failure!",
    "Nope! It was {answer}. Want me to write it on a candy cane?",
    "Bzzzt! {answer}! My clipboard never lies!",
    "So close! ...No, not really. It was {answer}.",
    "It was {answer}! Even the snowflakes knew that one!",
    "Wrong-a-ding-dong! The answer was {answer}!",
    `It was {answer}! Write that down, ${PLAYER_NAME}. On your HAND.`,
  ],
  allLocksOpen: [
    {
      speaker: "grinch",
      mood: "blushing",
      text: "Six locks... you opened all six... Nobody ever tried that hard to talk to me.",
    },
  ],
  spare: [
    { speaker: "santa", text: `FREEDOM! Thank you, ${PLAYER_NAME}! Okay, about your presents...` },
  ],
} as const satisfies Record<
  string,
  readonly Line[] | readonly string[] | readonly (readonly string[])[] | string
>;

/**
 * Gifts listed on the shipping manifest, one line each (name up to ~26 characters).
 * Empty for now (Raiden hasn't decided); e.g. { name: "LEGO SET", qty: 1 }.
 */
export const MANIFEST_GIFTS: readonly { readonly name: string; readonly qty: number }[] = [];

const dots = (label: string, width: number): string =>
  label + " " + ".".repeat(Math.max(3, width - label.length - 1));

export const MANIFEST: readonly string[] = [
  "SHIPPING MANIFEST #NY-2027",
  `${dots("TO:", 17)} ${PLAYER_NAME.toUpperCase()}`,
  "STATUS: ......... SAFE & SOUND",
  "DESTINATION: .... BANGKOK (HOME)",
  ...MANIFEST_GIFTS.map((g) => `  ${dots(g.name, 28)} x${String(g.qty)}`),
  "NOTE: Too big for luggage. All main gifts",
  "are waiting for you back home!",
];

export const RIDDLES: Readonly<Record<GiftSpot, readonly string[]>> = {
  suitcase: [
    "I flew with you but never got a seat.",
    "I'm stuffed with socks and smell like feet.",
    "Unzip my belly, look inside:",
    "that's where the Emergency Drop supplies hide.",
  ],
  pillow: [
    "Every night I hold your head,",
    "the softest guard upon your bed.",
    "Lift me up and you will see",
    "what the Grinch left under me.",
  ],
  wardrobe: [
    "I'm tall and wooden, full of hangers,",
    "I keep your clothes from dust and dangers.",
    "Slide my door and raise your eyes:",
    "a box of stars is my surprise!",
  ],
  underbed: [
    "I'm dark and low and flat and wide,",
    "where socks and monsters like to hide.",
    "Get on your knees and take a peek",
    "at the treasure that you seek.",
  ],
  fridge: [
    "I'm small and cold, I hum all night,",
    "my snacks cost more than they should, alright?",
    "Open my door (the chill won't bite),",
    "the gift is chilling just inside.",
  ],
  bathtub: [
    "I'm where you splash but I'm not the sea,",
    "no fish or sharks swim inside me.",
    "Pull back the curtain, look and see.",
  ],
};

export const END_CARD = {
  title: "THE END",
  line: "Happy New Year from the Grinch (who is now on the Nice list, probably)",
  credits: "Made by Dad · Tested by Mom · Inspired by Nika",
} as const;

export const PAUSE_TEXT = {
  title: "PAUSED",
  hint: "P, Esc or Z: continue",
} as const;

/** Title screen menu labels. */
export const TITLE_MENU = {
  continue: "CONTINUE",
  newGame: "NEW GAME",
  newGameExPlus: "NEW GAME (EX+)",
  hint: "Z = confirm · X = back · arrows = move · P = pause · M = mute · F = fullscreen",
} as const;

/** Pixel-art photo of the real gifts under the tree at home (public/assets/img/home_tree.png, 104×192, 2×). */
export const HOME_PHOTO = {
  title: "MEANWHILE, IN BANGKOK...",
  lines: [
    `Your REAL gifts are under the tree at home, waiting for you, ${PLAYER_NAME}!`,
    "(Santa counted them twice. They're all there.)",
    "But one small gift flew here with you...",
  ],
  /** Centre of the text column right of the photo. */
  textX: 438,
} as const;

/**
 * Pixel-art photo of the real hiding place, shown after the riddle (public/assets/img/gift_spot.png,
 * 208×176, drawn at 2×). `gift` is the box's rectangle in image pixels, highlighted on screen.
 */
export const GIFT_PHOTO = {
  title: "EMERGENCY DROP: PHOTO EVIDENCE",
  caption: "Something starry is hiding on the shelf...",
  gift: { x: 80, y: 72, w: 26, h: 38 },
} as const;

/** "Naughty/Nice report card" shown after THE END. */
export const REPORT = {
  title: "NAUGHTY / NICE REPORT CARD",
  locks: "Locks opened",
  wrong: "Wrong answers",
  soulBreaks: "Times knocked out",
  fakeDeaths: "Times the Grinch 'died'",
  perfect: "PERFECT! 6/6 with zero mistakes. Santa adds you to the SUPER-NICE list!",
  nice: "Verdict: NICE. Santa is very proud. The Grinch is... also a little proud.",
  chaotic: "Verdict: NICE (with a sprinkle of chaos). The gifts are safe anyway!",
  again: "Z: play again in EX+ mode",
} as const;

/** localStorage key for the saved battle (Continue after a reload). */
export const SAVE_STORAGE_KEY = "hollow-grinch-save";
/** localStorage key set after the first full clear (unlocks EX+). */
export const CLEARED_STORAGE_KEY = "hollow-grinch-cleared";

/** localStorage key for question IDs she has already seen (across replays). */
export const SEEN_STORAGE_KEY = "hollow-grinch-seen-questions";

/** Question pools: docs/math-challenges.md. */
export const QUESTIONS: readonly Question[] = [
  {
    id: "T1-01",
    tier: 1,
    text: "I stole 7 red gifts and 8 green ones. How many gifts?",
    answer: 15,
  },
  { id: "T1-02", tier: 1, text: "I had 12 candy canes and ate 5. How many are left?", answer: 7 },
  { id: "T1-03", tier: 1, text: "6 sacks with 4 gifts each. How many gifts?", answer: 24 },
  { id: "T1-04", tier: 1, text: "3 reindeer, each with 9 bells. How many bells?", answer: 27 },
  {
    id: "T1-05",
    tier: 1,
    text: "9 elves are guarding the gifts. 7 more arrive. How many elves now?",
    answer: 16,
  },
  { id: "T1-06", tier: 1, text: "Santa baked 20 cookies. I ate 8. How many are left?", answer: 12 },
  {
    id: "T1-07",
    tier: 1,
    text: "5 stockings with 6 candies in each. How many candies?",
    answer: 30,
  },
  { id: "T1-08", tier: 1, text: "8 trees with 7 ornaments each. How many ornaments?", answer: 56 },
  {
    id: "T1-09",
    tier: 1,
    text: "I hid 14 gifts in the attic and 9 in the cellar. How many did I hide?",
    answer: 23,
  },
  {
    id: "T1-10",
    tier: 1,
    text: "A snowman needs 3 coal buttons. How many buttons for 7 snowmen?",
    answer: 21,
  },
  { id: "T1-11", tier: 1, text: "I had 30 bows and used 13. How many are left?", answer: 17 },
  {
    id: "T1-12",
    tier: 1,
    text: "4 elves each wrap 8 gifts. How many gifts are wrapped?",
    answer: 32,
  },
  {
    id: "T1-13",
    tier: 1,
    text: "Santa has 18 cookies for 3 reindeer, shared equally. How many each?",
    answer: 6,
  },
  {
    id: "T1-14",
    tier: 1,
    text: "I took 6 stockings from each of 5 houses. How many stockings?",
    answer: 30,
  },
  {
    id: "T1-15",
    tier: 1,
    text: "A string has 25 lights. I broke 9. How many still shine?",
    answer: 16,
  },
  { id: "T2-01", tier: 2, text: "48 gifts split evenly into 6 sacks. Gifts per sack?", answer: 8 },
  { id: "T2-02", tier: 2, text: "A candy cane costs 15 baht. How much for 7?", answer: 105 },
  { id: "T2-03", tier: 2, text: "63 cookies shared equally by 9 elves. How many each?", answer: 7 },
  {
    id: "T2-04",
    tier: 2,
    text: "I threw 25 snowballs, then 37 more. How many snowballs?",
    answer: 62,
  },
  {
    id: "T2-05",
    tier: 2,
    text: "100 lights on the tree, 36 are broken. How many work?",
    answer: 64,
  },
  {
    id: "T2-06",
    tier: 2,
    text: "8 rows of presents with 9 in each row. How many presents?",
    answer: 72,
  },
  {
    id: "T2-07",
    tier: 2,
    text: "A sled costs 45 baht to rent per hour. How much for 4 hours?",
    answer: 180,
  },
  { id: "T2-08", tier: 2, text: "72 ornaments packed in boxes of 8. How many boxes?", answer: 9 },
  {
    id: "T2-09",
    tier: 2,
    text: "I stole 125 gifts on Monday and 75 on Tuesday. How many in total?",
    answer: 200,
  },
  { id: "T2-10", tier: 2, text: "12 reindeer, each with 4 legs. How many legs?", answer: 48 },
  {
    id: "T2-11",
    tier: 2,
    text: "There are 90 cookies. Santa eats a third. How many are left?",
    answer: 60,
  },
  { id: "T2-12", tier: 2, text: "A gift costs 250 baht. How much do 3 gifts cost?", answer: 750 },
  {
    id: "T2-13",
    tier: 2,
    text: "56 elves stand in 7 equal lines. How many in each line?",
    answer: 8,
  },
  { id: "T2-14", tier: 2, text: "I have 500 baht and spend 185. How much is left?", answer: 315 },
  {
    id: "T2-15",
    tier: 2,
    text: "Each sack holds 11 gifts. How many gifts in 9 sacks?",
    answer: 99,
  },
  {
    id: "T3-01",
    tier: 3,
    text: "The sleigh flies 120 km per hour. How far in 2.5 hours?",
    answer: 300,
  },
  { id: "T3-02", tier: 3, text: "3 × (8 + 4) - 10 = ?", answer: 26 },
  {
    id: "T3-03",
    tier: 3,
    text: "A Lego set costs 1200 baht. It's 25% off. New price?",
    answer: 900,
  },
  { id: "T3-04", tier: 3, text: "4 × ? + 6 = 30. What is ?", answer: 6 },
  {
    id: "T3-05",
    tier: 3,
    text: "Half of my gifts are red, a quarter are green, and the other 10 are blue. How many gifts?",
    answer: 40,
  },
  { id: "T3-06", tier: 3, text: "(20 - 4) ÷ 2 + 5 × 3 = ?", answer: 23 },
  {
    id: "T3-07",
    tier: 3,
    text: "Each reindeer eats 3 carrots an hour. How many carrots do 9 reindeer eat in 4 hours?",
    answer: 108,
  },
  {
    id: "T3-08",
    tier: 3,
    text: "I have 200 baht and buy 3 toys at 45 baht each. How much change?",
    answer: 65,
  },
  { id: "T3-09", tier: 3, text: "5 × ? - 8 = 37. What is ?", answer: 9 },
  { id: "T3-10", tier: 3, text: "10% of 450, plus 20% of 50 = ?", answer: 55 },
  {
    id: "T3-11",
    tier: 3,
    text: "A board game costs 800 baht. It's 10% off. New price?",
    answer: 720,
  },
  { id: "T3-12", tier: 3, text: "2 × (15 - 6) + 4 × 3 = ?", answer: 30 },
  { id: "T3-13", tier: 3, text: "? ÷ 3 + 5 = 12. What is ?", answer: 21 },
  {
    id: "T3-14",
    tier: 3,
    text: "A train of 6 sleighs carries 35 gifts in each sleigh. 40 gifts fall off. How many are left?",
    answer: 170,
  },
  {
    id: "T3-15",
    tier: 3,
    text: "A third of 60 elves are sleeping. Half of the rest are eating. How many are eating?",
    answer: 20,
  },
  {
    id: "T3-16",
    tier: 3,
    text: "Snow falls 4 cm every hour. It is already 15 cm deep. How deep after 6 hours?",
    answer: 39,
  },
  { id: "T3-17", tier: 3, text: "What is 3/4 of 96?", answer: 72 },
  { id: "T3-18", tier: 3, text: "100 - 7 × 8 + 6 = ?", answer: 50 },
  {
    id: "T3-19",
    tier: 3,
    text: "I buy 4 gifts at 125 baht each and pay with 1000 baht. How much change?",
    answer: 500,
  },
  {
    id: "T3-20",
    tier: 3,
    text: "A box lid is a rectangle, 12 cm long and 7 cm wide. What is its perimeter in cm?",
    answer: 38,
  },
  {
    id: "T4-01",
    tier: 4,
    text: "I taped 1/3 of the gifts on Monday and 1/4 of all the gifts on Tuesday. 30 gifts are still untaped. How many gifts in total?",
    answer: 72,
  },
  {
    id: "T4-02",
    tier: 4,
    text: "Three whole numbers in a row (like 4, 5, 6) add up to 87. What is the biggest one?",
    answer: 30,
  },
  {
    id: "T4-03",
    tier: 4,
    text: "Two numbers add up to 50. One is 14 more than the other. What is the bigger one?",
    answer: 32,
  },
  {
    id: "T4-04",
    tier: 4,
    text: "An elf is 3 times as old as a reindeer. In 10 years the elf will be twice as old as the reindeer. How old is the elf now?",
    answer: 30,
  },
  {
    id: "T4-05",
    tier: 4,
    text: "The price of a sled went up by 20% and is now 360 baht. What was the old price?",
    answer: 300,
  },
  {
    id: "T4-06",
    tier: 4,
    text: "A gift box lid is a rectangle with a perimeter of 30 cm. Its length is twice its width. What is its area in cm²?",
    answer: 50,
  },
  {
    id: "T4-07",
    tier: 4,
    text: "I think of a number, double it, add 6, and get 50. What is my number?",
    answer: 22,
  },
  {
    id: "T4-08",
    tier: 4,
    text: "Elves and reindeer: 30 heads and 90 legs in total. Elves have 2 legs, reindeer 4. How many reindeer?",
    answer: 15,
  },
  {
    id: "T4-09",
    tier: 4,
    text: "A sleigh flies 60 km in 20 minutes. How many km in 2 hours at the same speed?",
    answer: 360,
  },
  {
    id: "T4-10",
    tier: 4,
    text: "5 elves wrap 100 gifts in 4 hours. How many gifts do 10 elves wrap in 6 hours?",
    answer: 300,
  },
  {
    id: "T4-11",
    tier: 4,
    text: "The average of 4 numbers is 15. Three of them are 10, 12 and 20. What is the fourth?",
    answer: 18,
  },
  {
    id: "T4-12",
    tier: 4,
    text: "Candy canes cost 3 for 20 baht. How much do 15 candy canes cost?",
    answer: 100,
  },
  {
    id: "T4-13",
    tier: 4,
    text: "Santa is 4 times as old as his elf helper. Together they are 125 years old. How old is Santa?",
    answer: 100,
  },
  {
    id: "T4-14",
    tier: 4,
    text: "I sell gifts: 2/5 on Monday and half of the rest on Tuesday. 45 are left. How many did I start with?",
    answer: 150,
  },
  {
    id: "T4-15",
    tier: 4,
    text: "A box lid is a square with an area of 81 cm². What is its perimeter in cm?",
    answer: 36,
  },
];
