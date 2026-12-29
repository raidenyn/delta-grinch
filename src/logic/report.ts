import { LOCK_COUNT, REPORT } from "../config";
import type { BattleState } from "./state";

export interface ReportCard {
  readonly rows: readonly (readonly [label: string, value: string])[];
  readonly verdict: string;
  /** All locks open with no wrong answer at all. */
  readonly perfect: boolean;
}

/** End-of-game "Naughty/Nice report card" from the final battle state. */
export function reportCard(
  s: Pick<BattleState, "locksOpen" | "wrongTotal" | "soulBreaks" | "deaths">,
): ReportCard {
  const perfect = s.locksOpen >= LOCK_COUNT && s.wrongTotal === 0;
  const verdict = perfect
    ? REPORT.perfect
    : s.wrongTotal + s.soulBreaks <= 3
      ? REPORT.nice
      : REPORT.chaotic;
  return {
    rows: [
      [REPORT.locks, `${String(s.locksOpen)}/${String(LOCK_COUNT)}`],
      [REPORT.wrong, String(s.wrongTotal)],
      [REPORT.soulBreaks, String(s.soulBreaks)],
      [REPORT.fakeDeaths, String(s.deaths)],
    ],
    verdict,
    perfect,
  };
}
