import Phaser from "phaser";
import { ACTS, ITEMS, SCRIPT } from "../config";
import { debug } from "../debug";
import {
  mercyEvent,
  nextState,
  type BattleEvent,
  type BattleStateName,
} from "../logic/battleMachine";
import {
  allLocksOpen,
  applyFightHit,
  createState,
  fightDamage,
  isBossDown,
  useItem,
  type BattleState,
} from "../logic/state";
import type { ActId, ItemId, Line } from "../types";
import { BossView } from "../ui/BossView";
import { ButtonBar, type ButtonName } from "../ui/ButtonBar";
import { ChoiceList } from "../ui/ChoiceList";
import { DialogueBox } from "../ui/DialogueBox";
import { HpBar } from "../ui/HpBar";
import { onKeys, type Key } from "../ui/keys";
import { SnowGlobe } from "../ui/SnowGlobe";
import { sfx } from "../audio";

export interface BattleInit {
  readonly state?: BattleState;
}

const ACT_IDS: readonly ActId[] = ["check", "santa", "mock", "snack"];

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T;
}

export class Battle extends Phaser.Scene {
  private s: BattleState = createState();
  private current: BattleStateName = "INTRO_LINE";
  private dialogue!: DialogueBox;
  private buttons!: ButtonBar;
  private choices!: ChoiceList;
  private hp!: HpBar;
  private globe!: SnowGlobe;
  private boss!: BossView;
  private lastAct: ActId = "check";
  private lastItem: ItemId = "noodles";

  constructor() {
    super("Battle");
  }

  init(data: BattleInit): void {
    this.s = data.state ?? this.debugState();
  }

  private debugState(): BattleState {
    const d = debug();
    const base = createState(d.run ?? 1);
    return { ...base, locksOpen: d.locks ?? 0 };
  }

  create(): void {
    this.add.image(320, 240, "battle_bg").setAlpha(0.35);
    this.add.rectangle(0, 396, 640, 84, 0x000000).setOrigin(0);
    this.boss = new BossView(this);
    this.globe = new SnowGlobe(this);
    this.globe.setOpen(this.s.locksOpen);
    this.dialogue = new DialogueBox(this);
    this.choices = new ChoiceList(this);
    this.hp = new HpBar(this);
    this.hp.set(this.s.playerHp);
    this.buttons = new ButtonBar(this, (b) => {
      this.onButton(b);
    });
    onKeys(this, (k) => {
      this.routeKey(k);
    });
    this.enter("INTRO_LINE");
  }

  private routeKey(k: Key): void {
    if (this.choices.handleKey(k)) return;
    if (this.buttons.handleKey(k)) return;
    this.dialogue.handleKey(k);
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
    INTRO_LINE: () => this.sayThen(this.s.run === 1 ? SCRIPT.intro : SCRIPT.run2Intro),
    MENU: () => {
      this.showFlavor();
    },
    FIGHT_BAR: () => this.fightStub(),
    BOSS_REACT: () =>
      this.sayThen([{ speaker: "grinch", mood: "angry", text: pick(SCRIPT.fightReact) }]),
    ACT_MENU: () => this.actMenu(),
    ACT_TEXT: () => this.sayThen(ACTS[this.lastAct].lines),
    ITEM_MENU: () => this.itemMenu(),
    ITEM_TEXT: () => this.itemText(),
    MERCY_FAIL_TEXT: () => this.sayThen(SCRIPT.mercyRun1),
    LOCK_INTRO_LINE: () =>
      this.sayThen([{ speaker: "grinch", mood: "smug", text: SCRIPT.lockIntro }]),
    LOCK_WAVE: () => this.waveStub(),
    MATH_LOCK: () => this.sayThen([{ speaker: "narrator", text: "(Math locks arrive in M5.)" }]),
    LOCK_RESULT: () => {
      this.fire("DONE");
    },
    WAVE: () => this.waveStub(),
    SOUL_BREAK: () => this.sayThen(SCRIPT.soulBreak),
    SPARE: () => this.sayThen(SCRIPT.spare),
    BOSS_DOWN: () =>
      this.sayThen([{ speaker: "narrator", text: "(He's down! The fake death arrives in M4.)" }]),
  };

  private async sayThen(lines: readonly Line[]): Promise<void> {
    await this.dialogue.say(lines);
    this.fire("DONE");
  }

  private showFlavor(): void {
    const text =
      this.s.run === 1 ? "The Grinch adjusts his cardboard armor." : "Santa knocks on the glass.";
    void this.dialogue.show({ speaker: "narrator", text });
  }

  private onButton(b: ButtonName): void {
    this.dialogue.clear();
    const events: Record<ButtonName, BattleEvent> = {
      FIGHT: "PICK_FIGHT",
      ACT: "PICK_ACT",
      ITEM: "PICK_ITEM",
      MERCY: mercyEvent(this.s.run, allLocksOpen(this.s)),
    };
    this.fire(events[b]);
  }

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
    await this.sayThen([{ speaker: "narrator", text: ITEMS[this.lastItem].text }]);
  }

  // --- stubs replaced in M3 ---
  private async fightStub(): Promise<void> {
    const crit = Math.random() < 0.3;
    const before = this.s.bossHp;
    this.s = applyFightHit(this.s, crit);
    sfx(this, crit ? "crit" : "hit");
    await this.boss.hit(fightDamage(crit), crit, before, this.s.bossHp);
    this.fire(isBossDown(this.s) ? "BOSS_DEAD" : "DONE");
  }

  private async waveStub(): Promise<void> {
    await this.dialogue.say([
      { speaker: "narrator", text: "(The Grinch attacks! Dodging arrives in M3.)" },
    ]);
    this.fire("DONE");
  }
}
