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
**Replays [Claude's call]:** the IDs she has already seen are saved in
`localStorage`, so a second or third playthrough gets fresh questions too. Only
when a pool is used up does it start over (least recently shown first).

Pool sizes: Tier 1 × 15, Tier 2 × 15, Tier 3 × 20, Tier 4 × 15 (65 total).
One normal run uses about 6 to 9 questions, so this covers roughly 7 full replays.
The original v1 questions are T1-01..04, T2-01..02, T3-01..04 and T4-01..02.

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
| T1-09 | I hid 14 gifts in the attic and 9 in the cellar. How many did I hide? | 23 |
| T1-10 | A snowman needs 3 coal buttons. How many buttons for 7 snowmen? | 21 |
| T1-11 | I had 30 bows and used 13. How many are left? | 17 |
| T1-12 | 4 elves each wrap 8 gifts. How many gifts are wrapped? | 32 |
| T1-13 | Santa has 18 cookies for 3 reindeer, shared equally. How many each? | 6 |
| T1-14 | I took 6 stockings from each of 5 houses. How many stockings? | 30 |
| T1-15 | A string has 25 lights. I broke 9. How many still shine? | 16 |

### Tier 2 (medium)
| ID | Question | Answer |
|---|---|---|
| T2-01 | 48 gifts split evenly into 6 sacks. Gifts per sack? | 8 |
| T2-02 | A candy cane costs 15 baht. How much for 7? | 105 |
| T2-03 | 63 cookies shared equally by 9 elves. How many each? | 7 |
| T2-04 | I threw 25 snowballs, then 37 more. How many snowballs? | 62 |
| T2-05 | 100 lights on the tree, 36 are broken. How many work? | 64 |
| T2-06 | 8 rows of presents with 9 in each row. How many presents? | 72 |
| T2-07 | A sled costs 45 baht to rent per hour. How much for 4 hours? | 180 |
| T2-08 | 72 ornaments packed in boxes of 8. How many boxes? | 9 |
| T2-09 | I stole 125 gifts on Monday and 75 on Tuesday. How many in total? | 200 |
| T2-10 | 12 reindeer, each with 4 legs. How many legs? | 48 |
| T2-11 | There are 90 cookies. Santa eats a third. How many are left? | 60 |
| T2-12 | A gift costs 250 baht. How much do 3 gifts cost? | 750 |
| T2-13 | 56 elves stand in 7 equal lines. How many in each line? | 8 |
| T2-14 | I have 500 baht and spend 185. How much is left? | 315 |
| T2-15 | Each sack holds 11 gifts. How many gifts in 9 sacks? | 99 |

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
| T3-11 | A board game costs 800 baht. It's 10% off. New price? | 720 |
| T3-12 | 2 × (15 − 6) + 4 × 3 = ? | 30 |
| T3-13 | ? ÷ 3 + 5 = 12. What is ? | 21 |
| T3-14 | A train of 6 sleighs carries 35 gifts in each sleigh. 40 gifts fall off. How many are left? | 170 |
| T3-15 | A third of 60 elves are sleeping. Half of the rest are eating. How many are eating? | 20 |
| T3-16 | Snow falls 4 cm every hour. It is already 15 cm deep. How deep after 6 hours? | 39 |
| T3-17 | What is 3/4 of 96? | 72 |
| T3-18 | 100 − 7 × 8 + 6 = ? | 50 |
| T3-19 | I buy 4 gifts at 125 baht each and pay with 1000 baht. How much change? | 500 |
| T3-20 | A rectangle box is 12 cm long and 7 cm wide. What is its perimeter in cm? | 38 |

### Tier 4 (EX)
| ID | Question | Answer |
|---|---|---|
| T4-01 | I taped 1/3 of the gifts on Monday and 1/4 of all the gifts on Tuesday. 30 gifts are still untaped. How many gifts in total? | 72 |
| T4-02 | Three numbers in a row add up to 87. What is the biggest one? | 30 |
| T4-03 | Two numbers add up to 50. One is 14 more than the other. What is the bigger one? | 32 |
| T4-04 | An elf is 3 times as old as a reindeer. In 10 years the elf will be twice as old as the reindeer. How old is the elf now? | 30 |
| T4-05 | The price of a sled went up by 20% and is now 360 baht. What was the old price? | 300 |
| T4-06 | A gift box has a perimeter of 30 cm. Its length is twice its width. What is its area in cm²? | 50 |
| T4-07 | I think of a number, double it, add 6, and get 50. What is my number? | 22 |
| T4-08 | Elves and reindeer: 30 heads and 90 legs in total. Elves have 2 legs, reindeer 4. How many reindeer? | 15 |
| T4-09 | A sleigh flies 60 km in 20 minutes. How many km in 2 hours at the same speed? | 360 |
| T4-10 | 5 elves wrap 100 gifts in 4 hours. How many gifts do 10 elves wrap in 6 hours? | 300 |
| T4-11 | The average of 4 numbers is 15. Three of them are 10, 12 and 20. What is the fourth? | 18 |
| T4-12 | Candy canes cost 3 for 20 baht. How much do 15 candy canes cost? | 100 |
| T4-13 | Santa is 4 times as old as his elf helper. Together they are 125 years old. How old is Santa? | 100 |
| T4-14 | I sell gifts: 2/5 on Monday and half of the rest on Tuesday. 45 are left. How many did I start with? | 150 |
| T4-15 | A square box has an area of 81 cm². What is its perimeter in cm? | 36 |

## Answer check
Every answer was computed and checked by a script (`/tmp` generator, results
pasted above); all answers are positive whole numbers. Worked solutions for the
Tier 4 puzzles:
- T4-01: left = 1 − 1/3 − 1/4 = 5/12 → 30 ÷ 5/12 = 72
- T4-02: 28 + 29 + 30 = 87
- T4-03: (50 + 14) ÷ 2 = 32
- T4-04: e = 3r, 3r + 10 = 2(r + 10) → r = 10, e = 30
- T4-05: 360 ÷ 1.2 = 300
- T4-06: width + 2 × width = 15 → 5 × 10 = 50
- T4-07: (50 − 6) ÷ 2 = 22
- T4-08: if all 30 were elves: 60 legs; 30 extra legs ÷ 2 = 15 reindeer
- T4-09: 3 km per minute → 120 minutes × 3 = 360
- T4-10: one elf wraps 5 per hour → 10 × 6 × 5 = 300
- T4-11: 4 × 15 = 60, 60 − 42 = 18
- T4-12: 15 ÷ 3 = 5 groups × 20 = 100
- T4-13: 5 parts = 125 → elf 25, Santa 100
- T4-14: after Monday 3/5 left, after Tuesday 3/10 left = 45 → 150
- T4-15: side 9 → perimeter 36
