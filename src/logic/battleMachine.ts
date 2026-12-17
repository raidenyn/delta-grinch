/** Battle flow (tech spec §5) as a transition table. Battle.ts has one enter<State>() per state. */
export type BattleStateName =
  | "INTRO_LINE"
  | "MENU"
  | "FIGHT_BAR"
  | "BOSS_REACT"
  | "ACT_MENU"
  | "ACT_TEXT"
  | "ITEM_MENU"
  | "ITEM_TEXT"
  | "MERCY_FAIL_TEXT"
  | "LOCK_INTRO_LINE"
  | "LOCK_WAVE"
  | "MATH_LOCK"
  | "LOCK_RESULT"
  | "WAVE"
  | "SOUL_BREAK"
  | "SPARE"
  | "BOSS_DOWN";

export type BattleEvent =
  | "DONE"
  | "BACK"
  | "PICK_FIGHT"
  | "PICK_ACT"
  | "PICK_ITEM"
  | "PICK_MERCY_FAIL"
  | "PICK_MERCY_LOCK"
  | "PICK_SPARE"
  | "CHOSE"
  | "BOSS_DEAD"
  | "PLAYER_DEAD";

type Table = Readonly<Record<BattleStateName, Partial<Record<BattleEvent, BattleStateName>>>>;

const DODGING = { DONE: "MENU", PLAYER_DEAD: "SOUL_BREAK" } as const;

export const TRANSITIONS: Table = {
  INTRO_LINE: { DONE: "MENU" },
  MENU: {
    PICK_FIGHT: "FIGHT_BAR",
    PICK_ACT: "ACT_MENU",
    PICK_ITEM: "ITEM_MENU",
    PICK_MERCY_FAIL: "MERCY_FAIL_TEXT",
    PICK_MERCY_LOCK: "LOCK_INTRO_LINE",
    PICK_SPARE: "SPARE",
  },
  FIGHT_BAR: { DONE: "BOSS_REACT", BOSS_DEAD: "BOSS_DOWN" },
  BOSS_REACT: { DONE: "WAVE" },
  ACT_MENU: { CHOSE: "ACT_TEXT", BACK: "MENU" },
  ACT_TEXT: { DONE: "WAVE" },
  ITEM_MENU: { CHOSE: "ITEM_TEXT", BACK: "MENU" },
  ITEM_TEXT: { DONE: "WAVE" },
  MERCY_FAIL_TEXT: { DONE: "WAVE" },
  LOCK_INTRO_LINE: { DONE: "LOCK_WAVE" },
  LOCK_WAVE: { DONE: "MATH_LOCK", PLAYER_DEAD: "SOUL_BREAK" },
  MATH_LOCK: { DONE: "LOCK_RESULT" },
  LOCK_RESULT: { DONE: "MENU", PLAYER_DEAD: "SOUL_BREAK" },
  WAVE: DODGING,
  SOUL_BREAK: { DONE: "MENU" },
  SPARE: {},
  BOSS_DOWN: {},
};

/** Next state, or null if the event doesn't apply in this state. */
export function nextState(state: BattleStateName, event: BattleEvent): BattleStateName | null {
  return TRANSITIONS[state][event] ?? null;
}

/**
 * Which MENU event a MERCY press becomes. Math locks open from Run 1 on (Raiden,
 * 2026-12-17); the old Run 1 "MERCY fails" joke is kept in the table but unused.
 */
export function mercyEvent(allOpen: boolean): BattleEvent {
  return allOpen ? "PICK_SPARE" : "PICK_MERCY_LOCK";
}
