/** Math question tier: 1 super easy … 4 EX. */
export type QuizTier = 1 | 2 | 3 | 4;
/** Dodge-wave tier: 0 is the gentle Run 1 wave after FIGHT. */
export type WaveTier = 0 | QuizTier;

export interface Question {
  readonly id: string;
  readonly tier: QuizTier;
  readonly text: string;
  readonly answer: number;
}

export type ItemId = "noodles" | "pizza" | "waffle";
export type ActId = "check" | "santa" | "mock" | "snack";
export type Speaker = "grinch" | "santa" | "narrator";
/** Portrait frames in portraits.png, left to right. */
export type Mood = "smug" | "sweating" | "angry" | "blushing";
export type GiftSpot = "suitcase" | "pillow" | "wardrobe" | "underbed" | "fridge" | "bathtub";

export interface Line {
  readonly speaker: Speaker;
  readonly text: string;
  readonly mood?: Mood;
  /** "math" uses a font whose digits are easy to tell apart. */
  readonly style?: "math";
}
