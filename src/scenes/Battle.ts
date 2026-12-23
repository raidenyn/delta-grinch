import Phaser from "phaser";
import { playMusic, setMusicRate, sfx } from "../audio";
import { FightBar, slashEffect, type FightResult } from "../battle/FightBar";
import { Soul, type Rect } from "../battle/Soul";
import { WaveRunner } from "../battle/WaveRunner";
import type { WaveOptions } from "../battle/patterns";
import {
  ACTS,
  BOSS_ATTACK_ANIM_TIER,
  CLEARED_STORAGE_KEY,
  ITEMS,
  QUESTIONS,
  SAVE_STORAGE_KEY,
  SCRIPT,
  SEEN_STORAGE_KEY,
} from "../config";
import { debug } from "../debug";
import {
  mercyEvent,
  nextState,
  type BattleEvent,
  type BattleStateName,
} from "../logic/battleMachine";
import {
  checkAnswer,
  loadSeen,
  markSeen,
  pickQuestion,
  saveSeen,
  wrongDamage,
} from "../logic/questions";
import {
  allLocksOpen,
  applyFightHit,
  bossMaxHp,
  createState,
  damagePlayer,
  fightDamage,
  isBossDown,
  isPlayerDown,
  lockFailed,
  lockSolved,
  registerMercy,
  revivePlayer,
  useItem,
  type BattleState,
} from "../logic/state";
import { Deck } from "../logic/deck";
import { writeFlag, writeSave } from "../logic/save";
import { planLock, turnWaveTier, type LockPlan } from "../logic/tiers";
import type { ActId, ItemId, Line, Question, WaveTier } from "../types";
import { BossView } from "../ui/BossView";
import { ButtonBar, type ButtonName } from "../ui/ButtonBar";
import { ChoiceList } from "../ui/ChoiceList";
import { DialogueBox } from "../ui/DialogueBox";
import { HpBar } from "../ui/HpBar";
import { isEscape, onKeys, type Key } from "../ui/keys";
import { MathLock } from "../ui/MathLock";
import { PauseOverlay } from "../ui/PauseOverlay";
import { SnowGlobe } from "../ui/SnowGlobe";
import { FONT_UI, HEX, LAYOUT, textStyle } from "../ui/theme";

export interface BattleInit {
  readonly state?: BattleState;
  /** Continued from a save after a reload. */
  readonly resumed?: boolean;
}

const ACT_IDS: readonly ActId[] = ["check", "santa", "mock", "snack"];
const ARENA: Rect = { x: 240, y: 236, w: 160, h: 156 };

function grinch(text: string, mood: Line["mood"] = "smug"): Line {
  return { speaker: "grinch", mood, text };
}

export class Battle extends Phaser.Scene {
  private s: BattleState = createState();
  /** Shuffle bags so boss and narrator lines don't repeat turn after turn. */
  private readonly deck = new Deck();
  private current: BattleStateName = "INTRO_LINE";
  private dialogue!: DialogueBox;
  private buttons!: ButtonBar;
  private choices!: ChoiceList;
  private hp!: HpBar;
  private globe!: SnowGlobe;
  private boss!: BossView;
  private soul!: Soul;
  private waves!: WaveRunner;
  private fightBar!: FightBar;
  private mathLock!: MathLock;
  private lastAct: ActId = "check";
  private lastItem: ItemId = "noodles";
  private lastFight: FightResult = { hit: false, crit: false };
  private plan: LockPlan | null = null;
  private question: Question | null = null;
  private lastCorrect = false;
  private seen: string[] = [];
  private resumed = false;
  private pause!: PauseOverlay;

  constructor() {
    super("Battle");
  }

  init(data: BattleInit): void {
    this.s = data.state ?? this.debugState();
    this.resumed = data.resumed ?? false;
    this.current = "INTRO_LINE";
  }

  private debugState(): BattleState {
    const d = debug();
    const carry = {
      mode: d.ex ? ("explus" as const) : ("normal" as const),
      wrongTotal: 0,
      soulBreaks: 0,
    };
    return { ...createState(d.run ?? 1, 0, carry), locksOpen: d.locks ?? 0 };
  }

  create(): void {
    this.cameras.main.fadeIn(300);
    this.add.image(320, 240, "battle_bg").setAlpha(0.35);
    this.add.rectangle(0, 396, 640, 84, 0x000000).setOrigin(0);
    this.boss = new BossView(this, { maxHp: bossMaxHp(this.s.mode), patched: this.s.run === 2 });
    this.globe = new SnowGlobe(this);
    this.globe.setOpen(this.s.locksOpen);
    this.dialogue = new DialogueBox(this);
    this.choices = new ChoiceList(this);
    this.hp = new HpBar(this);
    this.hp.set(this.s.playerHp);
    this.buttons = new ButtonBar(this, (b) => {
      this.onButton(b);
    });
    this.soul = new Soul(this);
    this.fightBar = new FightBar(this);
    this.mathLock = new MathLock(this, this.dialogue, this.globe);
    this.waves = new WaveRunner({
      scene: this,
      soul: this.soul,
      box: () => this.dialogue.rect,
      morphBox: (to, ms) => this.dialogue.morph(to, ms),
      glitch: (on) => {
        this.dialogue.setGlitch(on);
      },
      onHit: (dmg) => this.onHit(dmg),
      onStrike: () => {
        this.boss.swing();
      },
    });
    this.seen = loadSeen(this.storage(), SEEN_STORAGE_KEY);
    this.pause = new PauseOverlay(this);
    onKeys(this, (k, e) => {
      this.routeKey(k, isEscape(e));
    });
    this.refreshSpareHint();
    playMusic(this, this.s.run === 1 ? "music_run1" : "music_run2");
    this.enter("INTRO_LINE");
  }

  update(_time: number, delta: number): void {
    this.waves.update(Math.min(delta, 50));
  }

  private storage(): Storage | undefined {
    try {
      return window.localStorage;
    } catch {
      return undefined;
    }
  }

  /** P always pauses; Esc pauses only when no menu used it as "back". */
  private routeKey(k: Key, escape: boolean): void {
    if (this.pause.active) {
      if (k === "pause" || k === "confirm" || escape) this.pause.toggle();
      return;
    }
    if (k === "pause") {
      this.pause.toggle();
      return;
    }
    const handlers = [this.mathLock, this.fightBar, this.choices, this.buttons, this.dialogue];
    if (handlers.some((h) => h.handleKey(k))) return;
    if (escape) this.pause.toggle();
  }

  private persist(save: BattleState | null): void {
    writeSave(this.storage(), SAVE_STORAGE_KEY, save);
  }

  private introLines(): readonly Line[] {
    if (this.resumed) return SCRIPT.continued;
    if (this.s.run === 2) return SCRIPT.run2Intro;
    return this.s.mode === "explus" ? SCRIPT.exPlusIntro : SCRIPT.intro;
  }

  private fire(event: BattleEvent): void {
    const next = nextState(this.current, event);
    if (next) this.enter(next);
  }

  private enter(state: BattleStateName): void {
    this.current = state;
    this.buttons.setActive(state === "MENU");
    void this.handlers[state]();
  }

  private readonly handlers: Record<BattleStateName, () => Promise<void> | void> = {
    INTRO_LINE: () => this.sayThen(this.introLines()),
    MENU: () => {
      this.persist(this.s);
      this.showFlavor();
    },
    FIGHT_BAR: () => this.fight(),
    BOSS_REACT: () => this.sayThen([this.reactLine()]),
    ACT_MENU: () => this.actMenu(),
    ACT_TEXT: () =>
      this.sayThen(this.deck.pick(`act_${this.lastAct}`, ACTS[this.lastAct].variants)),
    ITEM_MENU: () => this.itemMenu(),
    ITEM_TEXT: () => this.itemText(),
    MERCY_FAIL_TEXT: () => this.sayThen(SCRIPT.mercyRun1),
    LOCK_INTRO_LINE: () => this.lockIntro(),
    LOCK_WAVE: () => this.wave(this.plan?.tier ?? 1, { finale: this.plan?.finale ?? false }),
    MATH_LOCK: () => this.askQuestion(),
    LOCK_RESULT: () => this.lockResult(),
    WAVE: () => this.wave(this.turnWaveTier()),
    SOUL_BREAK: () => this.soulBreak(),
    SPARE: () => this.spare(),
    BOSS_DOWN: () => {
      this.bossDown();
    },
  };

  private async sayThen(lines: readonly Line[]): Promise<void> {
    await this.dialogue.say(lines);
    this.fire("DONE");
  }

  private showFlavor(): void {
    const key = this.flavorPool();
    const text = this.deck.pick(key, SCRIPT[key]);
    void this.dialogue.show({ speaker: "narrator", text });
  }

  /** Mostly general flavor; sometimes a line about how the fight is going. */
  private flavorPool(): "menuFlavor" | "menuHurt" | "menuLocks" | "menuAllOpen" {
    if (allLocksOpen(this.s)) return "menuAllOpen";
    const coin = Math.random() < 0.5;
    if (coin && this.s.hits >= 3) return "menuHurt";
    if (coin && this.s.locksOpen >= 3) return "menuLocks";
    return "menuFlavor";
  }

  private onButton(b: ButtonName): void {
    this.dialogue.clear();
    const events: Record<ButtonName, BattleEvent> = {
      FIGHT: "PICK_FIGHT",
      ACT: "PICK_ACT",
      ITEM: "PICK_ITEM",
      MERCY: mercyEvent(allLocksOpen(this.s)),
    };
    this.fire(events[b]);
  }

  // ---- FIGHT ----
  private async fight(): Promise<void> {
    this.lastFight = await this.fightBar.run(this.dialogue.rect);
    if (this.lastFight.hit) await this.landHit(this.lastFight.crit);
    else this.missText();
    this.fire(isBossDown(this.s) ? "BOSS_DEAD" : "DONE");
  }

  private async landHit(crit: boolean): Promise<void> {
    const { x, y } = LAYOUT.boss;
    sfx(this, "slash");
    await slashEffect(this, x, y, crit);
    sfx(this, crit ? "crit" : "hit");
    const before = this.s.bossHp;
    this.s = applyFightHit(this.s, crit);
    await this.boss.hit(fightDamage(crit), crit, before, this.s.bossHp);
  }

  private missText(): void {
    const t = this.add
      .text(LAYOUT.boss.x, 60, "MISS", textStyle(18, HEX.gray, FONT_UI))
      .setOrigin(0.5);
    this.tweens.add({
      targets: t,
      alpha: 0,
      delay: 700,
      duration: 300,
      onComplete: () => {
        t.destroy();
      },
    });
  }

  private reactLine(): Line {
    if (!this.lastFight.hit) return grinch(this.deck.pick("fightMiss", SCRIPT.fightMiss));
    const stage = Math.min(Math.max(this.s.hits, 1), SCRIPT.fightReact.length) - 1;
    const pool = SCRIPT.fightReact[stage] ?? SCRIPT.fightReact[0];
    return grinch(
      this.deck.pick(`fightReact${String(stage)}`, pool),
      stage >= 2 ? "sweating" : "angry",
    );
  }

  // ---- ACT / ITEM ----
  private async actMenu(): Promise<void> {
    const i = await this.choices.open(ACT_IDS.map((id) => ({ label: ACTS[id].name })));
    if (i === null) {
      this.fire("BACK");
      return;
    }
    this.lastAct = ACT_IDS[i] ?? "check";
    this.fire("CHOSE");
  }

  private async itemMenu(): Promise<void> {
    const left = this.s.itemsLeft;
    if (left.length === 0) {
      await this.dialogue.say([{ speaker: "narrator", text: "Your pockets are empty." }]);
      this.fire("BACK");
      return;
    }
    const i = await this.choices.open(left.map((id) => ({ label: ITEMS[id].name })));
    if (i === null) {
      this.fire("BACK");
      return;
    }
    this.lastItem = left[i] ?? "noodles";
    this.fire("CHOSE");
  }

  private async itemText(): Promise<void> {
    this.s = useItem(this.s, this.lastItem);
    this.hp.set(this.s.playerHp);
    sfx(this, "heal");
    await this.sayThen([
      { speaker: "narrator", text: ITEMS[this.lastItem].text },
      grinch(this.deck.pick("itemReact", SCRIPT.itemReact), "angry"),
    ]);
  }

  // ---- dodge waves ----
  private turnWaveTier(): WaveTier {
    const forced = debug().tier;
    if (forced !== null) return forced;
    return turnWaveTier(this.s);
  }

  private async wave(tier: WaveTier, opts: WaveOptions = {}): Promise<void> {
    const t = debug().tier ?? tier;
    this.dialogue.clear();
    const windUp = t >= BOSS_ATTACK_ANIM_TIER ? this.boss.attack() : Promise.resolve();
    await Promise.all([this.dialogue.morph(ARENA), windUp]);
    this.soul.show(ARENA.x + ARENA.w / 2, ARENA.y + ARENA.h / 2);
    setMusicRate(t >= 3 ? 1.06 : 1);
    const result = await this.waves.run(t, opts);
    setMusicRate(1);
    if (result === "dead") return;
    this.soul.hide();
    await this.dialogue.morph(LAYOUT.box);
    this.fire("DONE");
  }

  private onHit(damage: number): boolean {
    if (debug().god) return false;
    sfx(this, "hurt");
    this.cameras.main.shake(120, 0.004);
    this.s = damagePlayer(this.s, damage);
    this.hp.set(this.s.playerHp);
    if (isPlayerDown(this.s)) this.fire("PLAYER_DEAD");
    return isPlayerDown(this.s);
  }

  private async soulBreak(): Promise<void> {
    sfx(this, "soul_break");
    this.soul.sprite.setFrame(1);
    this.cameras.main.shake(300, 0.01);
    await new Promise((r) => this.time.delayedCall(900, r));
    this.soul.hide();
    await this.dialogue.morph(LAYOUT.box);
    await this.dialogue.say(SCRIPT.soulBreak);
    this.s = revivePlayer(this.s);
    this.persist(this.s);
    this.hp.set(this.s.playerHp);
    this.globe.setOpen(this.s.locksOpen);
    this.refreshSpareHint();
    sfx(this, "heal");
    this.fire("DONE");
  }

  // ---- MERCY: math locks ----
  private async lockIntro(): Promise<void> {
    this.plan = planLock(this.s);
    this.s = registerMercy(this.s);
    const lines: Line[] = [];
    if (this.plan.taunt === 1) lines.push(...SCRIPT.taunt1);
    if (this.plan.taunt === 2) lines.push(...SCRIPT.taunt2);
    if (this.plan.cooldown) lines.push(...SCRIPT.cooldown);
    const intro = this.deck.pick("lockIntro", SCRIPT.lockIntro);
    lines.push(grinch(intro.replace("{n}", String(this.plan.lockIndex + 1))));
    await this.sayThen(lines);
  }

  private async askQuestion(): Promise<void> {
    const plan = this.plan ?? planLock(this.s);
    const q = pickQuestion(QUESTIONS, plan.tier, this.seen);
    this.question = q;
    this.seen = markSeen(this.seen, q.id);
    saveSeen(this.storage(), SEEN_STORAGE_KEY, this.seen);
    const typed = await this.mathLock.ask(q, plan.lockIndex);
    this.lastCorrect = checkAnswer(q, typed);
    this.fire("DONE");
  }

  private async lockResult(): Promise<void> {
    const q = this.question;
    const plan = this.plan;
    if (!q || !plan) return;
    if (this.lastCorrect) await this.lockOpened(plan.lockIndex);
    else await this.lockWrong(q);
    this.fire(isPlayerDown(this.s) ? "PLAYER_DEAD" : "DONE");
  }

  private async lockOpened(lockIndex: number): Promise<void> {
    await this.mathLock.open(lockIndex);
    this.s = lockSolved(this.s);
    this.globe.setOpen(this.s.locksOpen);
    await this.dialogue.say([grinch(this.deck.pick("lockOpened", SCRIPT.lockOpened), "sweating")]);
    if (!allLocksOpen(this.s)) return;
    this.refreshSpareHint();
    await this.dialogue.say(SCRIPT.allLocksOpen);
  }

  private async lockWrong(q: Question): Promise<void> {
    await this.mathLock.fail();
    this.s = lockFailed(this.s, debug().god ? 0 : wrongDamage(q.tier));
    this.hp.set(this.s.playerHp);
    sfx(this, "hurt");
    await this.dialogue.say([
      grinch(
        this.deck.pick("wrongAnswer", SCRIPT.wrongAnswer).replace("{answer}", String(q.answer)),
        "smug",
      ),
    ]);
  }

  private refreshSpareHint(): void {
    this.buttons.setMercyReady(allLocksOpen(this.s));
  }

  private async spare(): Promise<void> {
    await this.dialogue.say(SCRIPT.spare);
    this.cameras.main.fadeOut(600, 255, 255, 255);
    this.persist(null);
    writeFlag(this.storage(), CLEARED_STORAGE_KEY);
    this.cameras.main.once("camerafadeoutcomplete", () =>
      this.scene.start("Ending", { state: this.s }),
    );
  }

  private bossDown(): void {
    this.time.delayedCall(400, () => this.scene.start("FakeDeath", { state: this.s }));
  }
}
