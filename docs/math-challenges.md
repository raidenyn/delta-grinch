# Math Challenges: The Hollow Grinch (EX)

The six math locks the Grinch throws at her in Run 2. Split out of the design doc
so they can be discussed and tuned separately. Status: **draft, under discussion
with Raiden.**

Context (from the design doc, section 7):
- 6 locks, Q1 to Q6. She types a whole-number answer on the keyboard.
- Q1 and Q2 are always Tier 1. Q3 to Q6 use the "Calm" or "Boost/EX" version
  depending on whether she landed a FIGHT hit right before the lock.
- Tiers: 1 super easy, 2 medium, 3 hard, 4 EX (hardest). Target: average
  difficulty for an 11-year-old, ~10 minutes for the whole game.
- In code all of this lives in `src/config.ts` (questions) and `src/logic/answers.ts`
  (checking and the wrong-answer escalation).

## Wrong answers **[Claude's call]**
- Wrong 1: Grinch laughs, one quick 3 s wave, same question again.
- Wrong 2: Santa gives a hint (written per question below), same question.
- Wrong 3: the question turns into 3 multiple-choice options.
She can never be locked out.

## Question bank **[Claude's call, Raiden to check the level]**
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
