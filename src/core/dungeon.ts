import { S2_OPEN } from '../data/s2open';
import { EQUIP_BASES, OPTION_POOL, POTIONS, REFINE_CHANCE, rollLines, rollOption, tierOfFloor } from '../data/items';
import { DAILY_BY_ID, DAILY_TUNE, dailyReward } from '../data/daily';
import { RAID_DIFF, RAID_ROUNDS, raidForm, type RaidDiff } from '../data/raid';
import { MYTH_SET, RAID_SET, SET_BASES, SET_DROP_CHANCE, SET_RARITY } from '../data/sets';
import { DIFF_TUNE, MAX_FLOOR, MONSTERS, regionOf, rewardScale, zoneOf, type MonsterDef } from '../data/monsters';
import { GOLD_INF_CAP } from '../data/costs';
import { gainExp, newUid } from './character';
import { newReport, type Report } from './report';
import { GIMMICKS, towerBossMult, TOWER_ELITES, TOWER_LEVEL_FLOOR, TOWER_POOL, isTowerBoss, towerBoss, towerGimmick, towerTune } from '../data/tower';
import { canUseNow, endRound, fromCharacter, fromMonster, nameUnique, runBattle, runBattleSteps, snap, takeTurn, type BattleContext, type Combatant } from './combat';
import { Rng } from './rng';
import { TURN_SEC } from '../data/s2skills';
import { TIER_STAT_FLOOR, tierDef, tierFloors, tierMult } from '../data/tiers';
import { partyMods } from './stats';
import type { BattleEvent, Character, Equip, Modifier, Rarity } from './types';

export function makePersonalWeeklyBoss(floor: number) {
  const knight = MONSTERS.skeletonKnight;
  return fromMonster({ ...knight, name: '납골당의 수호자', tags: ['undead', 'boss'], skills: [] }, floor, 0.8);
}

export interface ExpeditionSettings {
  startFloor: number;      // 시작 층 (도달한 층 +1까지 선택 가능)
  mode: 'advance' | 'repeat'; // 아래로 진행 / 같은 층 반복 파밍
  repeatCount: number;     // 반복 모드 횟수
  auto: boolean;           // 자동 진행
  retreatHpPct: number;    // 파티 평균 HP가 이 % 이하면 귀환 (0 = 사용 안 함)
  retreatOnDown: boolean;  // 파티원 1명이라도 쓰러지면 귀환
  targetFloor: number;     // 도달하면 귀환
  stopBeforeBoss: boolean; // 보스 층 앞 정지
  potions: string[];       // 버프 물약 id (최대 3)
  insured?: boolean;       // 탐험 보험: 전멸해도 손실 없음
  bestFloor?: number;      // 출발 시점의 클리어 최고 층 (낮은 층 보상 감소용)
  /** 데려간 펫 효과 */
  petMods?: Modifier[];
  /** 일일 던전 */
  daily?: { id: string; stage: number };
  /** 개인 레이드 */
  raid?: { diff: RaidDiff; week: number; hpLeft: number; maxHp: number; personalDay?: string };
  /** 무한 탑 (floor = 탑 층) */
  tower?: boolean;
  /** 멀티 던전 (보상은 서버에서) */
  multi?: boolean;
  /** 카드 던전 (구 균열, 혼자 · 하루 3회): level = 기준 층 (1~70), 10층 진행 */
  rift?: { level: number; packs?: number };
  /** 친구 결투: 상대 캐릭터와 상대 공용 효과(펫·카드) */
  duel?: { foes: Character[]; foeMods: Modifier[]; foeName: string };
  /** 오늘 이미 군단장의 핵을 받은 마왕성·마왕방 보스 id (보스마다 하루 첫 처치만 핵) */
  coreBossDone?: string[];
  /** 시즌 2 펫 전투 보조 */
  pet?: { name: string; power: number };
  /** 시즌 2 자동 사냥: 끝나면 결과 화면 없이 다음 사냥을 이어간다 */
  hunt?: boolean;
  /** 시즌 2 자동 사냥: 보스에게 진 층에서 몹만 계속 잡는 중 (층 보스·지역 보스 없음, 최고 층 기록 안 올림) */
  huntFarm?: boolean;
  /** 시즌 2 난이도 단계 (0 지옥 · 1 악몽 · 2 종말). 악몽·종말은 floor = 그 단계 층(1~70) */
  tier?: number;
}

/** 최고 기록보다 낮은 층의 골드·경험치 배율: 5층 이상 아래 75%, 10층 이상 아래 50% */
export function lowFloorRate(floor: number, best = 0): number {
  const gap = best - floor;
  return gap >= 10 ? 0.5 : gap >= 5 ? 0.75 : 1;
}

export const MAX_REPEAT = 50;
/** 보물 고블린 출현 확률 % (일반 층 웨이브마다) */
export const GOBLIN_CHANCE = 4;

export const DEFAULT_SETTINGS: ExpeditionSettings = {
  startFloor: 1, mode: 'advance', repeatCount: 10, auto: true, retreatHpPct: 30, retreatOnDown: false, targetFloor: MAX_FLOOR, stopBeforeBoss: true, potions: [],
};

export type StopReason = 'wipe' | 'timeout' | 'lowHp' | 'down' | 'target' | 'bossAhead' | 'cleared' | 'regionEnd' | 'manual';

export const RIFT_FLOORS = 10;
/** 카드 던전: 하루 3회 (한국 시간 오전 4시 초기화) */
export const CARD_DUN_LIMIT = 3;
export type CardDunDiff = 'easy' | 'normal' | 'hard';
/** 카드 던전 난이도: 기준 층 = 내 최고 층 × 비율 (3~70층), 완주 카드 팩 */
export const CARD_DUN_DIFF: Record<CardDunDiff, { name: string; ratio: number; packs: number }> = {
  easy: { name: '쉬움', ratio: 0.5, packs: 1 },
  normal: { name: '보통', ratio: 0.8, packs: 2 },
  hard: { name: '어려움', ratio: 1, packs: 3 },
};
export const cardDunLevel = (diff: CardDunDiff, maxFloor: number) => Math.max(3, Math.min(70, Math.round(Math.max(3, maxFloor) * CARD_DUN_DIFF[diff].ratio)));
/** 마왕성·마왕방 보스 하루 첫 처치 군단장의 핵 (최소, 최대) */
export const BOSS_CORES: [number, number] = [25, 37];
/** 균열 난이도 배율 (src/cli/rifttest.ts): 기준 층 표준 파티가 완주 약 60% */
export const RIFT_TUNE = { normal: 0.6, elite: 0.5, boss: 0.8 };
/** 구역별 보정 (src/cli/rifttune.ts) */
export const RIFT_ZONE_K: Record<string, number> = {catacomb:  1.74,  mine:  0.67,  frost:  0.68,  nest:  0.63,  rift:  0.55,  wall:  0.9,  library:  0.85,  temple:  0.43,  swamp:  0.67,  lava:  0.7,  sunken:  0.8,  core:  0.59,  blood:  0.62,  throne:  0.6};
export interface Loot { gold: number; exp: number; stones: number; blessings: number; refineStones: number; shards: number; cores: number; cardPacks?: number; runes?: number; ess?: number; equips: Equip[] }

export interface FloorResult { floor: number; win: boolean; log: BattleEvent[]; story?: string }

/** 한 번의 던전 탐험. UI는 runFloor()를 한 층씩 호출하고, 자동 모드는 runAuto() */
/** 시즌 2 층 보스: 정예 기준 HP·공격 배율 */
export const FLOOR_BOSS = { hp: 0.9, dmg: 1.1 };

/** 시즌 2 실시간 사냥 설정 (초) */
export const RT = { heroIv: 0.8, mobIv: 2.2, round: TURN_SEC, maxMobs: 3, spawnIv: 0.8, kills: 20, bossTime: 30, respawn: 2.5, regen: 0.03, walk: 2 };
/** 석관 얻기 (실시간 사냥): 몹은 확률, 보물 고블린·보스는 확정. 이벤트·던전 보상은 나중에 */
export const COFFIN = { mobPct: 12, elitePct: 40, goblin: 5, boss: 3 };
export interface RtState { t: number; ctx: BattleContext; next: Map<Combatant, number>; roundAt: number; spawnAt: number; kills: number; phase: 'mobs' | 'boss' | 'dead'; until: number; signal: 'clear' | 'fail' | null; cursor: number; gone: Map<Combatant, number>; lamp: number; incoming: Map<Combatant, number> }

export class Expedition {
  readonly party: Combatant[];
  /** 파티 숫자 배율 기준 층 (일일·탑·균열 몹을 여기에 맞춤) */
  readonly pinf: number;
  floor: number;
  loot: Loot = { gold: 0, exp: 0, stones: 0, blessings: 0, refineStones: 0, shards: 0, cores: 0, equips: [] };
  bossesKilled: string[] = [];
  /** 이번 탐험에서 핵을 받은 보스 id */
  coreBosses: string[] = [];
  report: Report;
  floorsCleared = 0;
  finished = false;
  private goldMult: number;
  private itemMult: number;

  constructor(readonly chars: Character[], readonly settings: ExpeditionSettings, readonly rng: Rng, hpPct: Record<string, number> = {}) {
    const potionMods: Modifier[] = settings.potions
      .slice(0, 3)
      .map((id) => POTIONS.find((p) => p.id === id)?.mod)
      .filter(Boolean) as Modifier[];
    const shared = [...partyMods(chars), ...potionMods, ...(settings.petMods ?? [])];
    this.party = chars.map((c) => fromCharacter(c, shared));
    this.pinf = Math.max(1, ...chars.map((c) => c.inf ?? 1));
    // 시작 HP 지정 (현재 게임에서는 미사용: 마을 귀환 시 전원 회복)
    for (const p of this.party) {
      const pct = hpPct[p.id];
      if (pct === undefined) continue;
      p.hp = Math.round((p.maxHp * pct) / 100);
      if (p.hp <= 0) { p.hp = 0; p.alive = false; }
    }
    const ex = this.party[0].extra; // 파티 공용 효과는 모두에게 동일하게 들어감
    this.goldMult = 1 + ex.goldGain / 100;
    this.itemMult = 1 + ex.itemGain / 100;
    this.floor = settings.startFloor;
    this.report = newReport(this.party.map((p) => ({ id: p.id, name: p.name })));
  }

  get aliveParty() { return this.party.filter((c) => c.alive); }
  /** 탐험 후 캐릭터별 HP % */
  hpAfter(): Record<string, number> {
    return Object.fromEntries(this.party.map((p) => [p.id, p.alive ? Math.max(1, Math.round((p.hp / p.maxHp) * 100)) : 0]));
  }
  get avgHpPct() {
    return (this.party.reduce((s, c) => s + (c.alive ? c.hp / c.maxHp : 0), 0) / this.party.length) * 100;
  }
  isBossFloor(f = this.floor) { if (this.settings.tower) return isTowerBoss(f); if (this.settings.rift) return f === 5 || f === RIFT_FLOORS; return !!this.settings.raid || (!this.settings.daily && zoneOf(f).boss.floor === f); }
  /** 레이드 결과 */
  /** 이번 탐험에서 잡은 보물 고블린 */
  goblins = 0;
  kills = 0;
  raidDealt = 0;
  raidKilled = false;
  get daily() { return this.settings.daily ? DAILY_BY_ID[this.settings.daily.id] : undefined; }

  /** 현재 층 진행 (3웨이브 또는 보스) */
  /** 직접 시전 연결 (화면이 넣어 줌). 있으면 일반 층은 floorSteps()로 차례마다 멈출 수 있다 */
  manual?: BattleContext['manual'];
  /** floorSteps() 진행 중인 기록 (화면이 앞에서부터 읽어 감) */
  curLog: BattleEvent[] = [];
  /** 지금 층을 다 깼는지 (floorSteps 안에서 갱신) */
  floorDone = true;
  /** 차례마다 멈추는 층이 되는지 (결투·레이드·탑·카드 던전은 미리 계산) */
  get steppable() { return !this.settings.duel && !this.settings.raid && !this.settings.tower && !this.settings.rift; }
  runFloor(): FloorResult {
    if (this.settings.duel) return this.runDuel();
    if (this.settings.raid) return this.runRaid();
    if (this.settings.tower) return this.runTower();
    if (this.settings.rift) return this.runRift();
    const g = this.floorSteps(false);
    let r = g.next();
    while (!r.done) r = g.next();
    return r.value;
  }
  /** 일반 층을 차례마다 멈추며 진행 (manual = true면 직접 시전을 받음) */
  *floorSteps(manual = true): Generator<void, FloorResult> {
    const log: BattleEvent[] = [];
    this.curLog = log;
    this.floorDone = false;
    const f = this.floor;
    const zone = zoneOf(f);
    let story: string | undefined;
    // 시즌 2 자동 사냥: 몹 3웨이브 → 층 보스. 5층마다는 지역 보스 혼자. 진 뒤 사냥(huntFarm)은 몹만
    const zoneBoss = this.isBossFloor() && !this.settings.huntFarm;
    const floorBoss = !!this.settings.hunt && !this.settings.huntFarm && !zoneBoss && !this.daily;
    const waves = zoneBoss ? 1 : floorBoss ? 4 : 3;

    for (let w = 1; w <= waves; w++) {
      let enemies: Combatant[];
      let elite = false;
      const dd = this.daily;
      if (dd) {
        // 일일 던전: 웨이브마다 2~4마리, 마지막 웨이브에 수호자(엘리트)
        const n = this.rng.int(2, Math.min(4, 2 + Math.ceil(this.settings.daily!.stage / 4)));
        const tune = DAILY_TUNE[dd.id]?.[this.settings.daily!.stage - 1] ?? 1;
        enemies = Array.from({ length: n }, () => fromMonster(MONSTERS[this.rng.pick(dd.pool)], f, tune, this.pinf));
        if (w === waves) { elite = true; enemies[0] = fromMonster(MONSTERS[dd.elite], f, tune, this.pinf); }
      } else if (zoneBoss) {
        // 시즌 2: 보스는 혼자 나온다 (단순하게)
        enemies = [this.mon(MONSTERS[zone.boss.id], f)];
      } else if (floorBoss && w === waves) {
        // 층 보스: 그 지역 정예를 크게 키워 혼자
        // 능력치는 보스 공용 꼴(지역마다 들쭉날쭉하지 않게)로 만들고, 보상·태그는 정예 그대로
        const def = MONSTERS[zone.elite];
        const b = this.mon({ ...def, tags: [...(def.tags ?? []), 'boss'] }, f);
        b.base = { ...b.base, hp: b.base.hp * FLOOR_BOSS.hp, atk: b.base.atk * FLOOR_BOSS.dmg, mag: b.base.mag * FLOOR_BOSS.dmg };
        b.maxHp = b.hp = Math.round(b.base.hp);
        b.mdef = def; b.tags = new Set([...(def.tags ?? []), 'floorBoss']);
        b.passives = new Set(); // 반사 같은 특수 능력 없이
        // 층 보스 앞에서 한숨 돌림 (HP·MP 절반 회복)
        for (const c of this.aliveParty) { c.hp = Math.min(c.maxHp, c.hp + c.maxHp / 2); c.mp = Math.min(c.maxMp, c.mp + c.maxMp / 2); }
        elite = true;
        enemies = [b];
      } else {
        const maxCount = Math.min(4, 1 + Math.ceil((f - zone.floors[0] + 1) / 2));
        const n = this.rng.int(f - zone.floors[0] < 2 ? 1 : 2, maxCount);
        enemies = Array.from({ length: n }, () => this.mon(MONSTERS[this.rng.weighted(zone.pool, (p) => p.weight).id], f));
        if (this.rng.chance(10)) {
          elite = true;
          enemies[0] = this.mon(MONSTERS[zone.elite], f);
        }
        // 보물 고블린: 일반 웨이브에 4% (4라운드 안에 잡아야 함)
        if (!this.settings.multi && this.rng.chance(GOBLIN_CHANCE)) {
          enemies.push(this.mon(MONSTERS.treasureGoblin, f));
          log.push({ t: 'special', who: '보물 고블린', text: '반짝이는 자루를 멘 고블린이 나타났다! 4라운드 안에 잡아라!' });
        }
      }
      nameUnique(enemies);
      const bossWave = zoneBoss || (floorBoss && w === waves);
      log.push({ t: 'wave', floor: f, wave: w, enemies: enemies.map(snap), elite, boss: bossWave });
      const ctx: BattleContext = { rng: this.rng, log, party: this.party, enemies, round: 0, hasBoss: bossWave, floor: f, infFloor: this.daily || this.settings.tier ? this.pinf : f, rep: this.report, pet: this.settings.pet, manual: manual ? this.manual : undefined };
      const win = ctx.manual ? yield* runBattleSteps(ctx) : runBattle(ctx);
      if (!this.daily) this.collect(ctx.enemies.filter((e) => !e.alive), f);
      if (!win) {
        this.finish(this.party.some((c) => c.alive) ? 'timeout' : 'wipe');
        return { floor: f, win: false, log };
      }
    }
    if (this.daily) {
      const r = dailyReward(this.daily, this.settings.daily!.stage, rewardScale(f));
      this.loot.gold += Math.round(r.gold * this.goldMult); this.loot.exp += r.exp; this.loot.stones += r.stones; this.loot.blessings += r.blessings;
      this.loot.refineStones += r.refineStones; this.loot.shards += r.shards; this.loot.cores += r.cores; this.loot.runes = (this.loot.runes ?? 0) + r.runes;
    }
    if (zoneBoss) {
      const boss = MONSTERS[zone.boss.id];
      this.bossesKilled.push(boss.id);
      story = boss.story;
    }
    this.floorsCleared++;
    this.floorDone = true;
    this.floorRegen();
    return { floor: f, win: true, log, story };
  }

  // ───────── 시즌 2 실시간 사냥 ─────────
  // 각자 정해진 간격마다 행동(takeTurn 재사용), 몹은 끊임없이 걸어 나오고, 처치 수가 차면 보스.
  // 버프·상태이상 지속(턴)과 몹 쿨타임은 RT.round 초마다 한 번씩 줄어든다.
  rt?: RtState;
  /** 실시간 사냥 시작 (현재 floor, settings.huntFarm = 몹만) */
  rtBegin() {
    const ctx: BattleContext = { rng: this.rng, log: [], party: this.party, enemies: [], round: 1, hasBoss: false, floor: this.floor, infFloor: this.settings.tier ? this.pinf : undefined, pet: this.settings.pet, manual: this.manual, front: true };
    this.rt = { t: 0, ctx, next: new Map(), roundAt: RT.round, spawnAt: 0.3, kills: 0, phase: 'mobs', until: 0, signal: null, cursor: 0, gone: new Map(), lamp: 0, incoming: new Map() };
    this.floorDone = false;
    for (const p of this.party) this.rt.next.set(p, 0.6);
  }
  /** 몹 하나 (지역 풀 · 10% 정예 · 4% 보물 고블린) */
  private rtMob(): Combatant {
    const f = this.floor, zone = zoneOf(f);
    if (!this.settings.multi && this.rng.chance(GOBLIN_CHANCE / 3)) return this.mon(MONSTERS.treasureGoblin, f);
    if (this.rng.chance(8)) return this.mon(MONSTERS[zone.elite], f);
    return this.mon(MONSTERS[this.rng.weighted(zone.pool, (p) => p.weight).id], f);
  }
  /** 사냥 몹 하나: 지옥은 그 층 그대로, 악몽·종말은 70층 능력치 × 단계 배율 (숫자 배율은 캐릭터와 같게) */
  private mon(def: MonsterDef, f: number): Combatant {
    const t = this.settings.tier ?? 0;
    if (!t) return fromMonster(def, f);
    const m = tierMult(t, f);
    const c = fromMonster(tierDef(def, f), TIER_STAT_FLOOR, undefined, this.pinf);
    c.base = { ...c.base, hp: c.base.hp * m, atk: c.base.atk * m, mag: c.base.mag * m };
    c.maxHp = c.hp = Math.round(c.base.hp);
    return c;
  }
  /** 이 사냥의 마지막 층 (지옥 80, 악몽·종말 70) */
  topFloor() { return this.settings.tier ? tierFloors(this.settings.tier) : MAX_FLOOR; }
  /** 이 층 보스 (5층마다 지역 보스, 그 밖엔 정예를 키운 층 보스) */
  private rtBoss(): Combatant {
    const f = this.floor, zone = zoneOf(f);
    if (this.isBossFloor()) return this.mon(MONSTERS[zone.boss.id], f);
    const def = MONSTERS[zone.elite];
    const b = this.mon({ ...def, tags: [...(def.tags ?? []), 'boss'] }, f);
    b.base = { ...b.base, hp: b.base.hp * FLOOR_BOSS.hp, atk: b.base.atk * FLOOR_BOSS.dmg, mag: b.base.mag * FLOOR_BOSS.dmg };
    b.maxHp = b.hp = Math.round(b.base.hp);
    b.mdef = def; b.tags = new Set([...(def.tags ?? []), 'floorBoss']); b.passives = new Set();
    return b;
  }
  /** 보스 바로 소환 (보스 자동 도전을 켰을 때도) */
  rtSummonBoss() {
    const rt = this.rt; if (!rt) return;
    const ctx = rt.ctx;
    ctx.enemies = []; rt.incoming.clear();
    const b = this.rtBoss();
    b.name = b.mdef?.name ?? b.name;
    ctx.enemies.push(b); ctx.hasBoss = true;
    rt.next.set(b, rt.t + RT.mobIv * 1.2);
    rt.phase = 'boss'; rt.until = rt.t + RT.bossTime;
    ctx.log.push({ t: 'wave', floor: this.floor, wave: 9, enemies: [snap(b)], elite: false, boss: true });
  }
  /** 보스 그만두고 몹 사냥으로 (체크를 끄거나 실패) */
  rtToFarm() {
    const rt = this.rt; if (!rt) return;
    this.settings.huntFarm = true;
    if (rt.phase === 'boss') { rt.ctx.enemies = []; rt.incoming.clear(); rt.ctx.hasBoss = false; rt.ctx.log.push({ t: 'wave', floor: this.floor, wave: 1, enemies: [], elite: false, boss: false }); }
    rt.phase = 'mobs'; rt.kills = 0; rt.spawnAt = rt.t + 0.5;
  }
  /** 층을 깬 뒤 (정산이 끝나면 화면이 부름): 다음 층으로 */
  rtAdvance() {
    const rt = this.rt; if (!rt) return;
    if (this.floor < this.topFloor()) this.floor++;
    rt.ctx.floor = this.floor; rt.ctx.enemies = []; rt.ctx.hasBoss = false; rt.incoming.clear();
    rt.kills = 0; rt.phase = 'mobs'; rt.spawnAt = rt.t + 0.6; rt.signal = null;
    this.floorDone = false;
    rt.ctx.log.push({ t: 'wave', floor: this.floor, wave: 1, enemies: [], elite: false, boss: false });
  }
  /** 정산 뒤 다시 이어가기 위한 초기화 (전리품·처치 기록 비움) */
  rtResetLoot() {
    this.loot = { gold: 0, exp: 0, stones: 0, blessings: 0, refineStones: 0, shards: 0, cores: 0, equips: [] };
    this.bossesKilled = []; this.coreBosses = []; this.kills = 0; this.goblins = 0; this.floorsCleared = 0;
    this.finished = false; this.stopReason = null;
  }
  /** 캐릭터 능력치가 바뀌었을 때(성장·레벨업·장비) 전투 유닛을 새로 만든다. HP 비율·쿨타임은 유지 */
  rtRefresh(chars: Character[], petMods: Modifier[]) {
    const rt = this.rt; if (!rt) return;
    const shared = [...partyMods(chars), ...petMods];
    chars.forEach((ch, i) => {
      const old = this.party[i]; if (!old) return;
      const c = fromCharacter(ch, shared);
      c.hp = old.alive ? Math.max(1, Math.round(c.maxHp * old.hp / old.maxHp)) : 0; c.alive = old.alive;
      c.cds = old.cds; c.name = old.name; c.id = old.id;
      Object.assign(old, { ...c, buffs: old.buffs, status: old.status, flags: old.flags });
    });
  }
  /** dt초 진행. 새로 생긴 기록을 돌려준다. rt.signal: 'clear'(층 깸, 정산 후 rtAdvance) · 'fail'(보스 실패·쓰러짐 → 몹 사냥) */
  rtStep(dt: number): BattleEvent[] {
    const rt = this.rt!; const ctx = rt.ctx;
    if (rt.signal === 'clear') return [];
    rt.t += dt;
    const hero = this.party[0];
    const foes = () => ctx.enemies.filter((e) => e.alive);
    // 쓰러짐 → 잠시 뒤 부활, 그 층 몹 사냥
    if (rt.phase === 'dead') {
      if (rt.t >= rt.until) {
        for (const p of this.party) { p.alive = true; p.hp = p.maxHp; p.status = {}; p.buffs = []; }
        ctx.log.push({ t: 'special', who: hero.name, text: '다시 일어선다' });
        for (const p of this.party) ctx.log.push({ t: 'heal', from: p.name, to: p.name, amount: p.maxHp, hpLeft: p.maxHp, maxHp: p.maxHp });
        this.rtToFarm();
      }
      return this.rtDrain();
    }
    // 몹 나오기
    if (rt.phase === 'mobs' && rt.t >= rt.spawnAt) {
      const target = this.settings.huntFarm ? Infinity : RT.kills;
      const coming = foes().length + rt.incoming.size;
      if (coming < RT.maxMobs && rt.kills + coming < target) {
        const m = this.rtMob();
        // 이미 있는 몹 이름은 그대로 두고 새 몹만 겹치지 않게 (화면이 이름으로 유닛을 찾음)
        const base = m.mdef?.name ?? m.name, taken = new Set([...ctx.enemies, ...rt.incoming.keys()].map((e) => e.name));
        m.name = !taken.has(base) ? base : `${base} ${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((l) => !taken.has(`${base} ${l}`)) ?? rt.t.toFixed(1)}`;
        // 화면 밖에서 걸어 들어오는 동안은 싸움에 끼지 않음 → 도착하면 바로 공격
        rt.incoming.set(m, rt.t + RT.walk);
        ctx.log.push({ t: 'summon', who: '', summoned: [snap(m)] });
      }
      rt.spawnAt = rt.t + RT.spawnIv * this.rng.range(0.7, 1.3);
    }
    // 걸어 들어온 몹 합류
    for (const [m, at] of rt.incoming) if (rt.t >= at) {
      rt.incoming.delete(m); ctx.enemies.push(m);
      if (m.passives.has('flee')) m.fleeAt = ctx.round + 8; // 실시간: 나타나고 약 12초 뒤 도망
      rt.next.set(m, rt.t + this.rng.range(0.1, 0.4));
    }
    // 행동
    for (const c of [...this.party, ...ctx.enemies]) {
      if (!c.alive) continue;
      if (!foes().length && c.side === 'party') continue;
      if ((rt.next.get(c) ?? 0) > rt.t) continue;
      rt.next.set(c, rt.t + (c.side === 'party' ? RT.heroIv : RT.mobIv) * this.rng.range(0.9, 1.1));
      if (c.side === 'party') takeTurn(ctx, c, ctx.manual?.take(c, (id) => canUseNow(ctx, c, id)));
      else if (this.party.some((p) => p.alive)) takeTurn(ctx, c);
    }
    // 라운드 단위 처리 (버프·상태·도트·몹 쿨타임·펫)
    if (rt.t >= rt.roundAt) { rt.roundAt = rt.t + RT.round; ctx.round++; if (foes().length) endRound(ctx); }
    // 주인공 자연 회복
    if (hero.alive) hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * RT.regen * dt);
    // 쓰러진 몹 정산
    for (const e of ctx.enemies) {
      if (e.alive || rt.gone.has(e)) continue;
      rt.gone.set(e, rt.t);
      if (e.flags.fled) continue;
      this.collect([e], this.floor);
      if (rt.phase === 'mobs') rt.kills++;
      // 석관: 보스·고블린 확정, 정예·일반 몹은 확률
      rt.lamp += rt.phase === 'boss' ? COFFIN.boss : e.passives.has('flee') ? COFFIN.goblin : this.rng.chance(e.tags.has('elite') ? COFFIN.elitePct : COFFIN.mobPct) ? 1 : 0;
    }
    for (const [e, at] of rt.gone) if (rt.t - at > 1.2) { rt.gone.delete(e); ctx.enemies = ctx.enemies.filter((x) => x !== e); rt.next.delete(e); }
    // 보스
    if (rt.phase === 'mobs' && !this.settings.huntFarm && rt.kills >= RT.kills && !foes().length && !rt.incoming.size) this.rtSummonBoss();
    if (rt.phase === 'boss') {
      const b = ctx.enemies.find((e) => e.tags.has('boss') || e.tags.has('floorBoss'));
      if (b && !b.alive) {
        if (this.isBossFloor()) { const z = MONSTERS[zoneOf(this.floor).boss.id]; this.bossesKilled.push(z.id); }
        this.floorsCleared++; this.floorDone = true;
        // 층을 깨면 HP·MP 가득
        for (const p of this.party) if (p.alive && p.hp < p.maxHp) { const v = p.maxHp - p.hp; p.hp = p.maxHp; ctx.log.push({ t: 'heal', from: p.name, to: p.name, amount: Math.round(v), hpLeft: Math.round(p.hp), maxHp: p.maxHp }); }
        for (const p of this.party) if (p.alive) p.mp = p.maxMp;
        rt.signal = 'clear';
        ctx.log.push({ t: 'result', win: true, rounds: ctx.round });
      } else if (rt.t >= rt.until) {
        ctx.log.push({ t: 'special', who: b?.name ?? '보스', text: '시간 안에 쓰러뜨리지 못했다' });
        rt.signal = 'fail';
        this.rtToFarm();
      }
    }
    if (!this.party.some((p) => p.alive)) {
      if (this.settings.huntFarm && this.floor > 1) { this.floor--; ctx.floor = this.floor; }
      rt.phase = 'dead'; rt.until = rt.t + RT.respawn; rt.signal = 'fail';
      ctx.enemies = []; ctx.hasBoss = false; rt.incoming.clear();
      ctx.log.push({ t: 'wave', floor: this.floor, wave: 1, enemies: [], elite: false, boss: false });
    }
    return this.rtDrain();
  }
  private rtDrain() { const rt = this.rt!; const out = rt.ctx.log.slice(rt.cursor); rt.cursor = rt.ctx.log.length; if (rt.cursor > 2000) { rt.ctx.log = []; rt.cursor = 0; } return out; }

  /** 층 클리어 시 HP·MP 회복 (기본 15% + 신앙/근성, 여명의 기도) */
  private floorRegen() {
    const dawn = this.party.some((c) => c.alive && c.passives.has('dawnPrayer'));
    for (const c of this.aliveParty) {
      const pct = 15 + c.extra.floorRegen + (dawn ? 30 : 0);
      c.hp = Math.min(c.maxHp, c.hp + (c.maxHp * pct) / 100);
      c.mp = Math.min(c.maxMp, c.mp + (c.maxMp * pct) / 100);
    }
  }

  /** 무한 탑: 층마다 한 번 싸움, 기믹 적용, 이기면 전원 완전 회복 */
  towerCleared = 0;
  private runTower(): FloorResult {
    const log: BattleEvent[] = [];
    const t = this.floor, tune = towerTune(t), F = TOWER_LEVEL_FLOOR;
    const rng = new Rng(t * 7919 + 13); // 층 구성은 고정 (기믹·몬스터 같음)
    let enemies: Combatant[];
    if (isTowerBoss(t)) {
      const b = towerBoss(t);
      enemies = [fromMonster(MONSTERS[b.id], F, tune * towerBossMult(t), this.pinf), ...b.adds.map((id) => fromMonster(MONSTERS[id], F, tune * towerBossMult(t), this.pinf))];
    } else {
      const n = Math.min(4, 2 + Math.floor(t / 15) + rng.int(0, 1));
      enemies = [fromMonster(MONSTERS[rng.pick(TOWER_ELITES)], F, tune * 0.6, this.pinf), ...Array.from({ length: n - 1 }, () => fromMonster(MONSTERS[rng.pick(TOWER_POOL)], F, tune, this.pinf))];
    }
    const g = towerGimmick(t);
    g.apply(enemies);
    nameUnique(enemies);
    log.push({ t: 'wave', floor: t, wave: 1, enemies: enemies.map(snap), elite: !isTowerBoss(t), boss: isTowerBoss(t) });
    log.push({ t: 'special', who: `${t}층`, text: `${g.icon} ${g.name} — ${g.desc}` });
    const ctx = { rng: this.rng, log, party: this.party, enemies, round: 0, hasBoss: enemies.some((e) => e.tags.has('boss')), floor: F, infFloor: this.pinf, rep: this.report, pet: this.settings.pet };
    const win = runBattle(ctx);
    if (!win) { this.finish(this.party.some((c) => c.alive) ? 'timeout' : 'wipe'); return { floor: t, win: false, log }; }
    this.towerCleared = t;
    this.floorsCleared++;
    for (const c of this.party) { c.alive = true; c.hp = c.maxHp; c.mp = c.maxMp; c.status = {}; }
    return { floor: t, win: true, log };
  }

  /** 카드 던전 (구 균열, 혼자): 기준 층 몬스터로 10층, 5층 정예 · 10층 보스, 3층부터 무작위 기믹. 보상은 카드 팩 중심 */
  private runRift(): FloorResult {
    const log: BattleEvent[] = [];
    const t = this.floor, F = this.settings.rift!.level;
    const zone = zoneOf(F);
    const norm = Array.from({ length: zone.floors[1] - zone.floors[0] }, (_, i) => DIFF_TUNE[zone.floors[0] + i] ?? 1);
    const baseTune = norm.reduce((a, b) => a + b, 0) / Math.max(1, norm.length);
    const K = RIFT_ZONE_K[zone.id] ?? 1;
    const ramp = RIFT_TUNE.normal * K * (1 + 0.04 * (t - 1));
    let enemies: Combatant[];
    if (t === RIFT_FLOORS) {
      const bt = (DIFF_TUNE[zone.boss.floor] ?? 1) * RIFT_TUNE.boss * K;
      enemies = [fromMonster(MONSTERS[zone.boss.id], F, bt, this.pinf), ...zone.boss.adds.map((id) => fromMonster(MONSTERS[id], F, bt, this.pinf))];
    } else if (t === 5) {
      enemies = [fromMonster(MONSTERS[zone.elite], F, baseTune * RIFT_TUNE.elite * K, this.pinf), fromMonster(MONSTERS[zone.elite], F, baseTune * RIFT_TUNE.elite * K, this.pinf), fromMonster(MONSTERS[this.rng.weighted(zone.pool, (p) => p.weight).id], F, baseTune * ramp, this.pinf)];
    } else {
      const n = this.rng.int(2, t >= 6 ? 4 : 3);
      enemies = Array.from({ length: n }, () => fromMonster(MONSTERS[this.rng.weighted(zone.pool, (p) => p.weight).id], F, baseTune * ramp, this.pinf));
      if (this.rng.chance(15)) enemies[0] = fromMonster(MONSTERS[zone.elite], F, baseTune * RIFT_TUNE.elite * K, this.pinf);
    }
    const g = t >= 3 && t !== RIFT_FLOORS ? GIMMICKS[1 + this.rng.int(0, GIMMICKS.length - 2)] : null;
    if (g) g.apply(enemies);
    nameUnique(enemies);
    log.push({ t: 'wave', floor: t, wave: 1, enemies: enemies.map(snap), elite: t === 5, boss: t === RIFT_FLOORS });
    if (g) log.push({ t: 'special', who: `카드 던전 ${t}층`, text: `${g.icon} ${g.name} — ${g.desc}` });
    const ctx = { rng: this.rng, log, party: this.party, enemies, round: 0, hasBoss: enemies.some((e) => e.tags.has('boss')), floor: F, infFloor: this.pinf, rep: this.report, pet: this.settings.pet };
    const win = runBattle(ctx);
    this.collect(ctx.enemies.filter((e) => !e.alive), F);
    if (!win) { this.finish(this.party.some((c) => c.alive) ? 'timeout' : 'wipe'); return { floor: t, win: false, log }; }
    // 신비 카드 팩: 5층 정예 1개 + 완주 시 기준 층에 따라 2~4개
    if (t === 5) this.loot.cardPacks = (this.loot.cardPacks ?? 0) + 1;
    if (t === RIFT_FLOORS) {
      this.loot.cardPacks = (this.loot.cardPacks ?? 0) + (this.settings.rift!.packs ?? 2);
      this.loot.gold += Math.round(600 * rewardScale(F) * this.goldMult);
      log.push({ t: 'special', who: '카드 던전', text: '카드 던전을 끝까지 돌파했다! 완주 보상 획득' });
    }
    this.floorsCleared++;
    if (t === 5) { for (const c of this.party) { if (!c.alive) { c.alive = true; c.hp = 0; } c.hp = c.maxHp; c.mp = c.maxMp; c.status = {}; } log.push({ t: 'special', who: '카드 던전', text: '정예를 쓰러뜨리고 숨을 고른다 (전원 회복)' }); }
    else this.floorRegen();
    return { floor: t, win: true, log };
  }

  /** 레이드: 보스 1 + 형태별 수하, 10라운드, 이어지는 HP */
  private runRaid(): FloorResult {
    const log: BattleEvent[] = [];
    const r = this.settings.raid!;
    const d = RAID_DIFF[r.diff], form = raidForm(r.week);
    const personal = !!r.personalDay;
    const f = personal ? this.floor : d.floor;
    const boss = personal ? makePersonalWeeklyBoss(f) : fromMonster(MONSTERS[form.monster], f, d.tune);
    boss.maxHp = r.maxHp;
    boss.hp = r.hpLeft;
    const enemies = personal ? [boss] : [boss, ...form.adds.map((id) => fromMonster(MONSTERS[id], f, d.tune))];
    nameUnique(enemies);
    log.push({ t: 'wave', floor: f, wave: 1, enemies: enemies.map(snap), elite: false, boss: true });
    log.push({ t: 'special', who: boss.name, text: `${RAID_ROUNDS}라운드 안에 최대한 많은 피해를 입혀라! (남은 HP ${Math.round((r.hpLeft / r.maxHp) * 100)}%)` });
    const ctx = { rng: this.rng, log, party: this.party, enemies, round: 0, hasBoss: true, floor: f, maxRounds: RAID_ROUNDS, rep: this.report, pet: this.settings.pet };
    runBattle(ctx);
    this.raidDealt = Math.max(0, Math.round(r.hpLeft - Math.max(0, boss.hp)));
    this.raidKilled = !boss.alive;
    const wiped = this.party.every((p) => !p.alive);
    log.push({ t: 'special', who: '레이드', text: this.raidKilled ? `${boss.name} 처치! 총 ${this.raidDealt.toLocaleString('ko-KR')} 피해` : `${wiped ? '파티 전멸' : '시간 종료'} — 이번 도전 ${this.raidDealt.toLocaleString('ko-KR')} 피해 (${((this.raidDealt / r.maxHp) * 100).toFixed(1)}%)` });
    this.finish(wiped && !this.raidKilled ? 'wipe' : 'target');
    return { floor: this.floor, win: this.raidKilled, log };
  }

  private collect(dead: Combatant[], f: number) {
    // 악몽·종말: 보상은 지옥 마지막 층 기준. 골드 배율도 지옥 80층에서 멈춘다 (비용이 고정값이라 위에서 골드만 불어나면 안 됨)
    if (this.settings.tier) f = MAX_FLOOR;
    const ginf = (m: Combatant) => Math.min(m.inf ?? 1, GOLD_INF_CAP);
    this.kills += dead.filter((m) => !m.flags.fled).length;
    for (const m of dead) {
      if (m.flags.fled) continue;
      const d = m.mdef!;
      if (d.id === 'treasureGoblin') {
        // 잡으면 대박: 골드 대량 + 강화석·제련석, 확률로 룬석·카드 팩
        const sc = rewardScale(f);
        this.loot.gold += Math.round(900 * sc * this.goldMult * ginf(m));
        this.loot.stones += 5 + Math.floor(f / 5); this.loot.refineStones += 2 + Math.floor(f / 20);
        // 룬석(대장간)·카드 팩(카드 보관함)은 그 콘텐츠가 열렸을 때만
        if (S2_OPEN.smith && this.rng.chance(50)) this.loot.runes = (this.loot.runes ?? 0) + 2;
        if (S2_OPEN.cards && this.rng.chance(20)) this.loot.cardPacks = (this.loot.cardPacks ?? 0) + 1;
        this.goblins++;
        continue;
      }
      const elite = d.tags.includes('elite'), boss = d.tags.includes('boss');
      // 보스는 기본 보상이 커서 스케일을 완만하게
      const sc = boss ? Math.sqrt(rewardScale(f)) : rewardScale(f);
      const low = lowFloorRate(f, this.settings.bestFloor);
      this.loot.exp += d.exp * sc * low;
      this.loot.gold += d.gold * sc * this.goldMult * low * ginf(m);
      if (this.settings.rift) continue; // 카드 던전: 몬스터는 골드·경험치만
      if (boss) { this.loot.stones += 3 + Math.floor(f / 2); this.loot.blessings += 1 + Math.floor(f / 20); if (f > 70) this.loot.ess = (this.loot.ess ?? 0) + (f >= 80 ? 25 : 10); }
      else if (elite) { if (this.rng.chance(STONE_CHANCE(f).elite)) this.loot.stones += 1; if (this.rng.chance(BLESS_CHANCE(f).elite)) this.loot.blessings += 1; }
      else if (this.rng.chance(STONE_CHANCE(f).normal)) this.loot.stones += 1 + Math.floor(f / 15);
      if (this.rng.chance(boss ? REFINE_CHANCE.boss : elite ? REFINE_CHANCE.elite : REFINE_CHANCE.normal)) this.loot.refineStones += boss && this.floor > 50 ? 2 : 1;
      // 마왕성: 세트 재료·세트 장비
      // 세트 재료(군단장의 핵)는 대장간이 열렸을 때만
      if (f > 50 && S2_OPEN.smith) {
        const k = boss ? 'boss' : elite ? 'elite' : 'normal';
        // 군단장의 핵: 일반·정예는 없음, 보스는 보스마다 하루 첫 처치만 (카드 던전은 핵 없음)
        if (boss && !this.settings.rift && !(this.settings.coreBossDone ?? []).includes(d.id) && !this.coreBosses.includes(d.id)) {
          this.loot.cores += BOSS_CORES[0] + this.rng.int(0, BOSS_CORES[1] - BOSS_CORES[0]);
          this.coreBosses.push(d.id);
        }
        if (!this.settings.hunt && this.rng.chance(SET_DROP_CHANCE[k] * this.itemMult)) this.loot.equips.push(rollSetEquip(this.rng));
      }
      const dropChance = (boss ? DROP_CHANCE.boss : elite ? DROP_CHANCE.elite : DROP_CHANCE.normal) * this.itemMult;
      // 시즌 2: 사냥에서는 장비가 떨어지지 않음 (장비는 뽑기로)
      if (!this.settings.hunt && this.rng.chance(dropChance)) this.loot.equips.push(rollEquip(this.rng, f, boss ? 3 : 1));
    }
  }

  /** 자동 진행 판단. null이면 계속 */
  autoStopReason(): StopReason | null {
    const s = this.settings;
    if (s.mode === 'repeat') {
      if (s.retreatOnDown && this.party.some((c) => !c.alive)) return 'down';
      if (s.retreatHpPct > 0 && this.avgHpPct <= s.retreatHpPct) return 'lowHp';
      if (this.floorsCleared >= Math.min(MAX_REPEAT, s.repeatCount)) return 'target';
      return null;
    }
    if (this.settings.daily) return 'target';
    if (this.settings.tower) return null;
    if (this.settings.rift) return this.floor >= RIFT_FLOORS ? 'target' : null;
    if (this.floor >= MAX_FLOOR) return 'cleared';
    if (this.floor >= (regionOf(s.startFloor).floors?.[1] ?? MAX_FLOOR)) return 'regionEnd';
    if (this.floor >= s.targetFloor) return 'target';
    if (s.retreatOnDown && this.party.some((c) => !c.alive)) return 'down';
    if (s.retreatHpPct > 0 && this.avgHpPct <= s.retreatHpPct) return 'lowHp';
    if (s.stopBeforeBoss && this.isBossFloor(this.floor + 1)) return 'bossAhead';
    return null;
  }

  get repeating() { return this.settings.mode === 'repeat'; }
  /** 다음 층으로 (반복 모드면 같은 층 다시) */
  next() { if (!this.repeating) this.floor++; }
  /** 친구 결투: 1판, 60라운드가 지나면 남은 HP 비율로 판정 */
  duelWin = false;
  duelHp: [number, number] = [0, 0];
  private runDuel(): FloorResult {
    const d = this.settings.duel!;
    const log: BattleEvent[] = [];
    const mine = new Set(this.party.map((p) => p.name));
    const shared = [...partyMods(d.foes), ...d.foeMods];
    const enemies = d.foes.map((c) => {
      const x = fromCharacter(c, shared);
      x.side = 'enemy'; x.id = `foe_${x.id}`;
      if (mine.has(x.name)) x.name = `${x.name}(상대)`;
      return x;
    });
    log.push({ t: 'wave', floor: 0, wave: 1, enemies: enemies.map(snap), elite: false, boss: false });
    const ctx = { rng: this.rng, log, party: this.party, enemies, round: 0, hasBoss: false, floor: 0, rep: this.report, pvp: true };
    let win = runBattle(ctx);
    const pct = (l: Combatant[]) => Math.round((l.reduce((a, c) => a + (c.alive ? c.hp / c.maxHp : 0), 0) / l.length) * 100);
    this.duelHp = [pct(this.party), pct(enemies)];
    const timeout = this.party.some((c) => c.alive) && enemies.some((c) => c.alive);
    if (timeout) {
      win = this.duelHp[0] > this.duelHp[1];
      log.push({ t: 'special', who: '심판', text: `60라운드 종료! 남은 HP ${this.duelHp[0]}% 대 ${this.duelHp[1]}% → ${win ? '승리' : '패배'}` });
    }
    this.duelWin = win;
    this.finished = false;
    this.finish(win ? 'cleared' : timeout ? 'timeout' : 'wipe');
    return { floor: 0, win, log };
  }

  /** 이번 탐험에서 끝까지 클리어한 가장 깊은 층 */
  reachedFloor() {
    if (this.settings.huntFarm) return this.floor - 1; // 진 층에서 몹만 잡는 중: 기록 안 올림
    if (this.settings.hunt && !this.floorDone) return this.floor - 1; // 층 도중에 끊으면(다른 전투·체크 변경) 그 층은 못 깬 것
    if ((this.stopReason === 'wipe' || this.stopReason === 'timeout') && (!this.repeating || this.floorsCleared === 0)) return this.floor - 1;
    return this.floor;
  }

  finish(reason: StopReason) {
    if (this.finished) return;
    this.finished = true;
    if (reason === 'wipe' && !this.settings.insured) {
      // 전멸: 골드·장비 절반 손실, 경험치는 유지
      this.loot.gold *= 0.5;
      this.loot.equips = this.loot.equips.filter(() => this.rng.chance(50));
    }
    this.loot.gold = Math.round(this.loot.gold);
    this.loot.exp = Math.round(this.loot.exp);
    this.stopReason = reason;
  }
  stopReason: StopReason | null = null;

  /** 자동 진행. decideBoss: 보스 앞에서 도전할지 (기본: 도전) */
  runAuto(decideBoss: (exp: Expedition) => boolean = () => true, onFloor?: (r: FloorResult) => void) {
    while (!this.finished) {
      const r = this.runFloor();
      onFloor?.(r);
      if (!r.win) break;
      const reason = this.autoStopReason();
      if (reason === 'bossAhead' && decideBoss(this)) { this.next(); continue; }
      if (reason) { this.finish(reason); break; }
      this.next();
    }
    return this;
  }

  /** 탐험 결과를 캐릭터에 반영 (경험치 분배). 레벨업 수 반환 */
  applyExp(): Record<string, number> {
    const n = this.chars.length;
    const share = (this.loot.exp / n) * (1 + 0.2 * (n - 1));
    const ups: Record<string, number> = {};
    this.chars.forEach((c, i) => {
      ups[c.uid] = gainExp(c, Math.round(share * (1 + this.party[i].extra.expGain / 100)));
    });
    return ups;
  }
}

// ───────── 장비 드롭 ─────────
/** 층별 장비 등급 가중치 (같은 티어 구간 안에서 깊을수록 상위 등급) */
export function rarityWeights(floor: number): number[] {
  const band = (floor - 1) % 10;
  return [55 - band * 3, 27, 12 + band, 5 + band * 0.8, 1 + band * 0.3].map((x) => Math.max(0.1, x));
}
/** 드롭 확률 표 (확률 공개용) */
export const DROP_CHANCE = { normal: 3, elite: 30, boss: 100 };
export const STONE_CHANCE = (floor: number) => ({ normal: 6 + floor * 0.2, elite: 60, bossCount: 3 + Math.floor(floor / 2) });
export const BLESS_CHANCE = (floor: number) => ({ elite: 8, bossCount: 1 + Math.floor(floor / 20) });
/** 세트 장비: 세트·부위 무작위 (지정 가능), 영웅 70% / 전설 30% */
export function rollSetEquip(rng: Rng, setId?: string, baseId?: string): Equip {
  const base = baseId ? EQUIP_BASES.find((b) => b.id === baseId)! : rng.pick(SET_BASES.filter((b) => (setId ? b.set === setId : b.set !== RAID_SET && b.set !== MYTH_SET)));
  const r = base.set === MYTH_SET ? 5 as Rarity : rng.weighted([4, 5] as Rarity[], (x) => SET_RARITY[x as 4 | 5]);
  // 신화 세트: 항상 전설, 잠재는 유니크부터 3줄
  const pot = base.set === MYTH_SET ? 3 : r === 5 ? 2 : 1;
  return { uid: newUid('e'), baseId: base.id, rarity: r, enhance: 0, failStack: 0, options: rollLines(rng, base.slot, base.tier, pot, base.set === MYTH_SET ? 3 : r - 2), pot };
}
export function rollEquip(rng: Rng, floor: number, minRarity: Rarity = 1): Equip {
  const tier = tierOfFloor(floor);
  const cands = EQUIP_BASES.filter((b) => b.tier === tier);
  const base = rng.pick(cands);
  // 깊은 층일수록 상위 등급
  const w = rarityWeights(floor);
  let r = (rng.weighted([1, 2, 3, 4, 5] as Rarity[], (x) => w[x - 1]));
  if (r < minRarity) r = minRarity;
  const pot = r === 5 ? 2 : 1;
  return { uid: newUid('e'), baseId: base.id, rarity: r, enhance: 0, failStack: 0, options: r >= 3 ? rollLines(rng, base.slot, tier, pot, r - 2) : [], ...(r >= 3 ? { pot } : {}) };
}
