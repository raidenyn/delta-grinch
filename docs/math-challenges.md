# Math Challenges: The Hollow Grinch (EX)

The six math locks the Grinch throws at her in Run 2. Split out of the design doc
so they can be discussed and tuned separately. Status: **draft, under discussion
with Raiden.**

Context (from the design doc, section 7):
- 6 locks, Q1 to Q6. She types a whole-number answer on the keyboard.
- Q1 and Q2 are always Tier 1. Q3 to Q6 use the "Calm" or "Boost/EX" version
  depending on whether she landed a FIGHT hit right before the lock.
- Tiers: 1 super easy, 2 medium, 3 hard, 4 EX (hardest). Target: average
  difficulty for a 12-year-old who is strong in math, ~10 minutes for the whole game.
- In code all of this lives in `src/config.ts` (questions) and `src/logic/answers.ts`
  (checking and the wrong-answer escalation).

## Wrong answers **[Claude's call]**
- Wrong 1: Grinch laughs, one quick 3 s wave, same question again.
- Wrong 2: Santa gives a hint (written per question below), same question.
- Wrong 3: the question turns into 3 multiple-choice options.
She can never be locked out.

## Question bank (v2, 2026-12-17)
Level: a **12-year-old who is strong in math**. Tier 1 is quick mental math, not
counting; Tier 4 is a real puzzle. Answers are whole numbers she types. Hints are
what Santa says after 2 wrong tries. All answers double-checked.

| Slot | Tier | Question | Answer | Santa's hint |
|---|---|---|---|---|
| Q1-A | 1 | I stole 25 sacks with 16 gifts in each. How many gifts? | 400 | "25 × 4 is 100. And 16 is 4 × 4." |
| Q1-B | 1 | Each reindeer eats 17 carrots a day. How many carrots do 6 reindeer eat? | 102 | "10 × 6, plus 7 × 6." |
| Q2-A | 1 | 144 candy canes are shared equally by 12 elves. Then each elf eats 5. How many does each elf have left? | 7 | "First share them out, then subtract." |
| Q2-B | 1 | I wrapped 1000 gifts and lost 3/8 of them in the snow. How many are left? | 625 | "One eighth of 1000 is 125." |
| Q3-Calm | 2 | A 1600-baht Lego set is 15% off. What is the sale price? | 1360 | "10% is 160, and 5% is half of that." |
| Q3-Boost | 3 | My sleigh flew 840 km in 3.5 hours. How many km per hour? | 240 | "Double both: 1680 km in 7 hours." |
| Q4-Calm | 2 | 2³ + 3² × 4 − 10 = ? | 34 | "Powers first, then multiply, then the rest." |
| Q4-Boost | 3 | Elves and reindeer are in the ratio 5 : 3. There are 96 of them in total. How many elves? | 60 | "5 + 3 = 8 parts. How big is one part?" |
| Q5-Calm | 3 | 3x − 7 = 2x + 15. What is x? | 22 | "Get all the x's on one side." |
| Q5-EX | 4 | On Monday I taped 1/3 of the gifts. On Tuesday I taped 1/4 of the gifts that were LEFT. Now 30 gifts are still untaped. How many gifts are there in total? | 60 | "After Monday 2/3 are left. Tuesday takes a quarter of that." |
| Q6-Calm | 3 | Four gifts weigh 12 kg on average. Three of them weigh 9, 11 and 15 kg. How much does the fourth weigh? | 13 | "An average of 12 for 4 gifts means 48 kg in total." |
| Q6-EX | 4 | What is the smallest number of gifts that leaves 1 over when packed in bags of 2, 3, 4, 5 or 6, but fits exactly into bags of 7? | 301 | "One less than the answer divides by 60." |

Pick A or B for Q1/Q2 at random; Q3–Q6 use Calm or Boost/EX by the tier rules.

Answer check (for the code): Q1-A 25×16=400; Q1-B 17×6=102; Q2-A 144÷12−5=7;
Q2-B 1000×5/8=625; Q3-Calm 1600×0.85=1360; Q3-Boost 840÷3.5=240; Q4-Calm 8+36−10=34;
Q4-Boost 96÷8×5=60; Q5-Calm x=22; Q5-EX left = 2/3 × 3/4 = 1/2 of total → 60;
Q6-Calm 48−35=13; Q6-EX lcm(2..6)=60, 60k+1 divisible by 7 first at k=5 → 301.

Typing note: Q4-Calm shows superscripts (2³, 3²); render them in the font or write
"2 cubed + 3 squared × 4 − 10".
