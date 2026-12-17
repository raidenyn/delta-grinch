/**
 * Shuffle-bag picking: every entry of a pool is used once before any repeats, and a new
 * round never starts with the entry that ended the last one. Keeps boss lines varied.
 */
export class Deck {
  private readonly bags = new Map<string, number[]>();
  private readonly last = new Map<string, number>();

  constructor(private readonly rng: () => number = Math.random) {}

  /** Index into a pool of `size` entries, remembered under `key`. */
  nextIndex(key: string, size: number): number {
    if (size <= 1) return 0;
    let bag = this.bags.get(key);
    if (!bag || bag.length === 0) {
      bag = this.shuffled(size, this.last.get(key));
      this.bags.set(key, bag);
    }
    const i = bag.pop() ?? 0;
    this.last.set(key, i);
    return i;
  }

  pick<T>(key: string, pool: readonly T[]): T {
    return pool[this.nextIndex(key, pool.length)] as T;
  }

  /** Indices 0..size-1 in random order; `avoidFirst` is not drawn first (drawn from the end). */
  private shuffled(size: number, avoidFirst: number | undefined): number[] {
    const a = Array.from({ length: size }, (_, i) => i);
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [a[i], a[j]] = [a[j] as number, a[i] as number];
    }
    const top = a.length - 1;
    if (a[top] === avoidFirst) [a[0], a[top]] = [a[top] as number, a[0] as number];
    return a;
  }
}
