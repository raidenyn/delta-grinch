# Math Challenges: The Hollow Grinch (EX)

The six math locks the Grinch throws at her in Run 2. Split out of the design doc
so they can be discussed and tuned separately. Status: **v3, under discussion
with Raiden.** Level: same as the first version (v1); the harder v2 was reverted.

## How a lock works
- 6 locks, Q1 to Q6. She types a whole-number answer on the keyboard.
- Q1 and Q2 are always Tier 1. Q3 to Q6 use the "Calm" tier or the "Boost/EX"
  tier depending on whether she landed a FIGHT hit right before the lock (tier
  rules: design doc section 7).
- Tiers: 1 super easy, 2 medium, 3 hard, 4 EX (hardest).

## Wrong answers (rule decided by Raiden, 2026-12-17)
- **One try per question.** A wrong answer **damages her** and the turn ends; the
  lock stays shut and the game goes on to the next round (menu).
- Next time she picks MERCY for that same lock, she gets a **new question** of the
  tier that applies then (never the same question twice in one playthrough).
- Damage by tier: Tier 1 → 2 HP, Tier 2 → 3 HP, Tier 3 → 4 HP, Tier 4 → 5 HP
  (out of 20). If HP hits 0, the normal soul-break rule applies: she restarts the
  turn with full HP and keeps all opened locks. **[Claude's call]**
- After a wrong answer the Grinch gloats and reveals the answer ("It was 26, you
  festive failure!"), so she learns something. **[Claude's call]**
- **Safety net [Claude's call]:** after 2 wrong answers on the same lock, that
  lock's next question drops one tier (never below Tier 1). Keeps a stuck run
  from dragging on.
- No Santa hints and no multiple-choice fallback any more.

## Question pools
Questions are drawn at random from the pool of the needed tier, without repeats.
If a pool ever runs out, reuse the least recently shown question.

Pool sizes: Tier 1 × 8, Tier 2 × 6, Tier 3 × 10, Tier 4 × 6 (30 total). The first
six are the original v1 questions.

### Tier 1 (super easy)
| ID | Question | Answer |
|---|---|---|
| T1-01 | I stole 7 red gifts and 8 green ones. How many gifts? | 15 |
| T1-02 | I had 12 candy canes and ate 5. How many are left? | 7 |
| T1-03 | 6 sacks with 4 gifts each. How many gifts? | 24 |
| T1-04 | 3 reindeer, each with 9 bells. How many bells? | 27 |
| T1-05 | 9 elves are guarding the gifts. 7 more arrive. How many elves now? | 16 |
| T1-06 | Santa baked 20 cookies. I ate 8. How many are left? | 12 |
| T1-07 | 5 stockings with 6 candies in each. How many candies? | 30 |
| T1-08 | 8 trees with 7 ornaments each. How many ornaments? | 56 |

### Tier 2 (medium)
| ID | Question | Answer |
|---|---|---|
| T2-01 | 48 gifts split evenly into 6 sacks. Gifts per sack? | 8 |
| T2-02 | A candy cane costs 15 baht. How much for 7? | 105 |
| T2-03 | 63 cookies shared equally by 9 elves. How many each? | 7 |
| T2-04 | I threw 25 snowballs, then 37 more. How many snowballs? | 62 |
| T2-05 | 100 lights on the tree, 36 are broken. How many work? | 64 |
| T2-06 | 8 rows of presents with 9 in each row. How many presents? | 72 |

### Tier 3 (hard)
| ID | Question | Answer |
|---|---|---|
| T3-01 | The sleigh flies 120 km per hour. How far in 2.5 hours? | 300 |
| T3-02 | 3 × (8 + 4) − 10 = ? | 26 |
| T3-03 | A Lego set costs 1200 baht. It's 25% off. New price? | 900 |
| T3-04 | 4 × ? + 6 = 30. What is ? | 6 |
| T3-05 | Half of my gifts are red, a quarter are green, and the other 10 are blue. How many gifts? | 40 |
| T3-06 | (20 − 4) ÷ 2 + 5 × 3 = ? | 23 |
| T3-07 | Each reindeer eats 3 carrots an hour. How many carrots do 9 reindeer eat in 4 hours? | 108 |
| T3-08 | I have 200 baht and buy 3 toys at 45 baht each. How much change? | 65 |
| T3-09 | 5 × ? − 8 = 37. What is ? | 9 |
| T3-10 | 10% of 450, plus 20% of 50 = ? | 55 |

### Tier 4 (EX)
| ID | Question | Answer |
|---|---|---|
| T4-01 | I taped 1/3 of the gifts on Monday and 1/4 of all the gifts on Tuesday. 30 gifts are still untaped. How many gifts in total? | 72 |
| T4-02 | Three numbers in a row add up to 87. What is the biggest one? | 30 |
| T4-03 | Two numbers add up to 50. One is 14 more than the other. What is the bigger one? | 32 |
| T4-04 | An elf is 3 times as old as a reindeer. In 10 years the elf will be twice as old as the reindeer. How old is the elf now? | 30 |
| T4-05 | The price of a sled went up by 20% and is now 360 baht. What was the old price? | 300 |
| T4-06 | A gift box has a perimeter of 30 cm. Its length is twice its width. What is its area in cm²? | 50 |

## Answer check (for the code)
T1: 7+8, 12−5, 6×4, 3×9, 9+7, 20−8, 5×6, 8×7.
T2: 48÷6, 15×7, 63÷9, 25+37, 100−36, 8×9.
T3: 120×2.5; 3×12−10; 1200×0.75; (30−6)÷4; red+green = 3/4 so 10 = 1/4 → 40;
16÷2+15; 3×9×4; 200−135; (37+8)÷5; 45+10.
T4: left = 1 − 1/3 − 1/4 = 5/12 → 30×12/5 = 72; 28+29+30; (50+14)÷2;
e=3r, 3r+10 = 2(r+10) → r=10, e=30; 360÷1.2; w+2w = 15 → 5 × 10.
