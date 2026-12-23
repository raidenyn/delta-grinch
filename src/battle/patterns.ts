import type { WaveTier } from "../types";
import type { WaveApi } from "./WaveRunner";

export interface WaveOptions {
  /** Last EX lock: extra slashes. */
  readonly finale?: boolean;
}

type Pattern = (api: WaveApi, opts: WaveOptions) => void;

const randX = (api: WaveApi, margin = 14): number => {
  const b = api.box();
  return b.x + margin + api.rng() * (b.w - margin * 2);
};

function fallingCane(api: WaveApi, speed: number): void {
  api.spawn({
    texture: "bullet_cane",
    x: randX(api),
    y: api.box().y + 12,
    vy: speed,
    telegraphMs: 450,
  });
}

function driftingFlake(api: WaveApi): void {
  api.spawn({
    texture: "bullet_flake",
    x: randX(api),
    y: api.box().y - 8,
    vy: 40,
    sway: 20,
    rotate: 60,
  });
}

function diagonalFlake(api: WaveApi, i: number): void {
  const b = api.box();
  const fromLeft = i % 2 === 0;
  const x = fromLeft
    ? b.x - 6 + api.rng() * b.w * 0.5
    : b.x + b.w * 0.5 + api.rng() * b.w * 0.5 + 6;
  api.spawn({
    texture: "bullet_flake",
    x,
    y: b.y - 8,
    vx: fromLeft ? 45 : -45,
    vy: 65,
    rotate: 90,
  });
}

function bouncingOrnament(api: WaveApi): void {
  const b = api.box();
  const dir = api.rng() < 0.5 ? -1 : 1;
  api.spawn({
    texture: "bullet_ornament",
    x: randX(api, 20),
    y: b.y + 14,
    vx: 70 * dir,
    vy: 80,
    bounce: true,
    telegraphMs: 500,
    lifeMs: 4500,
  });
}

/** A column of gift boxes sliding in from one side, with one gap to slip through. */
function giftRow(api: WaveApi, i: number, speed: number): void {
  const b = api.box();
  const lanes = Math.max(3, Math.floor(b.h / 30));
  const gap = Math.floor(api.rng() * lanes);
  const fromLeft = i % 2 === 0;
  for (let lane = 0; lane < lanes; lane++) {
    if (lane === gap) continue;
    const y = b.y + (b.h / lanes) * (lane + 0.5);
    const x = fromLeft ? b.x + 10 : b.x + b.w - 10;
    api.spawn({ texture: "bullet_gift", x, y, vx: fromLeft ? speed : -speed, telegraphMs: 550 });
  }
}

const SLASH_TELEGRAPH_MS = 550;
/** BossView.swing() wind-up before the lunge: start it this early so the lunge meets the cane. */
const SWING_WINDUP_MS = 140;

/** Candy-cane "nail slash": flashes at the edge, then strikes across fast. */
function slash(api: WaveApi): void {
  const b = api.box();
  const y = b.y + 12 + api.rng() * (b.h - 24);
  api.after(SLASH_TELEGRAPH_MS - SWING_WINDUP_MS, () => {
    api.strike();
  });
  api.spawn({
    texture: "bullet_cane",
    x: b.x + 10,
    y,
    vx: 380,
    angle: 90,
    telegraphMs: SLASH_TELEGRAPH_MS,
  });
}

function homingLabel(api: WaveApi, i: number): void {
  const b = api.box();
  const corners = [
    [b.x + 10, b.y + 10],
    [b.x + b.w - 10, b.y + 10],
  ] as const;
  const [x, y] = corners[i % 2] ?? corners[0];
  api.spawn({ texture: "bullet_label", x, y, homing: 45, telegraphMs: 500, lifeMs: 4000 });
}

export const PATTERNS: Readonly<Record<WaveTier, Pattern>> = {
  0: (api) => {
    api.every(700, () => {
      fallingCane(api, 70);
    });
  },
  1: (api) => {
    api.every(600, () => {
      fallingCane(api, 90);
    });
    api.every(
      1000,
      () => {
        driftingFlake(api);
      },
      500,
    );
  },
  2: (api) => {
    api.every(420, (i) => {
      diagonalFlake(api, i);
    });
    api.every(
      1700,
      () => {
        bouncingOrnament(api);
      },
      300,
    );
  },
  3: (api) => {
    api.every(
      1500,
      (i) => {
        giftRow(api, i, 100);
      },
      200,
    );
    api.every(
      1300,
      () => {
        slash(api);
      },
      900,
    );
  },
  4: (api, opts) => {
    api.glitch(true);
    api.shrinkTo(120, 120, 6000);
    api.every(700, (i) => {
      diagonalFlake(api, i);
    });
    api.every(
      1900,
      (i) => {
        giftRow(api, i, 95);
      },
      600,
    );
    api.every(
      2200,
      (i) => {
        homingLabel(api, i);
      },
      1200,
    );
    if (opts.finale) {
      api.every(
        1500,
        () => {
          slash(api);
        },
        2000,
      );
    }
  },
};
