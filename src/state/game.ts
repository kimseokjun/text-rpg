import { inf } from '../core/inflate';
import { S2_OPEN, questOpen } from '../data/s2open';
import { advanceJob, canAdvance, createHero, eligibleSkills, gainExp, levelCap, newUid, skillSlotLimit, syncSkillSlots, unlockedSkills } from '../core/character';
import { tierOfIlv, STAR_MAX, STAR_STEP, STAR_BASE_MAX, SF_STEP } from '../core/stats';
import { expToNext, finalStats, partyMods } from '../core/stats';
import { COMMON_TRAITS } from '../data/traits';
import { CARD_DUN_DIFF, CARD_DUN_LIMIT, cardDunLevel, type CardDunDiff, DEFAULT_SETTINGS, Expedition, MAX_REPEAT, RIFT_FLOORS, makePersonalWeeklyBoss, type ExpeditionSettings, rollEquip, rollSetEquip } from '../core/dungeon';
import { Rng } from '../core/rng';
import { enhance as doEnhance, enhanceCost, hire as doHire, refreshSlotCost, rollBoard, rollCandidate, rosterLimit, type Candidate } from '../core/town';
import { GRADE_NAME, RARITY_NAME, TARGET_NAME, type Grade, type Character, type Equip, type Modifier, type EquipSlot, EQUIP_SLOTS, wornSlots, type JobId, type BaseJob, type Rarity, type Row, type TargetPref } from '../core/types';
import { EQUIP_BASES, EQUIP_BY_ID, OPTION_POOL, OPTION_SLOTS, POTIONS, MAX_POTIONS, RARITY_MULT, TIER_INFO, refineGoldCost, refineStoneCost, rollOption, rollLine, rollLines, convertCritLines, POT_NAME, POT_UP, POT_PITY, addRuneCost, ENHANCE_MAX, enhancePity } from '../data/items';
import { MAX_FLOOR, MONSTERS, floorName, regionOf, zoneOf } from '../data/monsters';
import { TIERS, TIER_REWARD, TIER_UNLOCK, ladderOf, tierFloors, tierLabel, tierOk, type TierId } from '../data/tiers';
import { R4, abyssLevel, r4Gold, r4S2Reward, r4Slot, r4Today, type R4BossId, type R4Diff } from '../data/raid4';
import { GEM_DRAW_PRICE, SUPPLY_QUEST_GROUPS, REPEAT_QUESTS, supplyRewardText, type QuestSupplies, type SupplyQuest, type SupplyQuestKind } from '../data/questRewards';
import { CHESTS, MISSIONS, dRewardText, type DReward } from '../data/missions';
import { CRAFT_COST, MYTH_CRAFT_COST, MYTH_SET, RAID_CRAFT_COST, RAID_SET } from '../data/sets';
import { DAILY_BY_ID, DAILY_LIMIT, DAILY_STAGES, dailyAvailable, dailyReward, kstDate, type DailyDef } from '../data/daily';
import { rewardScale } from '../data/monsters';
import { MILESTONES, MILESTONE_SCALES, RAID_DIFF, RAID_DIFF_NAME, RAID_LIMIT, attemptReward, raidMaxHp, raidWeek, type RaidDiff } from '../data/raid';
import { COSMETICS, COS_BY_ID, FREE_HEADS, MERC_KINDS, raidCosmetics, type AvatarLook, type AvatarState, type CosKind } from '../data/cosmetics';
import { ACHS, ACH_BY_ID, ACH_MS, ACH_REWARD, achPoints, achRewardText, type AchReward, achReady, titleMods, unlockedTitles, TITLE_BY_ID } from '../data/achievements';
import { EGG_PRICE, PET_BY_ID, PET_EVO_GOLD, PET_GRADE_NAME, PET_MAX_STARS, hatch, petMods, petName, petSellPrice, petValue, type Pet } from '../data/pets';
import { charPower, partyPower } from '../core/power';
import { JOBS, jobAtLevel, s2JobOf } from '../data/jobs';
import { LEGEND_DRAW_LIMIT, SKILL_CARD_BY_ID, SKILL_CARD_ODDS, SKILL_CARDS, SKILL_GRADES, skillCardOpen } from '../data/skillCards';
import { S2_SKILLS, SKILL_PRESETS } from '../data/s2skills';
import { sfMult, upgradeMult } from '../data/costs';
import { GROWTH_BY_KEY, GROWTH_SCALE, growthBandLimit, growthBuy, growthMods, growthDone, type GrowthKey } from '../data/growth';
import { RELIC_BY_ID, RELIC_GIFT, RELIC_MAX_LV, RELIC_REFUND_GEMS, relicMods, rollRelic } from '../data/relics';
import { SKILLS } from '../data/skills';
import { AWAKEN_COST, CARD_BY_ID, CARD_SETS, DECK_SIZE, cardValue, MAX_AWAKEN, cardMods, openPack, type OwnedCard } from '../data/cards';
import { MERC_BY_ID } from '../data/mercenaries';
import { QUESTS, S2_GUIDE, rewardText, type QuestView, type QuestReward } from '../data/quests';
import { TOWER_UNLOCK, towerGimmick, towerReward } from '../data/tower';
import { rowOf } from '../core/combat';
import { diagnose, type Report } from '../core/report';

export const SAVE_VERSION = 1;

interface SupplyQuestPeriod {
  key: string;
  baseline: Record<string, number>;
  claimed: string[];
}

interface PersonalWeekly {
  week: number;
  floor: number;
  hp: number;
  maxHp: number;
  usedDay?: string;
  last?: { damage: number; coffins: number; killed: boolean };
}

export interface GameState {
  v: number;
  /** 광장 낚시 도감 (물고기 id → 잡은 수) */
  fish?: { caught: Record<string, number> };
  /** 시즌 2 자동 사냥: 켜짐 · 보스 자동 도전 · 남은 파밍 횟수 */
  hunt?: { on: boolean; autoBoss: boolean; farmLeft: number; drop?: number; autoSkill?: boolean; farm?: boolean; ab2?: boolean };
  /** 시즌 2 스킬 책 */
  skillBooks?: number;
  /** 시즌 2 보석 (장비 뽑기) */
  gems?: number;
  /** 시즌 2 램프 횟수 (몹 1마리 = 1, 보스 = 10) */
  lamp?: number;
  /** 램프에서 나와 아직 고르지 않은 장비 */
  lampPending?: Equip;
  /** 석관 자동 열기 설정: 최소 등급(아래는 바로 분해) · 한 번에 여는 수 · 더 좋은 장비면 멈춤 */
  lampAuto?: { minR: number; n: number; stop: boolean };
  /** 장비 뽑기 레벨·누적 */
  gacha?: { lv: number; exp: number; total: number };
  /** 시즌 2 골드 성장 레벨 */
  growth?: Partial<Record<GrowthKey, number>>;
  /** 골드 성장 2차 재조정 환산 끝 */
  growthV2?: boolean;
  /** 숙련도 (생활 기술별 레벨·경험치, 최대 Lv.20) */
  mastery?: Record<string, { lv: number; xp: number }>;
  /** 오늘 군단장의 핵을 받은 마왕성·마왕방 보스 (한국 시간 오전 4시 초기화) */
  coreBoss?: { date: string; ids: string[] };
  heroName: string;
  gold: number;
  stones: number;
  blessings: number;
  refineStones: number;
  /** 줍자마자 자동 처리: 체크한 등급은 가방에 안 넣고 분해/판매 */
  autoLoot?: { on: boolean; rarities: Rarity[]; mode: 'dismantle' | 'sell' };
  /** 방치 보상: 마지막으로 받은 시각(ms) */
  idleAt?: number;
  /** 친구 용병: 오늘(KST) 빌린 단원 (복사본) */
  guest?: { date: string; owner: string; ownerName: string; char: Character; on: boolean };
  /** 출석: 마지막 출석 날짜(KST), 누적 일수 */
  att?: { last: string; n: number };
  /** 일일 미션: 날짜, 그날 시작 때 카운터, 받은 상자 */
  dm?: { date: string; base: Record<string, number>; chests: number[] };
  /** 신화의 정수: 4인 레이드 보상, 신화 장비 재료 */
  mythEss?: number;
  /** 시즌 2 유물: id → 레벨 */
  relics?: Record<string, number>;
  /** 유물 뽑기권 */
  relicTickets?: number;
  /** 유물이 열릴 때 주는 뽑기권을 받았는지 */
  relicGift?: boolean;
  /** 4인 레이드: 날짜(KST)별 난이도 보상 수령 */
  r4?: { date: string; done: string[]; bonus?: number };
  /** 4인 레이드 심연: 깬 가장 높은 단계 */
  r4Abyss?: number;
  /** 이용권 (전직 초기화·횟수 +1) 보유 수, 오늘 산 수 */
  tickets?: Partial<Record<TicketId, number>>;
  ticketBuy?: { date: string; n: Partial<Record<TicketId, number>> };
  /** 고대 룬석: 에디셔널 잠재 재료 */
  runes?: number;
  /** 업적: 받은 단계 수, 받은 점수 마일스톤 수, 장착 칭호 */
  ach?: Record<string, number>;
  achMs?: number;
  title?: string;
  /** 편성 프리셋 (5칸) */
  presets?: (Preset | null)[];
  /** 마지막으로 불러오거나 저장한 프리셋 칸 (사용 중 표시용) */
  presetActive?: number;
  /** 용병단장 아바타 · 가진 꾸미기 */
  avatar?: AvatarState;
  cos?: string[];
  pets: Pet[];
  /** 일일 던전: 날짜(KST)별 사용 횟수, 클리어한 최고 단계 */
  daily: { date: string; used: Record<string, number>; cleared: Record<string, number> };
  /** 개인 레이드: 주차·형태별 누적 피해, 하루 도전 횟수, 받은 구간 보상 */
  raid: { week: number; date: string; used: number; dmg: Partial<Record<RaidDiff, number>>; claimed: Partial<Record<RaidDiff, number[]>>; everKilled: Partial<Record<RaidDiff, boolean>>; best: number };
  /** 세트 재료 */
  shards: number;
  coreMerged?: boolean;
  codex?: string[];
  cards?: Record<string, OwnedCard>;
  deck?: string[];
  cardPacks?: number;
  cnt?: Record<string, number>;
  questIdx?: number;
  s2GuideIdx?: number;
  petTickets?: number;
  petLegendMisses?: number;
  supplyProgress?: {
    repeat: { index: number; used: Partial<Record<SupplyQuest['key'], number>> };
    daily: SupplyQuestPeriod;
    weekly: SupplyQuestPeriod;
  };
  weeklyCoffinsEarned?: number;
  personalWeekly?: PersonalWeekly;
  tower?: { best: number; claimed: number };
  /** 카드 던전 (구 균열) 오늘 입장 횟수 */
  cardDun?: { date: string; used: number };
  cores: number;
  /** 레이드 재료: 벨리알의 파편 */
  scales: number;
  activePet: string | null;
  roster: Character[];
  party: string[];               // 출전 uid (최대 4, 주인공 포함 권장)
  board: (Candidate | null)[];
  boardLocks: boolean[];         // 모집판 잠금 (전체 교체에서 제외)
  guildLevel: number;
  inventory: Equip[];
  potions: Record<string, number>;
  maxFloor: number;              // 도달한 최고 층 (지옥)
  /** 시즌 2 난이도 단계: 지금 사냥하는 단계 (0 지옥 · 1 악몽 · 2 종말) */
  tier?: number;
  /** 단계별 깬 최고 층 (0번은 쓰지 않음 → maxFloor) */
  tierBest?: number[];
  bossesKilled: string[];
  settings: ExpeditionSettings;
  news: string[];
  seed: number;
  day: number;
  deals: { equip: Equip; price: number; sold?: boolean }[];  // 잡화점 오늘의 상점 (10칸)
  shopDay?: string;  // 오늘의 상점 날짜(KST)
  packBought?: number;  // 오늘 상점에서 산 카드 팩 수
  stoneStock: number;                        // 오늘 남은 강화석 판매량
}

/** 시즌 2: 캐릭터 1명만 출전한다 */
export const PARTY_MAX = 1;

export const STONE_STOCK = 20;

const START_WEAPON: Record<BaseJob, string> = { warrior: 'w_sword1', mage: 'w_staff1', archer: 'w_bow1', priest: 'w_mace1' };
// ───────── 시즌 2 장비 뽑기 (보석) ─────────
export const GEM_START = 300;
/** 보석 얻는 곳: 처음 깬 층 보스 · 지역 보스, 목표(퀘스트) · 업적 단계, 일일 던전 */
export const GEM_GAIN = { floorBoss: 5, zoneBoss: 30, quest: 30, ach: 20, daily: 10 };
export const GACHA_MAX = 20;
/** 램프 진급까지 필요한 사용 횟수 (Lv1 100회 → Lv19 1만 회, 버섯커 키우기식 급증) */
const GACHA_NEED = [100, 150, 250, 400, 600, 800, 1000, 1300, 1600, 2000, 2500, 3000, 3600, 4200, 5000, 6000, 7000, 8500, 10000];
export const gachaNeed = (lv: number) => GACHA_NEED[Math.max(0, Math.min(GACHA_NEED.length - 1, lv - 1))];
/** 뽑기 레벨 → 장비 티어 (3레벨마다 한 단계) */
export const gachaTier = (lv: number) => Math.min(7, 1 + Math.floor((lv - 1) / 3));
/** 석관 레벨별 등급 확률 (일반·고급·희귀·영웅·전설·신화, %) — 초반엔 상위 등급 0%, 레벨마다 하나씩 열림 */
const GACHA_ODDS: number[][] = [
  [85, 15, 0, 0, 0, 0], [78, 20, 2, 0, 0, 0], [70, 25, 5, 0, 0, 0], [62, 28, 9.5, 0.5, 0, 0], [54, 31, 13, 2, 0, 0],
  [45, 34, 17, 4, 0, 0], [36, 37, 21, 5.9, 0.1, 0], [27, 40, 25, 7.7, 0.3, 0], [18, 42, 30, 9.5, 0.5, 0], [9, 43, 36, 11, 1, 0],
  [0, 42, 43, 13, 2, 0], [0, 35, 47, 15, 2.9, 0.1], [0, 28, 51, 17, 3.7, 0.3], [0, 20, 55, 19.5, 5, 0.5], [0, 12, 58, 23, 6, 1],
  [0, 5, 58, 28, 7.5, 1.5], [0, 0, 55, 33, 9.5, 2.5], [0, 0, 48, 38, 11, 3], [0, 0, 40, 43, 13, 4], [0, 0, 30, 48, 16, 6],
];
export function gachaWeights(lv: number): number[] {
  return GACHA_ODDS[Math.max(0, Math.min(GACHA_ODDS.length - 1, lv - 1))];
}
/** 서버 누적 지급량에서 저장된 지급량을 빼서 실패한 저장을 다시 받을 수 있게 한다. */
/** 시즌 2 협동 월드보스 보상 받기 (서버가 한 번만 내준 것을 세이브에 넣는다) */
export function receiveCoopReward(s: GameState, r: QuestSupplies) { grantSupplies(s, r); }
export function receiveWeeklyCoffins(s: GameState, cumulative: number): number {
  const previous = s.weeklyCoffinsEarned ?? 0;
  if (!Number.isSafeInteger(cumulative) || cumulative <= previous) return 0;
  const added = cumulative - previous;
  s.weeklyCoffinsEarned = cumulative;
  s.lamp = (s.lamp ?? 0) + added;
  return added;
}

export function personalWeeklyState(s: GameState, now = Date.now()): PersonalWeekly {
  const week = raidWeek(now);
  if (s.personalWeekly?.week === week) return s.personalWeekly;
  const floor = maxStartFloor(s);
  const maxHp = Math.max(1, Math.round(makePersonalWeeklyBoss(floor).maxHp * 3));
  return { week, floor, hp: maxHp, maxHp };
}

export function startPersonalWeekly(s: GameState, now = Date.now()): Expedition | string {
  const st = personalWeeklyState(s, now), day = kstDate(now);
  if (st.usedDay === day) return '오늘 도전을 이미 했어요';
  if (st.hp <= 0) return '이번 주 보스를 이미 처치했어요';
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  s.personalWeekly = { ...st, usedDay: day, last: undefined };
  return new Expedition(partyChars(s), {
    ...DEFAULT_SETTINGS, startFloor: st.floor, targetFloor: st.floor, auto: true, insured: true,
    petMods: petPartyMods(s), pet: petStrike(s),
    raid: { diff: 'normal', week: st.week, hpLeft: st.hp, maxHp: st.maxHp, personalDay: day },
  }, rngOf(s));
}

export function settlePersonalWeekly(s: GameState, ex: Expedition) {
  const st = s.personalWeekly, raid = ex.settings.raid;
  if (!ex.finished || !raid?.personalDay || !st || raid.week !== st.week || raid.personalDay !== st.usedDay || st.last) return;
  const damage = Math.min(st.hp, ex.raidDealt);
  st.hp = ex.raidKilled ? 0 : Math.max(0, st.hp - damage);
  const killed = st.hp === 0;
  const coffins = killed ? 4 : 1;
  st.last = { damage, coffins, killed };
  s.lamp = (s.lamp ?? 0) + coffins;
}

export const gachaState = (s: GameState) => (s.gacha ??= { lv: 1, exp: 0, total: 0 });
/** 램프: 한 번 문지르면 장비 1개 (내 직업 · 캐릭 레벨에 맞춘 장비 레벨 · 램프 레벨에 따른 등급) */
export function lampRoll(s: GameState): Result & { e?: Equip; lvUp?: number } {
  const me = hero(s);
  if (!me) return fail('캐릭터가 없어요');
  if (s.lampPending) return { ok: true, e: s.lampPending };
  if ((s.lamp ?? 0) < 1) return fail('열 석관이 없어요 · 사냥하면 가끔 나오고 보스는 꼭 줘요');
  s.lamp = (s.lamp ?? 0) - 1;
  const g = gachaState(s), rng = rngOf(s), lv0 = g.lv;
  const ilv = Math.max(1, Math.min(100, me.level + rng.int(-2, 1)));
  const tier = tierOfIlv(ilv);
  const cands = EQUIP_BASES.filter((b) => b.tier === tier && !b.set && (!b.jobs || b.jobs.includes(JOBS[me.jobId].base)));
  const base = rng.pick(cands);
  const w = gachaWeights(g.lv);
  const r = rng.weighted([1, 2, 3, 4, 5, 6] as Rarity[], (x) => w[x - 1]);
  const pot = r === 6 ? 3 : r === 5 ? 2 : 1;
  const e: Equip = { uid: newUid('e'), baseId: base.id, rarity: r, enhance: 0, failStack: 0, ilv, options: r >= 3 ? rollLines(rng, base.slot, tier, pot, r - 2) : [], ...(r >= 3 ? { pot } : {}) };
  g.exp++; g.total++;
  if (g.lv < GACHA_MAX && g.exp >= gachaNeed(g.lv)) { g.exp = 0; g.lv++; }
  bump(s, 'gacha');
  s.lampPending = e;
  return { ok: true, e, lvUp: g.lv > lv0 ? g.lv : undefined };
}
/** 새 장비를 꼈을 때 가장 많이 오르는 칸과 전투력 변화 (반지는 두 칸 중) */
export function lampCompare(s: GameState, e: Equip): { slot: EquipSlot; gain: number; cur?: Equip } {
  const me = hero(s)!;
  const before = charPower(me);
  let best: { slot: EquipSlot; gain: number; cur?: Equip } | null = null;
  for (const sl of wornSlots(EQUIP_BY_ID[e.baseId].slot)) {
    const cur = me.equipment[sl];
    me.equipment[sl] = e; wearSlotEnh(me, sl);
    const gain = charPower(me) - before;
    if (cur) { me.equipment[sl] = cur; wearSlotEnh(me, sl); } else delete me.equipment[sl];
    e.enhance = 0; e.failStack = 0; e.star = 0;
    if (!best || gain > best.gain) best = { slot: sl, gain, cur };
  }
  return best!;
}
/** 램프 장비 처리: 장착(빠진 장비는 분해) 또는 분해 */
export function lampResolve(s: GameState, keep: boolean): Result & { stones?: number } {
  const me = hero(s), e = s.lampPending;
  if (!me || !e) return fail('석관 장비가 없어요');
  delete s.lampPending;
  let junk: Equip | undefined = e;
  if (keep) {
    const c = lampCompare(s, e);
    s.inventory.push(e);
    equip(s, me.uid, e.uid, c.slot);
    junk = c.cur;
  }
  const stones = junk ? dismantleValue(junk) : 0;
  if (junk) { s.stones += stones; s.inventory = s.inventory.filter((x) => x !== junk); }
  return { ok: true, stones, msg: keep ? '장착!' : `분해 · 강화석 +${stones}` };
}

/** 자동 열기: 석관 레벨에 따라 한 번에 여는 수 (버섯커 키우기처럼 레벨이 오르면 늘어남) */
export const LAMP_AUTO_N: { n: number; lv: number }[] = [{ n: 1, lv: 1 }, { n: 2, lv: 4 }, { n: 3, lv: 8 }, { n: 5, lv: 12 }, { n: 10, lv: 16 }];
export const lampAutoSet = (s: GameState) => (s.lampAuto ??= { minR: 1, n: 1, stop: false });
/** 자동으로 하나 처리: 등급 미달·전투력 하락은 분해, 오르면 장착 (stop이면 멈추고 비교 창) */
export function lampAutoOne(s: GameState): Result & { stop?: boolean; equipped?: Equip; gain?: number; lvUp?: number } {
  const r = lampRoll(s);
  if (!r.ok || !r.e) return r;
  const set = lampAutoSet(s);
  if (r.e.rarity < set.minR) { const x = lampResolve(s, false); return { ok: true, msg: x.msg, lvUp: r.lvUp }; }
  const c = lampCompare(s, r.e);
  if (c.gain > 0 && set.stop) return { ok: true, stop: true, lvUp: r.lvUp };
  const e = r.e;
  lampResolve(s, c.gain > 0);
  return { ok: true, equipped: c.gain > 0 ? e : undefined, gain: c.gain, lvUp: r.lvUp };
}

export function newGame(heroName: string, job: BaseJob = 'warrior', skillDraw = false): GameState {
  const hero = createHero(heroName || '용사');
  hero.jobId = job; hero.skillSlots = [];
  if (skillDraw) hero.skillCopies = Object.fromEntries(eligibleSkills(hero).filter((id) => S2_SKILLS[id]).map((id) => [id, 0]));
  syncSkillSlots(hero);
  const rng = new Rng(Date.now());
  hero.equipment.weapon = { uid: 'start_w', baseId: START_WEAPON[job], rarity: 1, enhance: 0, failStack: 0, options: [] };
  hero.equipment.armor = { uid: 'start_a', baseId: 'a_cloth1', rarity: 1, enhance: 0, failStack: 0, options: [] };
  return {
    growthV2: true,
    v: SAVE_VERSION, heroName: hero.name, gold: 400, stones: 2, blessings: 0, refineStones: 0, pets: [], activePet: null, shards: 0, cores: 0, scales: 0, coreMerged: true, daily: { date: '', used: {}, cleared: {} }, raid: { week: 0, date: '', used: 0, dmg: {}, claimed: {}, everKilled: {}, best: 0 },
    roster: [hero], party: [hero.uid], board: [], boardLocks: [], guildLevel: 1,
    inventory: [], potions: { p_str: 1 }, maxFloor: 0, bossesKilled: [],
    settings: { ...DEFAULT_SETTINGS }, news: ['마을 지하 묘지에서 마물이 올라오기 시작했다. 장비를 챙겨 홀로 던전으로 향하자.'],
    seed: Math.floor(rng.next() * 1e9), day: 1, deals: [], stoneStock: STONE_STOCK, gems: GEM_START, lamp: 30,
  };
}

/** 매 행동마다 다른 시드 */
export function rngOf(s: GameState) { return new Rng(s.seed++); }
const news = (s: GameState, msg: string) => { s.news.unshift(msg); s.news.length = Math.min(s.news.length, 30); };

export const hero = (s: GameState) => s.roster.find((c) => c.isHero);
/** 길드 기준 레벨: 단원 중 최고 레벨 (모집 레벨·새로고침 비용 기준) */
export const leadLevel = (s: GameState) => Math.max(1, ...s.roster.map((c) => c.level));
export const byUid = (s: GameState, uid: string) => s.roster.find((c) => c.uid === uid);
/** 시즌 2 숫자 배율: 캐릭터 기준 층 = 최고 층 + 1 (최전선에서 몹과 같은 배율) */
export function syncInf(s: GameState) {
  const f = infFloorOf(s);
  for (const c of s.roster) c.inf = f;
}
/** 단계 진행: 단계마다 깬 최고 층 (지옥 = maxFloor) */
export const tierBest = (s: GameState, t: number) => (t === 0 ? s.maxFloor ?? 0 : s.tierBest?.[t] ?? 0);
/** 그 단계가 열렸나: 앞 단계 70층을 깨면 */
export const tierOpen = (s: GameState, t: number) => tierOk(t) && (t === 0 || tierBest(s, t - 1) >= TIER_UNLOCK);
/** 지금 사냥하는 단계 (안 열렸으면 지옥) */
export const curTier = (s: GameState): TierId => { const t = s.tier ?? 0; return tierOk(t) && tierOpen(s, t) ? t : 0; };
/** 가장 높이 올라간 단계와 그 층 (표시용: 「악몽 3층」) */
export function topProgress(s: GameState): { t: TierId; n: number } {
  for (let t = TIERS.length - 1; t > 0; t--) if (tierBest(s, t) > 0) return { t: t as TierId, n: tierBest(s, t) };
  return { t: 0, n: s.maxFloor ?? 0 };
}
/** 최고 기록 이름: 지옥은 예전처럼 지역 이름, 악몽·종말은 「악몽 3층」 */
export const bestName = (s: Pick<GameState, 'maxFloor' | 'tierBest'>) => { const p = topProgress(s as GameState); return p.t ? tierLabel(p.t, p.n) : floorName(Math.max(1, p.n)); };
/** 숫자 배율 기준 층: 지옥 최고 층 + 1 (최대 80) + 악몽·종말에서 깬 층 수 → 단계를 올라도 숫자는 계속 커짐 */
export const infFloorOf = (s: GameState) => Math.min(MAX_FLOOR, (s.maxFloor ?? 0) + 1) + (s.tierBest ?? []).slice(1).reduce((a, n) => a + (n || 0), 0);
/** 다음에 도전할 층 (지금 단계 기준) */
export const huntNext = (s: GameState) => { const t = curTier(s); return t ? Math.min(tierFloors(t), tierBest(s, t) + 1) : maxStartFloor(s); };
/** 레이드 세기 기준: 지금 도전 중인 단계·층을 한 줄 사다리로 (지옥 1~80, 악몽 81~150, 종말 151~220) */
export const ladderNow = (s: GameState) => { const p = topProgress(s); return p.t ? ladderOf(p.t, Math.min(tierFloors(p.t), p.n + 1)) : maxStartFloor(s); };
/** 숫자 배율 (표시·몹 골드용). 골드 비용에는 쓰지 않는다 → data/costs.ts 고정 비용 */
export const priceMult = (s: GameState) => inf(infFloorOf(s));
export const partyChars = (s: GameState) => s.party.map((u) => byUid(s, u)).filter(Boolean) as Character[];
/** 시작 가능한 층: 1 ~ (클리어한 최고 층 + 1) */
export const maxStartFloor = (s: GameState) => Math.min(MAX_FLOOR, s.maxFloor + 1);

export type Result = { ok: true; msg?: string } | { ok: false; msg: string };
const fail = (msg: string): Result => ({ ok: false, msg });

// ───────── 길드 ─────────
// ───────── 일일 던전 ─────────
export function dailyState(s: GameState) {
  const today = kstDate();
  if (s.daily.date !== today) s.daily = { date: today, used: {}, cleared: s.daily.cleared ?? {} };
  return s.daily;
}
export const dailyLeft = (s: GameState, id: string) => DAILY_LIMIT - (dailyState(s).used[id] ?? 0);
export const dailyOpen = (s: GameState, d: DailyDef) => dailyAvailable(d, S2_OPEN.dungeon) && s.maxFloor >= d.unlockFloor && (!d.needRelics || relicsOpen(s));
/** 목록에 보이는 일일 던전 (유물의 성소는 유물이 열려야 보임) */
export const dailyListed = (s: GameState, d: DailyDef) => dailyAvailable(d, S2_OPEN.dungeon) && (!d.needRelics || relicsOpen(s));
export const stageOpen = (s: GameState, d: DailyDef, k: number) => Number.isInteger(k) && k >= 1 && k <= DAILY_STAGES && dailyOpen(s, d) && (k === 1 || (s.daily.cleared[d.id] ?? 0) >= k - 1);
export const bump = (s: GameState, k: string, n = 1) => {
  s.cnt ??= {};
  if ((k === 'huntKill' || k === 'growth' || k === 'dailyClear' || k === 'skillDraw' || k === 'petDraw') && supplyQuestsUnlocked(s)) syncSupplyProgress(s);
  // 날짜가 바뀐 뒤 첫 행동이면 일일 미션 기준을 먼저 잡음 (오늘 한 것부터 셈)
  if (s.dm?.date !== kstDate()) s.dm = { date: kstDate(), base: { ...s.cnt }, chests: [] };
  s.cnt[k] = (s.cnt[k] ?? 0) + n;
};
export function startDaily(s: GameState, id: string, stage: number, potions: string[]): Expedition | string {
  const d = DAILY_BY_ID[id];
  if (!d || !stageOpen(s, d, stage)) return '아직 열리지 않은 단계예요';
  if (dailyLeft(s, id) <= 0) return '오늘 입장 횟수를 다 썼어요 (오전 4시에 초기화)';
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  const pots = potions.filter((p) => (s.potions[p] ?? 0) > 0).slice(0, MAX_POTIONS);
  for (const p of pots) s.potions[p]--;
  const f = d.stageFloor(stage);
  bump(s, 'daily');
  return new Expedition(withGuest(s), { ...DEFAULT_SETTINGS, startFloor: f, targetFloor: f, mode: 'advance', auto: true, retreatHpPct: 0, potions: pots, petMods: petPartyMods(s), pet: petStrike(s), daily: { id, stage } }, rngOf(s));
}
/** 소탕: 클리어한 단계는 전투 없이 보상 */
export function sweepDaily(s: GameState, id: string, stage: number): Result {
  const d = DAILY_BY_ID[id];
  if (!d || !stageOpen(s, d, stage)) return fail('아직 열리지 않은 단계예요');
  const st = dailyState(s);
  if ((st.cleared[id] ?? 0) < stage) return fail('한 번 클리어한 단계만 소탕할 수 있어요');
  if (dailyLeft(s, id) <= 0) return fail('오늘 입장 횟수를 다 썼어요 (오전 4시에 초기화)');
  st.used[id] = (st.used[id] ?? 0) + 1;
  const goldMult = 1 + (fromCharacterExtra(s)?.goldGain ?? 0) / 100;
  const r = dailyReward(d, stage, rewardScale(d.stageFloor(stage)));
  s.gold += Math.round(r.gold * goldMult); s.stones += r.stones; s.blessings += r.blessings; s.refineStones += r.refineStones; s.shards += r.shards; s.cores += r.cores; s.runes = (s.runes ?? 0) + r.runes;
  grantBooks(s, r.books);
  if (r.coffins) s.lamp = (s.lamp ?? 0) + r.coffins;
  if (r.relics) s.relicTickets = (s.relicTickets ?? 0) + r.relics;
  const ups: string[] = [];
  if (r.exp) {
    const party = partyChars(s), each = r.exp / Math.max(1, party.length);
    for (const c of party) { const lv = c.level; gainExp(c, each); syncSkillSlots(c); if (c.level > lv) ups.push(`${c.name} Lv.${c.level}`); }
  }
  const parts = [r.books && `스킬 책 ${r.books}권`, r.coffins && `석관 ${r.coffins}개`, r.relics && `유물 뽑기권 ${r.relics}장`, r.gold && `골드 ${r.gold.toLocaleString('ko-KR')}`, r.exp && `경험치 ${r.exp.toLocaleString('ko-KR')}`, r.stones && `강화석 ${r.stones}`, r.blessings && `축복 ${r.blessings}`, r.refineStones && `제련석 ${r.refineStones}`, r.cores && `핵 ${r.cores}`, r.runes && `고대 룬석 ${r.runes}`].filter(Boolean);
  bump(s, 'dailyClear');
  news(s, `${d.name} ${stage}단계 소탕: ${parts.join(', ')}`);
  bump(s, 'daily');
  return { ok: true, msg: `소탕 완료! ${parts.join(' · ')}${ups.length ? ` · ${ups.join(', ')}` : ''}` };
}
const fromCharacterExtra = (s: GameState) => { const p = partyChars(s); return p.length ? finalStats(p[0], partyMods(p)).extra : null; };

// ───────── 개인 레이드 ─────────
export function raidState(s: GameState) {
  const w = raidWeek(), today = kstDate();
  if (s.raid.week !== w) s.raid = { ...s.raid, week: w, dmg: {}, claimed: {}, best: 0 };
  if (s.raid.date !== today) s.raid = { ...s.raid, date: today, used: 0 };
  return s.raid;
}
export const raidLeft = (s: GameState) => RAID_LIMIT - raidState(s).used;
export function raidOpen(s: GameState, diff: RaidDiff): boolean {
  if (s.maxFloor < 50) return false;
  if (diff === 'hard') return !!s.raid.everKilled.normal;
  if (diff === 'hell') return !!s.raid.everKilled.hard;
  return true;
}
export const raidHpLeft = (s: GameState, diff: RaidDiff) => Math.max(0, raidMaxHp(diff) - (raidState(s).dmg[diff] ?? 0));
export function startRaid(s: GameState, diff: RaidDiff, potions: string[]): Expedition | string {
  if (!raidOpen(s, diff)) return diff === 'normal' ? '마왕숲 50층을 클리어하면 열려요' : `${RAID_DIFF_NAME[diff === 'hell' ? 'hard' : 'normal']} 난이도를 처치하면 열려요`;
  if (raidLeft(s) <= 0) return '오늘 도전 횟수를 다 썼어요 (오전 4시에 초기화)';
  const hpLeft = raidHpLeft(s, diff);
  if (hpLeft <= 0) return '이번 주 벨리알은 이미 쓰러뜨렸어요. 다음 주 월요일에 새 형태로 돌아와요';
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  const pots = potions.filter((p) => (s.potions[p] ?? 0) > 0).slice(0, MAX_POTIONS);
  for (const p of pots) s.potions[p]--;
  const f = RAID_DIFF[diff].floor;
  bump(s, 'raid');
  return new Expedition(partyChars(s), { ...DEFAULT_SETTINGS, startFloor: f, targetFloor: f, mode: 'advance', auto: true, retreatHpPct: 0, potions: pots, petMods: petPartyMods(s), pet: petStrike(s), raid: { diff, week: raidWeek(), hpLeft, maxHp: raidMaxHp(diff) } }, rngOf(s));
}
/** 레이드 결과 반영: 도전 보상 + 구간(25/50/75/처치) 보상 */
function applyRaid(s: GameState, ex: Expedition): string[] {
  const r = ex.settings.raid!;
  const st = raidState(s);
  st.used++;
  const diff = r.diff, m = RAID_DIFF[diff].mult, max = r.maxHp;
  const before = st.dmg[diff] ?? 0;
  const after = Math.min(max, before + ex.raidDealt);
  st.dmg[diff] = after;
  st.best = Math.max(st.best, ex.raidDealt);
  const lines: string[] = [];
  const ar = attemptReward(diff, ex.raidDealt / max);
  s.gold += ar.gold; s.refineStones += ar.refineStones; s.scales += ar.scales;
  lines.push(`도전 보상: 골드 ${ar.gold.toLocaleString('ko-KR')} · 제련석 ${ar.refineStones} · 벨리알의 파편 ${ar.scales}`);
  const claimed = new Set(st.claimed[diff] ?? []);
  const rng = rngOf(s);
  for (const ms of MILESTONES) {
    if (claimed.has(ms) || (after / max) * 100 < ms) continue;
    claimed.add(ms);
    const sc = MILESTONE_SCALES[ms] * m; s.scales += sc;
    if (ms === 25) { s.refineStones += 10 * m; lines.push(`25% 달성: 제련석 ${10 * m} · 벨리알의 파편 ${sc}`); }
    if (ms === 50) { s.cores += 70 * m; lines.push(`50% 달성: 군단장의 핵 ${70 * m} · 벨리알의 파편 ${sc}`); }
    if (ms === 75) { const egg = addPet(s, hatch(rng, RAID_DIFF[diff].eggMin)); lines.push(`75% 달성: 펫 알 → ${PET_GRADE_NAME[egg.grade]} ${PET_BY_ID[egg.kind].name} · 벨리알의 파편 ${sc}`); }
    if (ms === 100) {
      const e = rollSetEquip(rng); e.rarity = 5;
      s.inventory.push(e); s.cores += 5 * m; s.gold += 100000 * m;
      st.everKilled = { ...st.everKilled, [diff]: true };
      lines.push(`처치 보상: 전설 ${EQUIP_BY_ID[e.baseId].name} · 군단장의 핵 ${5 * m} · 골드 ${(100000 * m).toLocaleString('ko-KR')} · 벨리알의 파편 ${sc}`);
    }
  }
  st.claimed[diff] = [...claimed];
  news(s, `레이드(${RAID_DIFF_NAME[diff]}): 벨리알에게 ${ex.raidDealt.toLocaleString('ko-KR')} 피해${ex.raidKilled ? ' — 처치!' : ''}`);
  return lines;
}

// ───────── 제작소 (세트 장비) ─────────
export function craftSet(s: GameState, baseId: string): Result {
  const b = EQUIP_BY_ID[baseId];
  if (!b?.set) return fail('제작할 수 없는 장비예요');
  if (b.set === MYTH_SET) {
    const mc = MYTH_CRAFT_COST[b.slot];
    if ((s.mythEss ?? 0) < mc.ess) return fail(`신화의 정수가 부족해요 (${mc.ess}개 필요)`);
    if (s.gold < mc.gold) return fail('골드가 부족합니다');
    s.mythEss = (s.mythEss ?? 0) - mc.ess; s.gold -= mc.gold;
    const e = rollSetEquip(rngOf(s), b.set, b.id);
    s.inventory.push(e);
    bump(s, 'craft');
    return { ok: true, msg: `신화 장비 ${b.name} 완성! (가방에 들어갔어요)` };
  }
  if (b.set === RAID_SET) {
    const rc = RAID_CRAFT_COST[b.slot];
    if (s.scales < rc.scales) return fail(`벨리알의 파편이 부족해요 (${rc.scales}개 필요)`);
    if (s.gold < rc.gold) return fail('골드가 부족합니다');
    s.scales -= rc.scales; s.gold -= rc.gold;
    const e = rollSetEquip(rngOf(s), b.set, b.id);
    s.inventory.push(e);
    bump(s, 'craft');
  return { ok: true, msg: `${RARITY_NAME[e.rarity]} ${b.name} 완성! (가방에 들어갔어요)` };
  }
  const c = CRAFT_COST[b.slot];
  if (s.cores < c.cores) return fail(`군단장의 핵이 부족해요 (${c.cores}개 필요)`);
  if (s.gold < c.gold) return fail('골드가 부족합니다');
  s.cores -= c.cores; s.gold -= c.gold;
  const e = rollSetEquip(rngOf(s), b.set, b.id);
  s.inventory.push(e);
  bump(s, 'craft');
  return { ok: true, msg: `${RARITY_NAME[e.rarity]} ${b.name} 완성! (가방에 들어갔어요)` };
}

// ───────── 펫 우리 ─────────
export const activePet = (s: GameState) => s.pets.find((p) => p.uid === s.activePet);
export const petPartyMods = (s: GameState) => [...petMods(activePet(s)), ...cardMods(s.cards ?? {}, s.deck ?? []).mods, ...titleMods(s.title), ...growthMods(s.growth), ...relicMods(s.relics)];

// ───────── 시즌 2 유물 ─────────
/** 성장 스탯 6종을 모두 최대로 올리면 열림 */
export const relicsOpen = (s: GameState) => growthDone(s.growth);
/** 고정 비용: 가진 유물 레벨 합으로만 정해짐 (누구나 같은 값) */
/** 유물이 처음 열리면 뽑기권을 한 번 준다 */
export function ensureRelicGift(s: GameState) {
  if (!relicsOpen(s) || s.relicGift) return;
  s.relicGift = true;
  s.relicTickets = (s.relicTickets ?? 0) + RELIC_GIFT;
}

// ───────── 뽑기권이 모자랄 때 다이아로 채우기 (스킬·펫·유물 공통, 한 장에 다이아 100) ─────────
export type TicketKind = 'skill' | 'pet' | 'relic';
export const TICKET_NAME: Record<TicketKind, string> = { skill: '스킬 소환권', pet: '펫 소환권', relic: '유물 뽑기권' };
export const ticketHave = (s: GameState, k: TicketKind) => (k === 'skill' ? s.skillBooks : k === 'pet' ? s.petTickets : s.relicTickets) ?? 0;
function setTickets(s: GameState, k: TicketKind, v: number) { if (k === 'skill') s.skillBooks = v; else if (k === 'pet') s.petTickets = v; else s.relicTickets = v; }
/** n회 뽑을 때 모자란 장수와 그만큼의 다이아 */
export function ticketShort(s: GameState, k: TicketKind, n: number) {
  const short = Math.max(0, n - ticketHave(s, k));
  return { short, gems: short * GEM_DRAW_PRICE, ok: short * GEM_DRAW_PRICE <= (s.gems ?? 0) };
}
/** 뽑기권 n장을 쓴다. 모자라면 useGems일 때만 다이아로 채운다. 실패하면 이유 문구 */
function spendTickets(s: GameState, k: TicketKind, n: number, useGems: boolean): string | null {
  const t = ticketShort(s, k, n);
  if (t.short && !useGems) return `${TICKET_NAME[k]}이 ${t.short}장 부족해요`;
  if (!t.ok) return `다이아가 부족해요 (${t.gems} 필요)`;
  s.gems = (s.gems ?? 0) - t.gems;
  setTickets(s, k, ticketHave(s, k) + t.short - n);
  return null;
}

export interface RelicPull { id: string; lv: number; isNew: boolean; refund: number }
export function drawRelics(s: GameState, n: number, useGems = false): Result & { pulls?: RelicPull[] } {
  if (!relicsOpen(s)) return fail('성장 스탯 6종을 모두 최대로 올리면 열려요');
  n = n === 10 ? 10 : 1;
  const err = spendTickets(s, 'relic', n, useGems);
  if (err) return fail(err);
  const own = (s.relics ??= {});
  const rng = rngOf(s);
  const pulls: RelicPull[] = [];
  for (let i = 0; i < n; i++) {
    const r = rollRelic(rng);
    const cur = own[r.id] ?? 0;
    if (cur >= RELIC_MAX_LV) { s.gems = (s.gems ?? 0) + RELIC_REFUND_GEMS; pulls.push({ id: r.id, lv: cur, isNew: false, refund: RELIC_REFUND_GEMS }); continue; }
    own[r.id] = cur + 1;
    pulls.push({ id: r.id, lv: cur + 1, isNew: cur === 0, refund: 0 });
  }
  const best = pulls.reduce((a, p) => (RELIC_BY_ID[p.id].grade > RELIC_BY_ID[a.id].grade ? p : a));
  return { ok: true, pulls, msg: n === 1 ? `${RELIC_BY_ID[best.id].name} ${best.isNew ? '획득!' : best.refund ? `(최대 레벨 · 다이아 ${RELIC_REFUND_GEMS} 반환)` : `Lv.${best.lv}`}` : `유물 10회 뽑기 · 최고 ${RELIC_BY_ID[best.id].name}` };
}
/** 펫 효과까지 넣은 파티 전투력 */
/** 시즌 2 펫 전투 보조: 데려간 펫이 라운드마다 주인 공격력의 일부로 공격 */
export function petStrike(s: GameState): { name: string; power: number } | undefined {
  const p = activePet(s);
  return p ? { name: petName(p), power: +(0.1 + petValue(p) * 0.03).toFixed(2) } : undefined;
}
/** 시즌 2 AI 동료: 내 캐릭터 실력을 그대로 따라 하는 다른 직업 용병 (4인 레이드 빈자리) */
export function aiCompanion(me: Character, base: BaseJob, i: number): Character {
  const c: Character = JSON.parse(JSON.stringify(me));
  const t = JOBS[me.jobId].tier;
  c.uid = `ai_${i}_${base}`; c.isHero = false;
  c.jobId = jobAtLevel(base, [1, 20, 50, 70, 90][t - 1]);
  c.name = `용병 ${JOBS[c.jobId].name}`;
  c.skillSlots = []; c.skillLv = {}; delete c.skillCopies; delete c.skillDrawStreak; delete c.skillLegendMisses; syncSkillSlots(c);
  return c;
}
export const statePower = (s: GameState) => partyPower(partyChars(s), petPartyMods(s));
function addPet(s: GameState, p: Omit<Pet, 'uid'>): Pet {
  bump(s, 'petSeq');
  const pet = { ...p, uid: `p${s.seed}_${s.cnt!.petSeq}_${Math.floor(rngOf(s).next() * 1e6)}` };
  s.pets.push(pet);
  if (!s.activePet) s.activePet = pet.uid;
  autoMergePets(s);
  return pet;
}
/** 같은 종류·등급 펫은 자동으로 합성 (★ 올리기). 동행 중인 펫이 있으면 그쪽으로. 합친 마리 수 반환 */
export function autoMergePets(s: GameState): number {
  let merged = 0;
  const groups: Record<string, Pet[]> = {};
  for (const p of s.pets) (groups[`${p.kind}:${p.grade}`] ??= []).push(p);
  for (const g of Object.values(groups)) {
    if (g.length < 2) continue;
    g.sort((a, b) => (a.uid === s.activePet ? -1 : b.uid === s.activePet ? 1 : b.stars - a.stars));
    let ti = 0;
    for (let i = 1; i < g.length; i++) {
      while (ti < i && g[ti].stars >= PET_MAX_STARS) ti++;
      if (ti >= i) continue;
      const t = g[ti], food = g[i];
      t.stars = Math.min(PET_MAX_STARS, t.stars + 1 + food.stars);
      s.pets = s.pets.filter((x) => x !== food);
      if (s.activePet === food.uid) s.activePet = t.uid;
      merged++;
    }
  }
  return merged;
}
/** 등급 이하 펫 일괄 보내기 (동행 중 제외) */
export function sellPetsUpTo(s: GameState, grade: Grade): Result {
  const list = s.pets.filter((p) => p.grade <= grade && p.uid !== s.activePet);
  if (!list.length) return fail('보낼 펫이 없어요');
  const gold = list.reduce((a, p) => a + petSellPrice(p), 0);
  s.pets = s.pets.filter((p) => !list.includes(p));
  s.gold += gold;
  return { ok: true, msg: `${list.length}마리를 보냈어요 · +${fmtG(gold)}G` };
}
export let lastHatch: { kind: string; grade: Grade }[] = [];
export function buyEggs(s: GameState, n: number, useTickets = false, useGems = false): Result {
  if (n !== 1 && n !== 10) return fail('소환 횟수를 확인해 주세요');
  const cost = EGG_PRICE * n;
  if (useTickets) {
    if (!supplyQuestsUnlocked(s)) return fail('초반 가이드를 먼저 완료해 주세요');
    const err = spendTickets(s, 'pet', n, useGems);
    if (err) return fail(err);
  } else {
    if (s.gold < cost) return fail('골드가 부족합니다');
    s.gold -= cost;
  }
  const r = rngOf(s);
  const before = s.pets.length;
  const got = Array.from({ length: n }, () => {
    const pet = hatch(r, useTickets && (s.petLegendMisses ?? 0) >= LEGEND_DRAW_LIMIT - 1 ? 5 : 1);
    if (useTickets) s.petLegendMisses = pet.grade === 5 ? 0 : (s.petLegendMisses ?? 0) + 1;
    return addPet(s, pet);
  });
  if (useTickets) bump(s, 'petDraw', n);
  const merged = before + n - s.pets.length;
  const best = got.reduce((a, b) => (b.grade > a.grade ? b : a));
  lastHatch = got.map((p) => ({ kind: p.kind, grade: p.grade }));
  return { ok: true, msg: `${n === 1 ? `${PET_GRADE_NAME[best.grade]} ${PET_BY_ID[best.kind].name} 부화!` : `알 ${n}개 부화! 최고 ${PET_GRADE_NAME[best.grade]} ${PET_BY_ID[best.kind].name}`}${merged ? ` · 중복 ${merged}마리 자동 합성` : ''}` };
}
export function setActivePet(s: GameState, uid: string): Result {
  const p = s.pets.find((x) => x.uid === uid);
  if (!p) return fail('펫을 찾을 수 없습니다');
  s.activePet = uid;
  return { ok: true, msg: `${PET_BY_ID[p.kind].name}을(를) 데려갑니다` };
}
/** 같은 종류·등급 펫을 먹여 +1성 */
export function mergePet(s: GameState, uid: string): Result {
  const p = s.pets.find((x) => x.uid === uid);
  if (!p) return fail('펫을 찾을 수 없습니다');
  if (p.stars >= PET_MAX_STARS) return fail('이미 최대 성급이에요');
  const food = s.pets.filter((x) => x.uid !== uid && x.kind === p.kind && x.grade === p.grade && x.uid !== s.activePet).sort((a, b) => a.stars - b.stars)[0];
  if (!food) return fail('같은 종류·등급의 펫이 하나 더 필요해요');
  s.pets = s.pets.filter((x) => x !== food);
  p.stars = Math.min(PET_MAX_STARS, p.stars + 1 + food.stars);
  return { ok: true, msg: `${PET_BY_ID[p.kind].name} ★${p.stars}!` };
}
export function sellPet(s: GameState, uid: string): Result {
  const p = s.pets.find((x) => x.uid === uid);
  if (!p) return fail('펫을 찾을 수 없습니다');
  if (s.activePet === uid) return fail('데려가는 펫은 팔 수 없어요');
  s.pets = s.pets.filter((x) => x !== p);
  s.gold += petSellPrice(p);
  return { ok: true, msg: `${fmtG(petSellPrice(p))}G에 보냈어요` };
}
const fmtG = (n: number) => n.toLocaleString('ko-KR');

export function setRow(s: GameState, uid: string, row: Row): Result {
  const c = byUid(s, uid);
  if (!c) return fail('단원을 찾을 수 없습니다');
  c.row = row;
  return { ok: true };
}
export function setTarget(s: GameState, uid: string, t: TargetPref): Result {
  const c = byUid(s, uid);
  if (!c) return fail('단원을 찾을 수 없습니다');
  c.target = t;
  return { ok: true, msg: `${c.name}: ${TARGET_NAME[t]}` };
}

export const guildUpgradeCost = (lv: number) => 1500 * lv * lv;
export function advance(s: GameState, uid: string, to: JobId): Result {
  const c = byUid(s, uid);
  if (!c || !canAdvance(c)) return fail('전직 조건이 안 됩니다');
  advanceJob(c, to);
  news(s, `${c.name}이(가) ${JOBS[to].name}(으)로 전직했다!`);
  return { ok: true, msg: `${JOBS[to].name} 전직!` };
}

/** 스킬 장착: idx 칸에 넣는다 (이미 다른 칸에 있으면 자리를 바꾼다) */
export function equipSkill(s: GameState, uid: string, skillId: string, idx: number): Result {
  const c = byUid(s, uid);
  if (!c) return fail('캐릭터를 찾을 수 없습니다');
  if (!unlockedSkills(c).includes(skillId)) return fail('아직 배우지 않은 스킬이에요');
  if (!Number.isInteger(idx)) return fail('장착 칸을 확인해 주세요');
  if (c.skillCopies && (idx < 0 || idx >= skillSlotLimit(c) || idx > c.skillSlots.length)) return fail('아직 열리지 않은 스킬 칸이에요');
  const at = c.skillCopies ? idx : Math.max(0, Math.min(c.skillSlots.length - 1, idx));
  const cur = c.skillSlots.findIndex((x) => x.skillId === skillId);
  const slot = { skillId, condition: SKILLS[skillId].defaultCondition };
  if (cur >= 0 && at === c.skillSlots.length) return fail('이미 장착한 스킬이에요');
  if (cur >= 0) [c.skillSlots[cur], c.skillSlots[at]] = [c.skillSlots[at], c.skillSlots[cur]];
  else c.skillSlots[at] = slot;
  keepPreset(c);
  return { ok: true, msg: `${SKILLS[skillId].name} 장착` };
}

export function moveSkill(s: GameState, uid: string, idx: number, dir: -1 | 1) {
  const c = byUid(s, uid);
  if (!c) return;
  const j = idx + dir;
  if (!Number.isInteger(idx) || idx < 0 || idx >= Math.min(c.skillSlots.length, skillSlotLimit(c)) || j < 0 || j >= Math.min(c.skillSlots.length, skillSlotLimit(c))) return;
  [c.skillSlots[idx], c.skillSlots[j]] = [c.skillSlots[j], c.skillSlots[idx]];
  keepPreset(c);
}
/** 지금 장착 스킬을 현재 프리셋에 기록 */
export function keepPreset(c: Character) {
  const p = (c.skillPresets ??= []);
  p[c.preset ?? 0] = c.skillSlots.map((x) => x.skillId);
}
/** 프리셋 바꾸기: 지금 것을 저장하고 i번을 불러온다 (비어 있으면 지금 것을 복사) */
export function setPreset(s: GameState, uid: string, i: number): Result {
  const c = byUid(s, uid);
  if (!c) return fail('캐릭터를 찾을 수 없습니다');
  const n = Math.max(0, Math.min(SKILL_PRESETS - 1, i));
  keepPreset(c);
  c.preset = n;
  const ids = c.skillPresets![n];
  if (ids?.length) c.skillSlots = ids.filter((id) => SKILLS[id]).map((id) => ({ skillId: id, condition: SKILLS[id].defaultCondition }));
  syncSkillSlots(c);
  keepPreset(c);
  return { ok: true, msg: `스킬 프리셋 ${n + 1}` };
}

// ───────── 장비 ─────────
export function canWear(c: Character, e: Equip) {
  const b = EQUIP_BY_ID[e.baseId];
  return !b.jobs || b.jobs.includes(JOBS[c.jobId].base);
}

/** 아이템이 들어갈 칸: 반지는 빈 칸 먼저, 둘 다 차 있으면 지정 칸(없으면 1번) */
export function targetSlot(c: Character, e: Equip, want?: EquipSlot): EquipSlot {
  const opts = wornSlots(EQUIP_BY_ID[e.baseId].slot);
  if (want && opts.includes(want)) return want;
  return opts.find((x) => !c.equipment[x]) ?? opts[0];
}
/** 캐릭터가 이 장비를 끼고 있는 칸 */
export const slotOfWorn = (c: Character, e: Equip) => EQUIP_SLOTS.find((x) => c.equipment[x]?.uid === e.uid);

export function equip(s: GameState, uid: string, equipUid: string, want?: EquipSlot): Result {
  const c = byUid(s, uid);
  const idx = s.inventory.findIndex((e) => e.uid === equipUid);
  if (!c || idx < 0) return fail('장비를 찾을 수 없습니다');
  const e = s.inventory[idx];
  if (!canWear(c, e)) return fail('이 직업은 착용할 수 없습니다');
  const slot = targetSlot(c, e, want);
  s.inventory.splice(idx, 1);
  const old = c.equipment[slot];
  if (old) { old.enhance = 0; old.failStack = 0; s.inventory.push(old); }
  c.equipment[slot] = e;
  wearSlotEnh(c, slot);
  return { ok: true };
}
/** 칸 강화를 지금 낀 장비에 옮겨 씀 */
function wearSlotEnh(c: Character, slot: EquipSlot) {
  const e = c.equipment[slot]; if (!e) return;
  const se = (c.slotEnh ??= {})[slot] ?? { lv: 0, fail: 0 };
  e.enhance = se.lv; e.failStack = se.fail; e.star = se.star ?? 0; // 강화·승급 별은 칸에 남음
}

export function unequip(s: GameState, uid: string, slot: EquipSlot): Result {
  const c = byUid(s, uid);
  const e = c?.equipment[slot];
  if (!c || !e) return fail('장비가 없습니다');
  delete c.equipment[slot];
  e.enhance = 0; e.failStack = 0; e.star = 0; // 강화·별은 칸에 남음
  s.inventory.push(e);
  return { ok: true };
}

/** 창고에서 바로 장착: 다른 사람이 끼고 있으면 벗겨서 옮김 */
export function equipTo(s: GameState, equipUid: string, uid: string, want?: EquipSlot): Result {
  const f = findEquip(s, equipUid);
  const c = byUid(s, uid);
  if (!f || !c) return fail('장비를 찾을 수 없습니다');
  if (!canWear(c, f.e)) return fail(`${c.name}은(는) 착용할 수 없습니다`);
  if (f.owner === c && (!want || c.equipment[want] === f.e)) return { ok: true };
  if (f.owner) unequip(s, f.owner.uid, slotOfWorn(f.owner, f.e)!);
  const r = equip(s, uid, equipUid, want);
  return r.ok ? { ok: true, msg: `${c.name}에게 장착` } : r;
}

// ───────── 자동 장착 (가방 장비만 사용, 다른 단원 장비는 건드리지 않음) ─────────
const EQ_SLOTS: EquipSlot[] = EQUIP_SLOTS;
export const SLOT_KO: Record<EquipSlot, string> = { weapon: '무기', hat: '모자', armor: '상의', bottom: '하의', accessory: '목걸이', ring1: '반지1', ring2: '반지2' };

/** 한 칸에 가방 장비 중 전투력이 가장 오르는 것 (없으면 null) */
function bestBagItem(s: GameState, c: Character, slot: EquipSlot): { item: Equip; gain: number } | null {
  const cur = c.equipment[slot];
  const base = charPower(c);
  let best: { item: Equip; gain: number } | null = null;
  for (const e of s.inventory) {
    if (!wornSlots(EQUIP_BY_ID[e.baseId].slot).includes(slot) || !canWear(c, e)) continue;
    c.equipment[slot] = e;
    const gain = charPower(c) - base;
    if (gain > 0 && (!best || gain > best.gain)) best = { item: e, gain };
  }
  if (cur) c.equipment[slot] = cur; else delete c.equipment[slot];
  return best;
}

export function autoEquip(s: GameState, uid: string): Result {
  const c = byUid(s, uid);
  if (!c) return fail('캐릭터를 찾을 수 없습니다');
  const before = charPower(c);
  const changed: string[] = [];
  for (const slot of EQ_SLOTS) {
    const b = bestBagItem(s, c, slot);
    if (!b) continue;
    equip(s, uid, b.item.uid, slot);
    changed.push(SLOT_KO[slot]);
  }
  if (!changed.length) return { ok: true, msg: '이미 가방 장비 중 최적이에요' };
  return { ok: true, msg: `${c.name} 전투력 ${before.toLocaleString('ko-KR')} → ${charPower(c).toLocaleString('ko-KR')} (${changed.join('·')} 교체)` };
}

/** 파티 전체: 전투력이 가장 크게 오르는 교체부터 하나씩 반복 */
export function autoEquipParty(s: GameState): Result {
  const party = partyChars(s);
  const before = partyPower(party);
  let swaps = 0;
  for (let guard = 0; guard < 50; guard++) {
    let pick: { c: Character; item: Equip; gain: number; slot: EquipSlot } | null = null;
    for (const c of party) for (const slot of EQ_SLOTS) {
      const b = bestBagItem(s, c, slot);
      if (b && (!pick || b.gain > pick.gain)) pick = { c, item: b.item, gain: b.gain, slot };
    }
    if (!pick) break;
    equip(s, pick.c.uid, pick.item.uid, pick.slot);
    swaps++;
  }
  if (!swaps) return { ok: true, msg: '이미 가방 장비 중 최적이에요' };
  const after = partyPower(party);
  return { ok: true, msg: `파티 전투력 ${before.toLocaleString('ko-KR')} → ${after.toLocaleString('ko-KR')} (${swaps}개 교체)` };
}

/** 장비 전체 해제: 한 명 */
export function unequipAll(s: GameState, uid: string): Result {
  const c = byUid(s, uid);
  if (!c) return fail('캐릭터를 찾을 수 없습니다');
  const n = Object.values(c.equipment).filter(Boolean).length;
  if (!n) return fail('끼고 있는 장비가 없어요');
  for (const sl of EQ_SLOTS) if (c.equipment[sl]) unequip(s, uid, sl);
  return { ok: true, msg: `${c.name} 장비 ${n}개를 가방에 넣었어요` };
}
/** 장비 전체 해제: 출전 파티 전원 */
export function unequipParty(s: GameState): Result {
  let n = 0;
  for (const c of partyChars(s)) for (const sl of EQ_SLOTS) if (c.equipment[sl]) { unequip(s, c.uid, sl); n++; }
  return n ? { ok: true, msg: `파티 장비 ${n}개를 가방에 넣었어요` } : fail('파티가 끼고 있는 장비가 없어요');
}

/** 장착 중이거나 가방에 있는 장비 찾기 */
export function findEquip(s: GameState, equipUid: string): { e: Equip; owner?: Character } | null {
  const inv = s.inventory.find((e) => e.uid === equipUid);
  if (inv) return { e: inv };
  for (const c of s.roster) for (const e of Object.values(c.equipment)) if (e?.uid === equipUid) return { e, owner: c };
  return null;
}

export function enhanceEquip(s: GameState, equipUid: string, useBlessing: boolean): Result & { success?: boolean } {
  const f = findEquip(s, equipUid);
  if (!f) return fail('장비를 찾을 수 없습니다');
  if (!f.owner) return fail('강화는 칸에 붙어요 · 끼고 있는 장비에서 강화하세요');
  if (f.e.enhance >= ENHANCE_MAX) return fail('이미 최대 강화입니다');
  const cost = enhanceCost(f.e.enhance + 1);
  if (s.stones < cost.stone) return fail('강화석이 부족합니다');
  if (s.gold < cost.gold) return fail('골드가 부족합니다');
  if (useBlessing && s.blessings < 1) return fail('축복 주문서가 없습니다');
  bump(s, 'enh');
  s.stones -= cost.stone;
  s.gold -= cost.gold;
  if (useBlessing) s.blessings--;
  const r = doEnhance(f.e, rngOf(s), useBlessing);
  // 칸 강화: 끼고 있는 칸에 기록
  if (f.owner) { const sl = slotOfWorn(f.owner, f.e); if (sl) { const se = (f.owner.slotEnh ??= {}); se[sl] = { ...se[sl], lv: f.e.enhance, fail: f.e.failStack, star: f.e.star ?? 0 }; } }
  return r.success
    ? { ok: true, success: true, msg: `+${f.e.enhance} 강화 성공!` }
    : { ok: true, success: false, msg: `강화 실패… (다음 성공률 +${f.e.failStack * enhancePity(f.e.enhance)}%p)` };
}

export const dismantleValue = (e: Equip) => e.rarity + Math.floor(e.enhance / 3);
/** 자동 강화: target 단계가 될 때까지 (재료가 떨어지면 멈춤). 실패해도 단계 하락·파괴 없음 */
export function autoEnhance(s: GameState, equipUid: string, target: number, useBlessing: boolean): Result {
  const f = findEquip(s, equipUid);
  if (!f) return fail('장비를 찾을 수 없습니다');
  if (f.e.enhance >= target) return fail(`이미 +${f.e.enhance}이에요`);
  const start = f.e.enhance;
  let tries = 0, stones = 0, gold = 0, bless = 0, stop = '';
  while (f.e.enhance < target && tries < 500) {
    const cost = enhanceCost(f.e.enhance + 1);
    const ub = useBlessing && s.blessings > 0;
    if (s.stones < cost.stone) { stop = '강화석 부족'; break; }
    if (s.gold < cost.gold) { stop = '골드 부족'; break; }
    const r = enhanceEquip(s, equipUid, ub);
    if (!r.ok) { stop = r.msg ?? ''; break; }
    tries++; stones += cost.stone; gold += cost.gold; if (ub) bless++;
  }
  const b = EQUIP_BY_ID[f.e.baseId].name;
  const done = f.e.enhance >= target;
  return { ok: true, msg: `${b} +${start} → +${f.e.enhance}${done ? ' 달성!' : ` (${stop}로 멈춤)`} · ${tries}회 시도 · 강화석 ${stones} · ${gold.toLocaleString('ko-KR')}G${bless ? ` · 축복 ${bless}` : ''}` };
}

export function dismantle(s: GameState, equipUid: string): Result {
  const idx = s.inventory.findIndex((e) => e.uid === equipUid);
  if (idx < 0) return fail('가방에 있는 장비만 분해할 수 있습니다');
  const v = dismantleValue(s.inventory[idx]);
  s.inventory.splice(idx, 1);
  s.stones += v;
  return { ok: true, msg: `강화석 ${v}개 획득` };
}

// ───────── 상점 ─────────
export const equipPrice = (tier: number, rarity: Rarity) => Math.round(160 * tier * tier * RARITY_MULT[rarity] ** 2);
export const sellPrice = (e: Equip) => Math.round(equipPrice(EQUIP_BY_ID[e.baseId].tier, e.rarity) * 0.3 * (1 + e.enhance * 0.1));
export const shopTier = (s: GameState) => Math.max(...TIER_INFO.filter((t) => !t.shopAfter || s.bossesKilled.includes(t.shopAfter)).map((t) => t.tier));

export function sellEquip(s: GameState, equipUid: string): Result {
  const idx = s.inventory.findIndex((e) => e.uid === equipUid);
  if (idx < 0) return fail('가방에 없는 장비입니다');
  const p = sellPrice(s.inventory[idx]);
  s.inventory.splice(idx, 1);
  s.gold += p;
  return { ok: true, msg: `${p}G에 판매` };
}

// ───────── 골드 사용처 ─────────
/** 탐험에서 돌아올 때마다: 강화석 재고 채움 (+ 날짜가 바뀌었으면 오늘의 상점 갱신) */
export function refreshDaily(s: GameState) {
  s.stoneStock = STONE_STOCK;
  ensureShopDay(s);
}

// ───────── 오늘의 상점 (KST 오전 4시마다 10칸) ─────────
export const SHOP_SLOTS = 10;
/** 등급별 가격 배수 — 전설은 비싸지만 몇 번 탐험하면 살 수 있게 */
const SHOP_PRICE_MULT: Record<Rarity, number> = { 1: 1, 2: 0.9, 3: 1.0, 4: 1.2, 5: 1.5, 6: 2 };
export const shopPrice = (tier: number, r: Rarity) => Math.round(equipPrice(tier, r) * SHOP_PRICE_MULT[r] / 10) * 10;

function shopEquip(rng: Rng, tier: number, r: Rarity, used: Set<string>): Equip {
  const all = EQUIP_BASES.filter((b) => b.tier === tier && !b.set);
  const cands = all.filter((b) => !used.has(b.id));
  const base = rng.pick(cands.length ? cands : all);
  used.add(base.id);
  const pot = r === 5 ? 2 : 1;
  return { uid: `shop_${Math.floor(rng.next() * 1e9).toString(36)}`, baseId: base.id, rarity: r, enhance: 0, failStack: 0, options: r >= 3 ? rollLines(rng, base.slot, tier, pot, r - 2) : [], ...(r >= 3 ? { pot } : {}) };
}

/** 오늘 날짜(KST)의 상점이 아니면 새로 채움: 전설 2~3 · 영웅 3 · 희귀 2~3 · 나머지 고급, 일부는 한 티어 아래 */
export function ensureShopDay(s: GameState) {
  const today = kstDate();
  if (s.shopDay === today && s.deals.length) return;
  const r = rngOf(s);
  const top = shopTier(s);
  const legends = r.chance(50) ? 3 : 2;
  const plan: Rarity[] = [...Array(legends).fill(5), 4, 4, 4, 3, 3, 3, 2, 2].slice(0, SHOP_SLOTS) as Rarity[];
  const used = new Set<string>();
  s.deals = plan.map((rar, i) => {
    // 전설·영웅은 현재 티어, 나머지 중 일부는 한 티어 아래(싸게 구멍 메우기용)
    const tier = rar >= 4 || top === 1 || i % 2 === 0 ? top : top - 1;
    return { equip: shopEquip(r, tier, rar, used), price: shopPrice(tier, rar), sold: false };
  });
  s.shopDay = today;
  s.packBought = 0;
}

export function buyDeal(s: GameState, i: number): Result {
  ensureShopDay(s);
  const d = s.deals[i];
  if (!d || d.sold) return fail('이미 팔린 상품입니다');
  if (s.gold < d.price) return fail('골드가 부족합니다');
  s.gold -= d.price;
  bump(s, 'buy');
  s.inventory.push({ ...d.equip, uid: `e_${s.seed++}` });
  d.sold = true;
  return { ok: true, msg: `${EQUIP_BY_ID[d.equip.baseId].name} 구매` };
}

/** 신비 카드 팩: 하루 3개, 티어에 따라 가격 상승 */
export const PACK_DAILY = 3;
export const packPrice = (s: GameState) => 1500 * shopTier(s);
export function buyPack(s: GameState, n: number): Result {
  ensureShopDay(s);
  const k = Math.min(n, PACK_DAILY - (s.packBought ?? 0));
  if (k <= 0) return fail('오늘 카드 팩은 다 팔렸어요. 내일 오전 4시에 다시 들어와요');
  const cost = packPrice(s) * k;
  if (s.gold < cost) return fail('골드가 부족합니다');
  s.gold -= cost;
  s.packBought = (s.packBought ?? 0) + k;
  bump(s, 'buy');
  s.cardPacks = (s.cardPacks ?? 0) + k;
  return { ok: true, msg: `신비 카드 팩 ${k}개 구매 (카드 보관함에서 개봉)` };
}

/** 시즌 2에서는 상점이 닫혀 있음. 숫자 배율 없이 시즌 1 값 그대로 */
export const stonePrice = (s: GameState) => Math.round(80 + 40 * shopTier(s) * shopTier(s));
export function buyStones(s: GameState, n: number): Result {
  const k = Math.min(n, s.stoneStock);
  if (k <= 0) return fail('오늘 강화석은 다 팔렸어요. 탐험에서 돌아오면 다시 들어와요');
  const cost = stonePrice(s) * k;
  if (s.gold < cost) return fail('골드가 부족합니다');
  s.gold -= cost; s.stones += k; s.stoneStock -= k;
  bump(s, 'buy');
  return { ok: true, msg: `강화석 ${k}개 구매` };
}

/** 훈련소: 골드로 1레벨 올리기 (직업 상한까지) */
export const trainCost = (c: Character) => Math.round(expToNext(c.level) * 1.5);
/** 골드 성장: want번(최대 'max') 올리기 */
export function buyGrowth(s: GameState, key: GrowthKey, want: number): Result {
  const g = GROWTH_BY_KEY[key];
  if (!g) return fail('알 수 없는 성장');
  const lv = s.growth?.[key] ?? 0;
  if (g.max !== undefined && lv >= g.max) return fail('이미 최대 레벨이에요');
  const limit = growthBandLimit(s.growth);
  if (lv >= limit) return fail(`다른 성장 스탯을 Lv.${limit}까지 올리면 다음 구간이 열려요`);
  const { n, cost } = growthBuy(g, lv, want, s.gold, limit);
  if (!n) return fail('골드가 부족합니다');
  s.gold -= cost;
  s.growth = { ...s.growth, [key]: lv + n };
  bump(s, 'growth', n);
  ensureRelicGift(s);
  return { ok: true, msg: `${g.name} Lv.${lv + n} (+${n})` };
}

// ───────── 시즌 2 스킬 레벨 ─────────
export const SKILL_LV_MAX = 10;
/** 같은 카드의 중복 소모량. 기존 책 강화와 전설은 현재 레벨만큼 소비한다. */
export const skillLvCost = (lv: number, grade?: Grade) =>
  grade && grade < 5 ? lv + Math.ceil(lv / grade) : lv;
/** 누적 소환 횟수로 뽑기 레벨을 계산한다. 기존 세이브의 기록도 반영한다. */
const SUMMON_LEVEL_START = [0, 10, 30, 60, 100, 150, 210, 280, 360, 450];
export function summonLevel(s: GameState, kind: 'skill' | 'pet') {
  const count = s.cnt?.[kind === 'skill' ? 'skillDraw' : 'petDraw'] ?? 0;
  const next = SUMMON_LEVEL_START.findIndex((start) => start > count);
  if (next < 0) return { level: SUMMON_LEVEL_START.length, progress: 0, goal: 0 };
  const start = SUMMON_LEVEL_START[next - 1];
  return { level: next, progress: count - start, goal: SUMMON_LEVEL_START[next] - start };
}
export const SKILL_DRAW_PITY = 5;
export const skillCatalog = (c: Character) => SKILL_CARDS[JOBS[c.jobId].base];
export function skillDrawPool(c: Character) {
  const { tier } = JOBS[c.jobId];
  return skillCatalog(c).filter((card) => skillCardOpen(card, tier, c.level));
}

export interface SkillPull { id: string; copies: number; learned: boolean; stones: number }
export function drawSkills(s: GameState, uid: string, count: number, useGems = false): Result & { pulls?: SkillPull[] } {
  const c = byUid(s, uid);
  if (!c?.skillCopies) return fail('스킬 소환을 사용할 수 없어요');
  if (count !== 1 && count !== 10) return fail('소환 횟수를 확인해 주세요');
  const err = spendTickets(s, 'skill', count, useGems);
  if (err) return fail(err);
  const pool = skillDrawPool(c), owned = c.skillCopies, rng = rngOf(s);
  const pulls = new Map<string, SkillPull>();
  for (let i = 0; i < count; i++) {
    const misses: number = c.skillLegendMisses ?? 0;
    const legendaryDue = misses >= LEGEND_DRAW_LIMIT - 1;
    const fresh = pool.filter(({ id }) => owned[id] === undefined);
    const noveltyDue = fresh.length > 0 && (c.skillDrawStreak ?? 0) >= SKILL_DRAW_PITY - 1;
    const candidates = legendaryDue ? pool.filter((card) => card.grade === 5) : noveltyDue ? fresh : pool;
    const grades = SKILL_GRADES.filter((grade) => candidates.some((card) => card.grade === grade));
    const grade = rng.weighted(grades, (g) => SKILL_CARD_ODDS[g]);
    const sameGrade = candidates.filter((card) => card.grade === grade);
    const useful = sameGrade.filter(({ id }) => (c.skillLv?.[id] ?? 1) < SKILL_LV_MAX);
    const { id } = rng.pick(useful.length ? useful : sameGrade);
    const learned = owned[id] === undefined;
    const maxed = !learned && (c.skillLv?.[id] ?? 1) >= SKILL_LV_MAX;
    if (learned) owned[id] = 0;
    else if (maxed) s.stones++;
    else owned[id]++;
    c.skillLegendMisses = grade === 5 ? 0 : misses + 1;
    c.skillDrawStreak = learned ? 0 : Math.min(SKILL_DRAW_PITY - 1, (c.skillDrawStreak ?? 0) + 1);
    const prev = pulls.get(id);
    pulls.set(id, {
      id, learned: learned || !!prev?.learned,
      copies: (prev?.copies ?? 0) + Number(!learned && !maxed),
      stones: (prev?.stones ?? 0) + Number(maxed),
    });
  }
  bump(s, 'skillDraw', count);
  syncSkillSlots(c);
  return { ok: true, pulls: [...pulls.values()] };
}

export function skillCardReady(c: Character, id: string): boolean {
  const card = SKILL_CARD_BY_ID[id], job = JOBS[c.jobId];
  return !!card && skillCatalog(c).includes(card) && c.skillCopies?.[id] !== undefined && skillCardOpen(card, job.tier, c.level);
}

export function canLevelSkill(s: GameState, c: Character, id: string): boolean {
  const lv = c.skillLv?.[id] ?? 1;
  const available = c.skillCopies ? (c.skillCopies[id] ?? 0) : (s.skillBooks ?? 0);
  return lv < SKILL_LV_MAX && available >= skillLvCost(lv, c.skillCopies ? SKILL_CARD_BY_ID[id]?.grade : undefined);
}

function grantBooks(s: GameState, n: number) { if (n > 0) s.skillBooks = (s.skillBooks ?? 0) + n; return n; }
export function levelSkill(s: GameState, uid: string, skillId: string): Result {
  const c = byUid(s, uid);
  if (!c) return fail('캐릭터를 찾을 수 없습니다');
  if (c.skillCopies ? !skillCardReady(c, skillId) : !unlockedSkills(c).includes(skillId)) return fail('아직 사용할 수 없는 스킬이에요');
  const lv = c.skillLv?.[skillId] ?? 1;
  if (lv >= SKILL_LV_MAX) return fail('이미 최대 레벨이에요');
  const cost = skillLvCost(lv, c.skillCopies ? SKILL_CARD_BY_ID[skillId]?.grade : undefined);
  if (!canLevelSkill(s, c, skillId)) return fail(c.skillCopies ? `중복 카드가 ${cost}장 필요해요` : `스킬 책이 ${cost}권 필요해요 (봉인된 서고와 보스 처치로 획득)`);
  if (c.skillCopies) c.skillCopies[skillId] -= cost;
  else s.skillBooks = (s.skillBooks ?? 0) - cost;
  c.skillLv = { ...c.skillLv, [skillId]: lv + 1 };
  return { ok: true, msg: `${SKILL_CARD_BY_ID[skillId]?.name ?? SKILLS[skillId].name} Lv.${lv + 1}` };
}

export function levelAllSkills(s: GameState, uid: string): Result {
  const c = byUid(s, uid);
  if (!c?.skillCopies) return fail('일괄 강화를 사용할 수 없어요');
  let upgraded = 0;
  for (const { id } of skillDrawPool(c)) {
    if (!skillCardReady(c, id)) continue;
    while (canLevelSkill(s, c, id)) {
      const result = levelSkill(s, uid, id);
      if (!result.ok) return result;
      upgraded++;
    }
  }
  return upgraded ? { ok: true, msg: `스킬 레벨 총 +${upgraded}` } : fail('강화할 수 있는 스킬이 없어요');
}

export function canTrain(s: GameState, c: Character): string | null {
  if (c.level >= levelCap(c)) return '전직해야 더 성장할 수 있어요';
  return null;
}
export function train(s: GameState, uid: string): Result {
  const c = byUid(s, uid);
  if (!c) return fail('단원을 찾을 수 없습니다');
  const no = canTrain(s, c);
  if (no) return fail(no);
  const cost = trainCost(c);
  if (s.gold < cost) return fail('골드가 부족합니다');
  s.gold -= cost;
  c.level++;
  c.exp = 0;
  syncSkillSlots(c);
  return { ok: true, msg: `${c.name} Lv.${c.level} 달성!` };
}

/** 재련: 희귀 이상 장비의 추가 옵션 다시 굴리기 */
/** 제련소: 고정하지 않은 옵션 칸(최대 3칸)을 다시 새김 */
export const refineCost = (e: Equip) => ({
  stones: refineStoneCost(0),
  gold: refineGoldCost(EQUIP_BY_ID[e.baseId].tier, e.rarity),
});
/** 잠재 등급업 판정: 확률 또는 천장 */
function tryUp(r: Rng, g: number, pity: number): { g: number; pity: number; up: boolean } {
  if (g >= 4) return { g, pity: 0, up: false };
  const p = pity + 1;
  if (r.chance(POT_UP[g]) || p >= POT_PITY[g]) return { g: g + 1, pity: 0, up: true };
  return { g, pity: p, up: false };
}
export function refine(s: GameState, equipUid: string): Result {
  const f = findEquip(s, equipUid);
  if (!f) return fail('장비를 찾을 수 없습니다');
  const cost = refineCost(f.e);
  if (s.refineStones < cost.stones) return fail(`제련석이 부족합니다 (${cost.stones}개 필요)`);
  if (s.gold < cost.gold) return fail('골드가 부족합니다');
  s.refineStones -= cost.stones;
  s.gold -= cost.gold;
  const r = rngOf(s);
  const tier = EQUIP_BY_ID[f.e.baseId].tier;
  const t = tryUp(r, f.e.pot ?? 1, f.e.potPity ?? 0);
  f.e.pot = t.g; f.e.potPity = t.pity;
  f.e.options = rollLines(r, EQUIP_BY_ID[f.e.baseId].slot, tier, t.g, OPTION_SLOTS);
  delete f.e.locked;
  bump(s, 'refine');
  return { ok: true, msg: t.up ? `✨ 잠재 등급 상승! ${POT_NAME[t.g]}` : `제련 완료! 제련석 -${cost.stones}` };
}

/** 에디셔널 잠재: 고대 룬석으로 (처음엔 레어로 개방) */
export const addCost = (e: Equip) => ({
  runes: addRuneCost(0),
  gold: refineGoldCost(EQUIP_BY_ID[e.baseId].tier, e.rarity),
});
export function refineAdd(s: GameState, equipUid: string): Result {
  const f = findEquip(s, equipUid);
  if (!f) return fail('장비를 찾을 수 없습니다');
  const cost = addCost(f.e);
  if ((s.runes ?? 0) < cost.runes) return fail(`고대 룬석이 부족합니다 (${cost.runes}개 필요)`);
  if (s.gold < cost.gold) return fail('골드가 부족합니다');
  s.runes = (s.runes ?? 0) - cost.runes;
  s.gold -= cost.gold;
  const r = rngOf(s);
  const tier = EQUIP_BY_ID[f.e.baseId].tier;
  if (!f.e.addG) {
    f.e.addG = 1; f.e.addPity = 0;
    f.e.add = rollLines(r, EQUIP_BY_ID[f.e.baseId].slot, tier, 1, OPTION_SLOTS, true);
    return { ok: true, msg: '에디셔널 잠재 개방! (레어)' };
  }
  const t = tryUp(r, f.e.addG, f.e.addPity ?? 0);
  f.e.addG = t.g; f.e.addPity = t.pity;
  f.e.add = rollLines(r, EQUIP_BY_ID[f.e.baseId].slot, tier, t.g, OPTION_SLOTS, true);
  return { ok: true, msg: t.up ? `✨ 에디셔널 등급 상승! ${POT_NAME[t.g]}` : `에디셔널 재설정! 고대 룬석 -${cost.runes}` };
}

/** 탐험 보험료: 시작 층에 비례 */
export const insuranceCost = (floor: number) => 60 + 60 * floor;

// ───────── 일괄 판매·분해 (가방 장비만, 장착 중 제외) ─────────
export interface BulkFilter { rarities: Rarity[]; keepEnhanced: boolean }
export const bulkTargets = (s: GameState, f: BulkFilter) =>
  s.inventory.filter((e) => f.rarities.includes(e.rarity) && !(f.keepEnhanced && e.enhance > 0));

export function bulkSell(s: GameState, f: BulkFilter): Result {
  const list = bulkTargets(s, f);
  if (!list.length) return fail('조건에 맞는 장비가 없습니다');
  const gold = list.reduce((sum, e) => sum + sellPrice(e), 0);
  const ids = new Set(list.map((e) => e.uid));
  s.inventory = s.inventory.filter((e) => !ids.has(e.uid));
  s.gold += gold;
  return { ok: true, msg: `${list.length}개 판매 · +${gold.toLocaleString('ko-KR')}G` };
}

/** 새로 얻은 장비에 자동 처리 적용 → 남길 장비만 반환 */
export function applyAutoLoot(s: GameState, equips: Equip[]): { kept: Equip[]; line?: string } {
  const a = s.autoLoot;
  if (!a?.on || !a.rarities.length) return { kept: equips };
  const set = new Set(a.rarities);
  const gone = equips.filter((e) => set.has(e.rarity) && !e.enhance && !EQUIP_BY_ID[e.baseId].set);
  if (!gone.length) return { kept: equips };
  const kept = equips.filter((e) => !gone.includes(e));
  if (a.mode === 'sell') { const g = gone.reduce((x, e) => x + sellPrice(e), 0); s.gold += g; return { kept, line: `자동 판매 ${gone.length}개 → +${g.toLocaleString('ko-KR')}G` }; }
  const st = gone.reduce((x, e) => x + dismantleValue(e), 0); s.stones += st;
  return { kept, line: `자동 분해 ${gone.length}개 → 강화석 +${st}` };
}
export function setAutoLoot(s: GameState, patch: Partial<NonNullable<GameState['autoLoot']>>) {
  s.autoLoot = { on: false, rarities: [1, 2], mode: 'dismantle', ...s.autoLoot, ...patch };
}
/** 결과 화면: 이번에 얻은 장비 중 지정 uid만 판매/분해 (가방에 남아있는 것만) */
export function processUids(s: GameState, uids: string[], mode: 'sell' | 'dismantle'): Result {
  const ids = new Set(uids);
  const list = s.inventory.filter((e) => ids.has(e.uid));
  if (!list.length) return fail('이미 정리했어요');
  s.inventory = s.inventory.filter((e) => !ids.has(e.uid));
  if (mode === 'sell') { const g = list.reduce((x, e) => x + sellPrice(e), 0); s.gold += g; return { ok: true, msg: `${list.length}개 판매 · +${g.toLocaleString('ko-KR')}G` }; }
  const st = list.reduce((x, e) => x + dismantleValue(e), 0); s.stones += st;
  return { ok: true, msg: `${list.length}개 분해 · 강화석 +${st}` };
}

export function bulkDismantle(s: GameState, f: BulkFilter): Result {
  const list = bulkTargets(s, f);
  if (!list.length) return fail('조건에 맞는 장비가 없습니다');
  const stones = list.reduce((sum, e) => sum + dismantleValue(e), 0);
  const ids = new Set(list.map((e) => e.uid));
  s.inventory = s.inventory.filter((e) => !ids.has(e.uid));
  s.stones += stones;
  return { ok: true, msg: `${list.length}개 분해 · 강화석 +${stones}` };
}

export const potionsAvailable = (s: GameState) => POTIONS.filter((p) => s.maxFloor >= p.unlockFloor);
export function buyPotion(s: GameState, id: string, n = 1): Result {
  const p = POTIONS.find((x) => x.id === id)!;
  n = Math.max(1, Math.floor(n));
  if (s.gold < p.price * n) return fail('골드가 부족합니다');
  s.gold -= p.price * n;
  s.potions[id] = (s.potions[id] ?? 0) + n;
  bump(s, 'potionBuy', n);
  bump(s, 'buy');
  return { ok: true, msg: `${p.name} ${n}개 구매` };
}
export const blessingPrice = 1200;
export function buyBlessing(s: GameState, n = 1): Result {
  n = Math.max(1, Math.floor(n));
  if (s.gold < blessingPrice * n) return fail('골드가 부족합니다');
  s.gold -= blessingPrice * n;
  s.blessings += n;
  return { ok: true, msg: `축복 주문서 ${n}장 구매` };
}

// ───────── 던전 ─────────
export function canDepart(s: GameState): Result {
  const p = partyChars(s);
  if (!p.length) return fail('파티가 비었습니다');
  return { ok: true };
}

/** 오늘 이미 핵을 받은 보스 */
export const coreBossToday = (s: GameState) => (s.coreBoss?.date === kstDate() ? s.coreBoss.ids : []);
export function startExpedition(s: GameState, settings: ExpeditionSettings): Expedition | string {
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  const region = regionOf(settings.startFloor);
  if (settings.mode === 'repeat' && !region.repeat && !settings.hunt) return `${region.name}에서는 한 층 반복을 할 수 없어요`;
  const regionEnd = region.floors?.[1] ?? MAX_FLOOR;
  settings = { ...settings, targetFloor: Math.min(settings.targetFloor, regionEnd) };
  if (settings.insured && !settings.hunt) {
    const cost = insuranceCost(settings.startFloor);
    if (s.gold < cost) return '보험료가 부족합니다';
    s.gold -= cost;
  }
  const potions = settings.potions.filter((id) => (s.potions[id] ?? 0) > 0).slice(0, MAX_POTIONS);
  for (const id of potions) s.potions[id]--;
  s.settings = { ...settings, potions: [] };
  const cap = settings.tier ? huntNext(s) : maxStartFloor(s);
  if (settings.startFloor > cap) settings.startFloor = cap;
  // 낮은 층 보상 감소는 같은 지역 기록 기준 (악몽·종말은 감소 없음)
  return new Expedition(withGuest(s), { ...settings, potions, bestFloor: settings.tier ? 0 : Math.min(s.maxFloor, regionEnd), petMods: petPartyMods(s), pet: petStrike(s), coreBossDone: coreBossToday(s) }, rngOf(s));
}

export interface ExpeditionSummary {
  reason: string;
  floor: number;
  repeat: boolean;
  runs: number;
  insured: boolean;
  gold: number; exp: number; stones: number; blessings: number; refineStones: number; shards: number; cores: number; runes?: number; ess?: number; cardPacks?: number; goblins?: number;
  autoLine?: string;
  report?: Report;
  towerLines?: string[];
  diag?: string[];
  lost?: boolean;
  daily?: string;
  dailyRef?: { id: string; stage: number; won: boolean };
  raidLines?: string[];
  equips: Equip[];
  levelUps: { name: string; to: number }[];
  bosses: string[];
  newMaxFloor: boolean;
  /** 시즌 2 스킬 책 (보스 처치마다 1권) */
  books?: number;
  coffins?: number;
  relics?: number;
  /** 시즌 2: 이번에 처음 깬 층들의 돌파 보상 합계 */
  floorReward?: QuestSupplies;
}

const REASON: Record<string, string> = {
  wipe: '파티 전멸… 간신히 마을로 돌아왔다', timeout: '60라운드가 지나도 끝나지 않아 후퇴했다', lowHp: 'HP가 낮아 귀환했다', down: '쓰러진 동료가 있어 귀환했다',
  target: '목표 층에 도달해 귀환했다', bossAhead: '보스 앞에서 귀환했다', cleared: '던전 최하층을 정복했다!', regionEnd: '이 지역의 끝까지 정복했다!', manual: '귀환했다',
};

// ───────── 시즌 2 자동 사냥 ─────────
/** 시즌 2 층 첫 돌파 보상 (보석과 별도): 매 층 석관, 5층(지역 보스)마다 스킬·펫 소환권, 10층마다 다이아·석관 더.
 *  보상은 고정값이다. 골드(배율)는 넣지 않는다 (AGENTS.md 보상 규칙). */
export function floorClearReward(f: number): QuestSupplies {
  const r: QuestSupplies = { coffins: 2 };
  if (f % 5 === 0) { r.skillBooks = 5; r.petTickets = 1; }
  if (f % 10 === 0) { r.gems = 100; r.coffins! += 8; r.petTickets = 2; }
  return r;
}
/** 악몽·종말 n층 첫 클리어: 지옥 보상 × 단계 배율 (고정값, 골드 없음) */
export function tierFloorReward(t: number, n: number, _s?: GameState): QuestSupplies {
  const r = floorClearReward(n), k = TIER_REWARD[t] ?? 1;
  const out: QuestSupplies = {};
  for (const key of Object.keys(r) as (keyof QuestSupplies)[]) out[key] = (r[key] ?? 0) * k;
  return out;
}
/** 지금 단계 바꾸기 (열린 단계만) */
export function setTier(s: GameState, t: number): Result {
  if (!tierOk(t) || !tierOpen(s, t)) return { ok: false, msg: `${TIERS[t - 1]?.name ?? '앞 단계'} ${TIER_UNLOCK}층을 깨면 열려요` };
  s.tier = t;
  const h = huntState(s); h.drop = 0;
  return { ok: true };
}
export function huntState(s: GameState) {
  const h = (s.hunt ??= { on: true, autoBoss: true, farmLeft: 0 });
  // 예전 형식(farm) → 보스 자동 도전 체크로
  if (!h.ab2) { h.autoBoss = !h.farm; delete h.farm; h.ab2 = true; }
  return h;
}
/** 자동 도전을 끄고 사냥할 때는 패배로 내려간 층에서 재개한다. */
export function huntStartFloor(s: GameState) {
  const next = huntNext(s);
  const h = huntState(s);
  return h.autoBoss ? next : Math.max(1, next - (h.drop ?? 0));
}

/** 다음 사냥: 「보스 자동 도전」이 켜져 있으면 아직 못 깬 층부터 전진(층마다 몹 3웨이브 → 층 보스).
 *  꺼져 있으면 그 층에서 몹만 계속 잡는다. 보스에게 지면 체크가 저절로 풀려 그 층 사냥으로 바뀐다. */
export function startHunt(s: GameState, bossNow = false): Expedition | string {
  const h = huntState(s);
  if (bossNow) { h.autoBoss = true; h.drop = 0; }
  const base: ExpeditionSettings = { ...DEFAULT_SETTINGS, potions: [], auto: true, retreatHpPct: 0, retreatOnDown: false, insured: true, hunt: true, stopBeforeBoss: false };
  const tier = curTier(s);
  const floor = huntStartFloor(s);
  if (!h.autoBoss) {
    return startExpedition(s, { ...base, tier, mode: 'repeat', huntFarm: true, startFloor: floor, targetFloor: floor, repeatCount: MAX_REPEAT });
  }
  return startExpedition(s, { ...base, tier, mode: 'advance', startFloor: floor, targetFloor: tier ? tierFloors(tier) : MAX_FLOOR });
}
/** 사냥 한 판이 끝난 뒤: 전진하다 지면 자동 도전 해제, 사냥터에서도 몹에게 지면 한 층씩 내려감 */
export function afterHunt(s: GameState, stop: string | null, wasFarm: boolean, runs: number) {
  const h = huntState(s);
  const lost = stop === 'wipe' || stop === 'timeout';
  if (wasFarm) {
    if (lost && runs === 0) h.drop = Math.min(Math.max(0, huntNext(s) - 1), (h.drop ?? 0) + 1);
    return;
  }
  if (lost) { h.autoBoss = false; h.drop = 0; }
}

export function finishExpedition(s: GameState, ex: Expedition): ExpeditionSummary {
  if (!ex.finished) ex.finish('manual');
  const before = Object.fromEntries(ex.chars.map((c) => [c.uid, c.level]));
  ex.applyExp();
  const levelUps = ex.chars.filter((c) => !c.uid.startsWith('guest_') && c.level > before[c.uid]).map((c) => ({ name: c.name, to: c.level }));
  for (const c of ex.chars) syncSkillSlots(c);
  s.gold += ex.loot.gold;
  s.stones += ex.loot.stones;
  s.blessings += ex.loot.blessings;
  s.refineStones += ex.loot.refineStones;
  s.runes = (s.runes ?? 0) + (ex.loot.runes ?? 0);
  s.mythEss = (s.mythEss ?? 0) + (ex.loot.ess ?? 0);
  if (!ex.settings.multi) s.cardPacks = (s.cardPacks ?? 0) + (ex.loot.cardPacks ?? 0);
  if (ex.goblins) bump(s, 'goblin', ex.goblins);
  if (ex.kills) {
    bump(s, 'kill', ex.kills);
    if (ex.settings.hunt) bump(s, 'huntKill', ex.kills);
  }
  if (ex.bossesKilled.length) bump(s, 'boss', ex.bossesKilled.length);
  if (ex.loot.gold > 0) bump(s, 'goldEarn', ex.loot.gold);
  s.shards += ex.loot.shards;
  s.cores += ex.loot.cores;
  if (ex.coreBosses.length) s.coreBoss = { date: kstDate(), ids: [...coreBossToday(s), ...ex.coreBosses] };
  if (!ex.settings.daily && !ex.settings.raid && !ex.settings.tower && !ex.settings.duel && !ex.settings.rift) bump(s, 'run');
  const auto = applyAutoLoot(s, ex.loot.equips);
  ex.loot.equips = auto.kept;
  s.inventory.push(...ex.loot.equips);
  const raidLines = ex.settings.raid ? applyRaid(s, ex) : undefined;
  const dly = ex.settings.daily;
  const failed = ex.stopReason === 'wipe' || ex.stopReason === 'timeout';
  const won = !failed && (!dly || ex.floorsCleared > 0);
  const rewardDef = dly ? DAILY_BY_ID[dly.id] : undefined;
  const dailyBonus = dly && rewardDef && won ? dailyReward(rewardDef, dly.stage, 0) : undefined;
  const coffins = dailyBonus?.coffins ?? 0;
  if (coffins) s.lamp = (s.lamp ?? 0) + coffins;
  if (dailyBonus?.relics) s.relicTickets = (s.relicTickets ?? 0) + dailyBonus.relics;
  if (dly && won) {
    bump(s, 'dailyClear');
    const st = dailyState(s);
    st.used[dly.id] = (st.used[dly.id] ?? 0) + 1;
    st.cleared[dly.id] = Math.max(st.cleared[dly.id] ?? 0, dly.stage);
  }
  const towerLines = ex.settings.tower ? applyTower(s, ex) : undefined;
  const reached = dly || ex.settings.raid || ex.settings.tower || ex.settings.rift ? 0 : ex.reachedFloor();
  // 악몽·종말은 단계 기록을, 지옥은 maxFloor를 올린다
  const tier = ex.settings.hunt && tierOk(ex.settings.tier ?? 0) ? (ex.settings.tier ?? 0) : 0;
  const prevBest = tier ? tierBest(s, tier) : s.maxFloor;
  const newMax = reached > prevBest;
  const rm = TIER_REWARD[tier] ?? 1;
  // 시즌 2: 처음 깬 층마다 보석 (5층마다 지역 보스는 더 많이)
  if (ex.settings.hunt) for (let f = prevBest + 1; f <= reached; f++) s.gems = (s.gems ?? 0) + (zoneOf(f).boss.floor === f ? GEM_GAIN.zoneBoss : GEM_GAIN.floorBoss) * rm;
  let floorReward: QuestSupplies | undefined;
  if (ex.settings.hunt && reached > prevBest) {
    floorReward = {};
    for (let f = prevBest + 1; f <= reached; f++) {
      const r = tier ? tierFloorReward(tier, f, s) : floorClearReward(f);
      for (const k of Object.keys(r) as (keyof QuestSupplies)[]) floorReward[k] = (floorReward[k] ?? 0) + (r[k] ?? 0);
    }
    grantSupplies(s, floorReward);
  }
  if (dly && ex.floorsCleared > 0) s.gems = (s.gems ?? 0) + GEM_GAIN.daily;
  if (tier) (s.tierBest ??= [0, 0, 0])[tier] = Math.max(tierBest(s, tier), reached);
  else s.maxFloor = Math.max(s.maxFloor, reached);
  syncInf(s);
  const bosses = ex.bossesKilled.filter((b) => !s.bossesKilled.includes(b));
  for (const b of bosses) {
    s.bossesKilled.push(b);
    // 보스 첫 처치 보상
    const bonus = rollEquip(rngOf(s), ex.floor, 3);
    s.inventory.push(bonus);
    ex.loot.equips.push(bonus);
    s.gold += 1000 * (b === 'velas' ? 5 : 1);
    const egg = addPet(s, hatch(rngOf(s), ex.floor > 50 ? 3 : 1));
    news(s, `${MONSTERS[b].name} 첫 처치! 보너스 장비와 펫 알을 받았다. (${PET_GRADE_NAME[egg.grade]} ${PET_BY_ID[egg.kind].name})`);
  }
  if (!ex.settings.hunt) s.day++; // 시즌 2: 자동 사냥 한 판은 날짜를 넘기지 않음
  refreshDaily(s);
  if (ex.settings.raid || ex.settings.tower) { /* applyRaid·applyTower에서 소식 기록 */ }
  else if (dly) news(s, `${s.day - 1}일차: ${DAILY_BY_ID[dly.id].name} ${dly.stage}단계 ${won ? '클리어' : '실패 (입장 횟수는 그대로)'}.`);
  else news(s, ex.repeating
    ? `${s.day - 1}일차 탐험: ${floorName(ex.floor)} ${ex.floorsCleared}회 반복, 골드 ${ex.loot.gold} 획득.`
    : `${s.day - 1}일차 탐험: ${floorName(ex.floor)}까지, 골드 ${ex.loot.gold} 획득.`);
  for (const l of levelUps) news(s, `${l.name} Lv.${l.to} 달성!`);
  return {
    reason: ex.settings.rift ? (failed ? `카드 던전 ${ex.floor}층에서 ${ex.stopReason === 'timeout' ? '시간 초과로 후퇴' : '전멸'}` : `카드 던전 ${ex.floorsCleared}층 완주!`) : ex.settings.tower ? (failed ? `무한 탑 ${ex.floor}층에서 막혔다${ex.towerCleared ? ` (${ex.towerCleared}층까지 돌파)` : ''}` : `무한 탑 ${ex.towerCleared}층까지 돌파하고 귀환`) : ex.settings.raid ? (ex.raidKilled ? '군단장 벨리알 처치!' : `벨리알에게 ${ex.raidDealt.toLocaleString('ko-KR')} 피해 (${((ex.raidDealt / ex.settings.raid.maxHp) * 100).toFixed(1)}%)`) : dly ? (won ? `${DAILY_BY_ID[dly.id].name} ${dly.stage}단계 클리어!` : ex.stopReason === 'timeout' ? '시간 초과… 입장 횟수는 차감되지 않았다' : '던전 미완료 · 입장 횟수는 그대로예요') : ex.repeating && ex.stopReason === 'target' ? '반복 파밍을 마치고 귀환했다' : REASON[ex.stopReason ?? 'manual'],
    towerLines,
    autoLine: auto.line,
    daily: ex.settings.rift ? `카드 던전 · 오늘 남은 횟수 ${cardDunLeft(s)}회` : ex.settings.tower ? `무한 탑 · 최고 기록 ${s.tower?.best ?? 0}층` : ex.settings.raid ? `레이드 · ${RAID_DIFF_NAME[ex.settings.raid.diff]}` : dly ? `${DAILY_BY_ID[dly.id].name} ${dly.stage}단계` : undefined,
    report: ex.report,
    lost: ex.settings.raid ? !ex.raidKilled && ex.stopReason === 'wipe' : !won,
    diag: diagnose(ex.report, ex.settings.raid ? ex.raidKilled : won, {
      hasHealer: ex.chars.some((c) => JOBS[c.jobId].base === 'priest'), healerName: ex.chars.find((c) => JOBS[c.jobId].base === 'priest')?.name,
      rows: Object.fromEntries(ex.chars.map((c) => [c.uid, rowOf(c)])), prefs: Object.fromEntries(ex.chars.map((c) => [c.uid, c.target ?? 'auto'])),
      tankIds: ex.chars.filter((c) => JOBS[c.jobId].base === 'warrior').map((c) => c.uid) }),
    dailyRef: dly && !ex.settings.raid ? { id: dly.id, stage: dly.stage, won: !!won } : undefined,
    raidLines,
    insured: !!ex.settings.insured,
    floor: ex.floor, repeat: ex.repeating, runs: ex.floorsCleared, gold: ex.loot.gold, exp: ex.loot.exp,
    stones: ex.loot.stones, blessings: ex.loot.blessings, refineStones: ex.loot.refineStones, runes: ex.loot.runes ?? 0, ess: ex.loot.ess ?? 0, cardPacks: ex.settings.multi ? 0 : ex.loot.cardPacks ?? 0, goblins: ex.goblins, shards: ex.loot.shards, cores: ex.loot.cores, equips: ex.loot.equips, levelUps,
    bosses: ex.bossesKilled, newMaxFloor: newMax, floorReward, books: grantBooks(s, ex.bossesKilled.length + (dailyBonus?.books ?? 0)), coffins, relics: dailyBonus?.relics || undefined,
  };
}

/** 오래된 세이브 보정 */
export function migrate(raw: any, skillDraw = false): GameState | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.roster)) return null;
  const s = raw as GameState;
  s.settings = { ...DEFAULT_SETTINGS, ...(s.settings ?? {}) };
  if (s.settings.startFloor > Math.min(MAX_FLOOR, s.maxFloor + 1)) s.settings.startFloor = 1;
  s.potions ??= {}; delete (s as any).hp;
  s.stoneStock ??= STONE_STOCK;
  s.refineStones ??= 0;
  s.idleAt ??= Date.now();
  s.pets ??= []; s.activePet ??= null; s.shards ??= 0; s.cores ??= 0; autoMergePets(s);
  s.codex ??= []; for (const c of s.roster) if (c.mercId && !s.codex.includes(c.mercId)) s.codex.push(c.mercId);
  // 재화 통합: 어둠의 파편 → 군단장의 핵 (옛 핵 1개 = 새 핵 10개, 파편 1개 = 핵 1개)
  if (!s.coreMerged) { s.cores = s.cores * 10 + s.shards; s.shards = 0; s.coreMerged = true; } s.scales ??= 0; s.daily ??= { date: '', used: {}, cleared: {} }; s.raid ??= { week: 0, date: '', used: 0, dmg: {}, claimed: {}, everKilled: {}, best: 0 };
  if (!s.deals) s.deals = []; ensureShopDay(s); s.news ??= []; s.bossesKilled ??= [];
  // 시즌 2: 캐릭터 1명. 다른 단원의 장비는 창고로 옮기고 단원은 정리한다
  const me = s.roster.find((c) => c.isHero) ?? s.roster[0];
  if (me && s.roster.length > 1) {
    for (const c of s.roster) if (c !== me) for (const e of Object.values(c.equipment)) if (e) s.inventory.push(e);
    s.roster = [me];
  }
  if (me) s.party = [me.uid];
  s.board = []; s.boardLocks = []; delete s.guest; delete s.fish; delete s.mastery; delete (s as any).presets; delete (s as any).presetActive;
  // 시즌 2: 옛 갈래 직업은 같은 차수의 새 직업으로, 스킬은 새 4칸 기본값으로
  for (const c of s.roster) { const nj = s2JobOf(c.jobId); if (nj !== c.jobId || c.skillSlots.some((x) => !S2_SKILLS[x.skillId])) { c.jobId = nj; c.skillSlots = []; } }
  for (const c of s.roster) {
    if (skillDraw && !c.skillCopies) {
      const learned = new Set([
        ...eligibleSkills(c), ...Object.keys(c.skillLv ?? {}),
        ...c.skillSlots.map(({ skillId }) => skillId), ...(c.skillPresets ?? []).flat(),
      ]);
      c.skillCopies = Object.fromEntries([...learned].filter((id) => S2_SKILLS[id]).map((id) => [id, 0]));
    }
    syncSkillSlots(c);
  }
  // 시즌 2 칸 강화: 끼고 있는 장비의 강화를 칸으로
  for (const c of s.roster) if (!c.slotEnh) { c.slotEnh = {}; for (const sl of EQUIP_SLOTS) { const e = c.equipment[sl]; if (e) c.slotEnh[sl] = { lv: e.enhance, fail: e.failStack }; } }
  s.gems ??= GEM_START;
  s.lamp ??= 30;
  if (s.title && !TITLE_BY_ID[s.title]) delete s.title;
  // 잠재 「치명타 확률」 줄 → 치명타 피해 (11/25)
  for (const e of [...s.inventory, ...s.roster.flatMap((c) => Object.values(c.equipment)), ...(s.deals ?? []).map((d) => d.equip)]) {
    const b = e && EQUIP_BY_ID[e.baseId];
    if (!e || !b) continue;
    convertCritLines(e.options, b.slot, b.tier, e.pot ?? 1, false);
    convertCritLines(e.add, b.slot, b.tier, e.addG ?? 1, true);
  }
  // 골드 성장 2차: 예전 레벨 ×5 (같은 세기)
  if (!s.growthV2) {
    if (s.growth) for (const k of Object.keys(s.growth) as GrowthKey[]) { const g = GROWTH_BY_KEY[k]; s.growth[k] = Math.min(g?.max ?? Infinity, (s.growth[k] ?? 0) * GROWTH_SCALE); }
    s.growthV2 = true;
  }
  // 성장 3차: 최대 Lv.600 (넘는 값은 600으로)
  if (s.growth) for (const k of Object.keys(s.growth) as GrowthKey[]) { const g = GROWTH_BY_KEY[k]; if (g?.max !== undefined && (s.growth[k] ?? 0) > g.max) s.growth[k] = g.max; }
  syncInf(s);
  for (const c of s.roster) syncSkillSlots(c); // 시즌 2: 스킬 칸 4 → 6
  ensureRelicGift(s); // 이미 유물이 열린 세이브도 뽑기권 10장
  return s;
}

// ───────── 무한 탑 ─────────
export const towerState = (s: GameState) => (s.tower ??= { best: 0, claimed: 0 });
export const towerOpen = (s: GameState) => s.maxFloor >= TOWER_UNLOCK;
// ───────── 카드 던전 (구 균열, 혼자 · 하루 3회) ─────────
export const cardDunUsed = (s: GameState) => (s.cardDun?.date === kstDate() ? s.cardDun.used : 0);
export const cardDunLeft = (s: GameState) => Math.max(0, CARD_DUN_LIMIT - cardDunUsed(s));
/** 난이도별 기준 층은 내 최고 층에 맞춰 자동. 입장할 때 횟수 차감 */
export function startCardDun(s: GameState, diff: CardDunDiff): Expedition | string {
  if (cardDunLeft(s) <= 0) return `오늘 카드 던전 ${CARD_DUN_LIMIT}회를 다 돌았어요 (오전 4시 초기화)`;
  if (!CARD_DUN_DIFF[diff]) return '난이도를 골라주세요';
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  s.cardDun = { date: kstDate(), used: cardDunUsed(s) + 1 };
  bump(s, 'cardDun');
  const level = cardDunLevel(diff, s.maxFloor || 0);
  return new Expedition(partyChars(s), { ...DEFAULT_SETTINGS, startFloor: 1, targetFloor: RIFT_FLOORS, mode: 'advance', auto: true, retreatHpPct: 0, retreatOnDown: false, stopBeforeBoss: false, insured: true, potions: [], petMods: petPartyMods(s), pet: petStrike(s), rift: { level, packs: CARD_DUN_DIFF[diff].packs } }, rngOf(s));
}

export function startTower(s: GameState): Expedition | string {
  if (!towerOpen(s)) return `마왕숲 ${TOWER_UNLOCK}층을 클리어하면 열려요`;
  const ok = canDepart(s);
  if (!ok.ok) return ok.msg;
  const t = towerState(s).best + 1;
  bump(s, 'tower');
  return new Expedition(partyChars(s), { ...DEFAULT_SETTINGS, startFloor: t, targetFloor: 1e9, mode: 'advance', auto: true, retreatHpPct: 0, retreatOnDown: false, stopBeforeBoss: false, insured: true, potions: [], petMods: petPartyMods(s), pet: petStrike(s), tower: true }, rngOf(s));
}
function applyTower(s: GameState, ex: Expedition): string[] {
  const st = towerState(s), lines: string[] = [];
  const from = st.best + 1, to = ex.towerCleared;
  let gold = 0, cores = 0, refine = 0, runes = 0;
  for (let t = from; t <= to; t++) {
    const r = towerReward(t);
    gold += r.gold; cores += r.cores; refine += r.refineStones; runes += r.runes;
    if (r.egg) { const p = addPet(s, hatch(rngOf(s), r.egg)); lines.push(`${t}층 돌파 보상: ${PET_GRADE_NAME[p.grade]} ${PET_BY_ID[p.kind].name} 부화!`); }
  }
  if (to >= from) {
    s.gold += gold; s.cores += cores; s.refineStones += refine; s.runes = (s.runes ?? 0) + runes;
    lines.unshift(`처음 돌파한 층 ${to - from + 1}개 보상: 골드 ${gold.toLocaleString('ko-KR')} · 군단장의 핵 ${cores}${refine ? ` · 제련석 ${refine}` : ''}${runes ? ` · 고대 룬석 ${runes}` : ''}`);
    st.best = to;
    news(s, `무한 탑 ${to}층 돌파! (최고 기록)`);
  } else {
    lines.push(`최고 기록 ${st.best}층을 넘지 못했어요. ${ex.floor}층 ${towerGimmick(ex.floor).name} 기믹을 확인하고 세팅을 바꿔보세요.`);
    news(s, `무한 탑 ${ex.floor}층 도전 실패.`);
  }
  return lines;
}

/** 멀티 던전 보상: 재화·장비는 전원 동일, 경험치는 내가 데려간 단원 비율만큼 내 단원에게 */
export function applyMultiReward(s: GameState, r: { gold: number; exp: number; stones: number; blessings: number; refineStones: number; cores: number; cardPacks?: number; equips: Equip[] }, myUids: string[], totalChars: number) {
  bump(s, 'multi');
  s.gold += r.gold; s.stones += r.stones; s.blessings += r.blessings; s.refineStones += r.refineStones; s.cores += r.cores;
  s.cardPacks = (s.cardPacks ?? 0) + (r.cardPacks ?? 0);
  const auto = applyAutoLoot(s, r.equips.map((e) => ({ ...e, uid: newUid('e') })));
  const equips = auto.kept;
  s.inventory.push(...equips);
  const mine = myUids.map((u) => byUid(s, u)).filter(Boolean) as Character[];
  const ups: { name: string; to: number }[] = [];
  if (mine.length && totalChars) {
    const each = (r.exp * (mine.length / totalChars)) / mine.length;
    for (const c of mine) { const lv = c.level; gainExp(c, each); syncSkillSlots(c); if (c.level > lv) ups.push({ name: c.name, to: c.level }); }
  }
  s.day++;
  news(s, `멀티 던전 보상: 골드 ${r.gold.toLocaleString('ko-KR')}${equips.length ? ` · 장비 ${equips.length}개` : ''}`);
  return { equips, ups, autoLine: auto.line };
}

/** 서버 보상 지급 (월드보스 등) */
export function grantReward(s: GameState, r: { gold?: number; cores?: number; mythEss?: number; refineStones?: number; runes?: number; egg?: number }): string {
  s.gold += r.gold ?? 0; s.cores += r.cores ?? 0; s.mythEss = (s.mythEss ?? 0) + (r.mythEss ?? 0); s.refineStones += r.refineStones ?? 0; s.runes = (s.runes ?? 0) + (r.runes ?? 0);
  let extra = '';
  if (r.egg) { const p = addPet(s, hatch(rngOf(s), r.egg as Grade)); extra = ` · ${PET_GRADE_NAME[p.grade]} ${PET_BY_ID[p.kind].name} 부화!`; }
  return extra;
}

// ───────── 가이드 퀘스트 ─────────
export function questView(s: GameState): QuestView {
  const eq = allEquipsOf(s);
  return {
    maxFloor: s.maxFloor, partySize: s.party.length, maxEnh: eq.reduce((a, e) => Math.max(a, e.enhance), 0),
    maxTier: s.roster.reduce((a, c) => Math.max(a, JOBS[c.jobId].tier), 1), potions: Object.values(s.potions).reduce((a, b) => a + b, 0) + (s.cnt?.potionBuy ?? 0),
    pets: s.pets.length, cnt: s.cnt ?? {}, towerBest: s.tower?.best ?? 0,
    growthLevels: Object.values(s.growth ?? {}).reduce((sum, level) => sum + level, 0),
    archiveCleared: (s.daily?.cleared.archive ?? 0) > 0,
    cryptCleared: (s.daily?.cleared.crypt ?? 0) > 0,
    skillRaised: s.roster.some((c) => Object.values(c.skillLv ?? {}).some((level) => level > 1)),
    skillSummoned: (s.cnt?.skillDraw ?? 0) > 0,
    coffinsOpened: s.gacha?.total ?? 0,
  };
}
const allEquipsOf = (s: GameState) => [...s.inventory, ...s.roster.flatMap((c) => Object.values(c.equipment).filter(Boolean) as Equip[])];
export const currentQuest = (s: GameState, season2 = false) => {
  if (season2) return S2_GUIDE[s.s2GuideIdx ?? 0];
  // 시즌 2: 아직 닫힌 콘텐츠가 필요한 목표는 건너뜀
  let i = s.questIdx ?? 0;
  while (QUESTS[i] && !questOpen(QUESTS[i].id)) i++;
  if (i !== (s.questIdx ?? 0)) s.questIdx = i;
  return QUESTS[i];
};
/** 지금 목표 순번 / 열린 목표 수 */
export const questProgress = (s: GameState, season2 = false) => {
  if (season2) return { n: Math.min((s.s2GuideIdx ?? 0) + 1, S2_GUIDE.length), total: S2_GUIDE.length };
  const open = QUESTS.filter((q) => questOpen(q.id));
  const q = currentQuest(s);
  return { n: q ? open.indexOf(q) + 1 : open.length, total: open.length };
};
/** 목표 골드 보상: 시즌 1은 숫자 배율만큼, 시즌 2 가이드는 고정값 (모두 같은 보상) */
export const questReward = (s: GameState, r: QuestReward, season2 = false): QuestReward => (r.gold && !season2 ? { ...r, gold: Math.round(r.gold * priceMult(s)) } : r);
export function claimQuest(s: GameState, season2 = false): Result {
  const q = currentQuest(s, season2);
  if (!q) return fail('모든 목표를 달성했어요');
  if (!q.done(questView(s))) return fail('아직 달성하지 않았어요');
  const r = questReward(s, q.reward, season2);
  s.gold += r.gold ?? 0; s.stones += r.stones ?? 0; s.blessings += r.blessings ?? 0; s.refineStones += r.refineStones ?? 0; s.cores += r.cores ?? 0;
  let extra = '';
  if (r.egg) { const p = addPet(s, hatch(rngOf(s), r.egg as Grade)); extra = ` · ${PET_GRADE_NAME[p.grade]} ${PET_BY_ID[p.kind].name} 부화!`; }
  if (season2) {
    s.s2GuideIdx = (s.s2GuideIdx ?? 0) + 1;
    if (supplyQuestsUnlocked(s)) syncSupplyProgress(s);
  } else s.questIdx = (s.questIdx ?? 0) + 1;
  s.gems = (s.gems ?? 0) + GEM_GAIN.quest;
  return { ok: true, msg: `목표 달성 보상: ${rewardText(r)} · 보석 ${GEM_GAIN.quest}${extra}` };
}

export const supplyQuestsUnlocked = (s: GameState) => (s.s2GuideIdx ?? 0) >= S2_GUIDE.length;

function syncSupplyProgress(s: GameState, now = Date.now()) {
  const day = kstDate(now), week = String(raidWeek(now));
  const period = (key: string): SupplyQuestPeriod => ({ key, baseline: { ...s.cnt }, claimed: [] });
  const progress = s.supplyProgress ??= {
    repeat: {
      index: 0,
      used: Object.fromEntries(REPEAT_QUESTS.map(({ key }) => [key, s.cnt?.[key] ?? 0])),
    },
    daily: period(day), weekly: period(week),
  };
  if (progress.daily.key !== day) progress.daily = period(day);
  if (progress.weekly.key !== week) progress.weekly = period(week);
  return progress;
}

export function supplyQuestList(s: GameState, kind: SupplyQuestKind, now = Date.now()) {
  if (!supplyQuestsUnlocked(s)) return [];
  const state = syncSupplyProgress(s, now);
  const repeat = kind === 'repeat';
  const quests = repeat ? [REPEAT_QUESTS[state.repeat.index % REPEAT_QUESTS.length]] : SUPPLY_QUEST_GROUPS[kind];
  return quests.map((quest) => {
    const baseline = (repeat ? state.repeat.used[quest.key] : state[kind].baseline[quest.key]) ?? 0;
    const done = Math.min(quest.need, Math.max(0, (s.cnt?.[quest.key] ?? 0) - baseline));
    const claimed = !repeat && state[kind].claimed.includes(quest.id);
    const reward = { ...quest.reward }; // 고정 보상 (배율 없음)
    return { ...quest, reward, done, claimed, ready: done >= quest.need && !claimed };
  });
}

function grantSupplies(s: GameState, r: QuestSupplies) {
  s.gold += r.gold ?? 0;
  s.gems = (s.gems ?? 0) + (r.gems ?? 0);
  s.lamp = (s.lamp ?? 0) + (r.coffins ?? 0);
  s.stones += r.stones ?? 0;
  s.blessings += r.blessings ?? 0;
  s.petTickets = (s.petTickets ?? 0) + (r.petTickets ?? 0);
  grantBooks(s, r.skillBooks ?? 0);
}

export function claimSupplyQuest(s: GameState, kind: SupplyQuestKind, id: string, now = Date.now()): Result {
  if (!supplyQuestsUnlocked(s)) return fail('초반 가이드를 먼저 완료해 주세요');
  const quest = supplyQuestList(s, kind, now).find((entry) => entry.id === id);
  if (!quest?.ready) return fail(quest?.claimed ? '이미 받은 보상이에요' : '퀘스트를 완료한 뒤 받아 주세요');
  const state = syncSupplyProgress(s, now);
  if (kind === 'repeat') {
    state.repeat.index++;
    state.repeat.used[quest.key] = (state.repeat.used[quest.key] ?? 0) + quest.need;
  } else state[kind].claimed.push(id);
  grantSupplies(s, quest.reward);
  return { ok: true, msg: `퀘스트 보상 · ${supplyRewardText(quest.reward)}` };
}

/** 전직할 수 있는 단원 */
export const advanceable = (s: GameState) => s.roster.filter((c) => canAdvance(c));

// ───────── 신비 카드 ─────────
export function openCardPacks(s: GameState, n: number): Result & { got?: { id: string; isNew: boolean }[] } {
  const have = s.cardPacks ?? 0;
  n = Math.min(n, have);
  if (n <= 0) return fail('카드 팩이 없어요. 카드 던전이나 잡화점에서 얻을 수 있어요');
  s.cards ??= {};
  const r = rngOf(s);
  const got: { id: string; isNew: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const c = openPack(r);
    const isNew = !s.cards[c.id];
    if (isNew) s.cards[c.id] = { count: 1, awaken: 0 }; else s.cards[c.id].count++;
    got.push({ id: c.id, isNew });
  }
  s.cardPacks = have - n;
  lastCards = got;
  const best = got.map((g) => CARD_BY_ID[g.id]).reduce((a, b) => (b.grade > a.grade ? b : a));
  return { ok: true, got, msg: `카드 ${n}장! 최고 ${['', '일반', '고급', '희귀', '영웅', '전설'][best.grade]} ${best.name}${got.some((g) => g.isNew) ? ` · 새 카드 ${got.filter((g) => g.isNew).length}장` : ''}` };
}
export let lastCards: { id: string; isNew: boolean }[] = [];
export function toggleDeck(s: GameState, id: string): Result {
  if (!s.cards?.[id]) return fail('없는 카드예요');
  s.deck ??= [];
  if (s.deck.includes(id)) { s.deck = s.deck.filter((x) => x !== id); return { ok: true, msg: `${CARD_BY_ID[id].name} 해제` }; }
  if (s.deck.length >= DECK_SIZE) return fail(`덱은 ${DECK_SIZE}장까지예요`);
  s.deck.push(id);
  return { ok: true, msg: `${CARD_BY_ID[id].name} 장착` };
}
/** 자동 장착 후보: 높은 순 + 세트 조합들. 전투력으로 비교 */
export interface DeckOption { deck: string[]; power: number; label: string; bonuses: string[] }
export function autoDeckOptions(s: GameState): DeckOption[] {
  const owned = s.cards ?? {};
  const val = (id: string) => cardValue(CARD_BY_ID[id], owned[id].awaken) + CARD_BY_ID[id].grade * 0.01;
  const ids = Object.keys(owned).filter((id) => CARD_BY_ID[id]).sort((a, b) => val(b) - val(a));
  const fill = (base: string[]) => [...base, ...ids.filter((x) => !base.includes(x))].slice(0, DECK_SIZE);
  const bySet = CARD_SETS.map((st) => ids.filter((id) => CARD_BY_ID[id].set === st.id)).filter((l) => l.length >= 2);
  const cands: string[][] = [fill([])];
  for (const a of bySet) {
    cands.push(fill(a.slice(0, 5)));
    if (a.length >= 4) cands.push(fill(a.slice(0, 4)));
    for (const b of bySet) if (b !== a) {
      if (a.length >= 4) cands.push(fill([...a.slice(0, 4), ...b.slice(0, 2)]));
      cands.push(fill([...a.slice(0, 2), ...b.slice(0, 2)]));
      for (const c of bySet) if (c !== a && c !== b) cands.push(fill([...a.slice(0, 2), ...b.slice(0, 2), ...c.slice(0, 2)]));
    }
  }
  const keep = s.deck;
  const seen = new Set<string>();
  const out: DeckOption[] = [];
  for (const d of cands) {
    const k = [...d].sort().join();
    if (seen.has(k)) continue;
    seen.add(k);
    s.deck = d;
    const power = statePower(s);
    const bonuses = cardMods(owned, d).lines.filter((l) => l.on && l.kind === 'set').map((l) => l.text);
    const counts = CARD_SETS.map((st) => [st.name, d.filter((id) => CARD_BY_ID[id].set === st.id).length] as const).filter(([, n]) => n >= 2);
    out.push({ deck: d, power, bonuses, label: counts.length ? counts.map(([n, c]) => `${n} ${c}장`).join(' + ') : '세트 없이 높은 순' });
  }
  s.deck = keep;
  return out.sort((a, b) => b.power - a.power).slice(0, 4);
}
export function applyDeck(s: GameState, deck: string[]): Result {
  if (deck.some((id) => !s.cards?.[id])) return fail('없는 카드가 있어요');
  s.deck = deck.slice(0, DECK_SIZE);
  return { ok: true, msg: `카드 ${s.deck.length}장 자동 장착` };
}

/** 각성: 같은 카드 여분을 소모 (count = 보유 장수, 1장은 본체) */
export const awakenNeed = (o: OwnedCard) => (o.awaken >= MAX_AWAKEN ? Infinity : AWAKEN_COST[o.awaken]);
export function awakenCard(s: GameState, id: string): Result {
  const o = s.cards?.[id];
  if (!o) return fail('없는 카드예요');
  if (o.awaken >= MAX_AWAKEN) return fail('이미 최대 각성이에요');
  const need = awakenNeed(o);
  if (o.count - 1 < need) return fail(`같은 카드가 ${need}장 더 필요해요`);
  o.count -= need; o.awaken++;
  return { ok: true, msg: `${CARD_BY_ID[id].name} 각성 ${o.awaken}단계!` };
}

// ───────── 4인 레이드 보상 (난이도마다 하루 1번) ─────────
export const r4Claimed = (s: GameState, diff: R4Diff) => s.r4?.date === r4Today() && s.r4.done.includes(r4Slot(diff)) && !(s.r4.bonus ?? 0);
/** 심연 열린 단계 (헬을 한 번 잡으면 1단계, 깬 단계 +1까지) */
export const r4SlotOf = r4Slot;
export const abyssOpen = (s: GameState) => ((s.cnt?.r4win_hell ?? 0) > 0 || (s.r4Abyss ?? 0) > 0 ? Math.min(10, (s.r4Abyss ?? 0) + 1) : 0);
/** 레이드 보상 글: 골드는 만·억·조로 */
export const r4RewardText = (r: QuestSupplies) => [r.gold ? `골드 ${r4Gold(r.gold)}` : '', supplyRewardText({ ...r, gold: undefined })].filter(Boolean).join(' · ') || '없음';
export function claimR4(s: GameState, diff: R4Diff, frac: number, win: boolean, boss?: R4BossId): string[] {
  // 처치 꾸미기는 보상 횟수와 상관없이 처음 잡았을 때 지급 (심연은 헬 꾸미기까지)
  const cos = win && boss ? raidCosmetics(boss, diff).filter((c) => !cosOwned(s, c.id)) : [];
  for (const c of cos) (s.cos ??= []).push(c.id);
  const cosLine = cos.length ? [`🎨 꾸미기 획득: ${cos.map((c) => c.name).join(', ')}`] : [];
  // 심연 돌파 기록도 보상 횟수와 상관없이
  const lv = abyssLevel(diff);
  const first = win && lv > (s.r4Abyss ?? 0);
  if (first) { s.r4Abyss = lv; news(s, `4인 레이드 심연 ${lv}단계 첫 돌파!`); }
  const firstLine = first ? [`🌑 심연 ${lv}단계 첫 돌파!${lv < 10 ? ` ${lv + 1}단계가 열렸어요` : ' 심연을 정복했어요!'}`] : [];
  if (r4Claimed(s, diff)) return [`오늘 ${R4[diff].name} 보상은 이미 받았어요 (오전 4시에 초기화)`, ...firstLine, ...cosLine];
  // 이미 받은 난이도면 도전권(+1) 사용
  if (s.r4 && s.r4.date === r4Today() && s.r4.done.includes(r4Slot(diff)) && (s.r4.bonus ?? 0) > 0) s.r4.bonus = (s.r4.bonus ?? 0) - 1;
  bump(s, 'raid4');
  if (win) bump(s, `r4win_${diff}`);
  if (s.r4?.date !== r4Today()) s.r4 = { date: r4Today(), done: [] };
  if (!s.r4!.done.includes(r4Slot(diff))) s.r4!.done.push(r4Slot(diff));

  // 시즌 2 재화: 고정값 (골드 없음)
  const r = r4S2Reward(diff, frac, win);
  grantSupplies(s, r);
  const lines = [`${win ? '처치 보상' : `도전 보상 (${Math.round(frac * 100)}%)`}: ${r4RewardText(r)}`];
  news(s, `4인 레이드 ${R4[diff].name} ${win ? '처치!' : '도전'} — ${lines[0]}`);
  return [...firstLine, ...lines, ...cosLine];
}

// ───────── 친구 우편 ─────────
/** 보내기 전: 가방에서 꺼냄 (장착 중인 건 불가) */
export function takeForMail(s: GameState, equipUid: string): Equip | string {
  const i = s.inventory.findIndex((e) => e.uid === equipUid);
  if (i < 0) return '가방에 있는 장비만 보낼 수 있어요 (장착 중이면 먼저 해제)';
  const [e] = s.inventory.splice(i, 1);
  return e;
}
/** 받은 장비 넣기 (모르는 장비는 무시) */
export function receiveMail(s: GameState, item: any): Result {
  if (item?.kind === 'gift') {
    const g = Math.max(0, Math.min(1000000, Math.floor(Number(item.gold) || 0)));
    s.gold += g;
    if (item.lend) bump(s, 'lent');
    return { ok: true, msg: `${item.text ?? '선물'}: ${g.toLocaleString('ko-KR')}G` };
  }
  if (!item || typeof item !== 'object' || !EQUIP_BY_ID[item.baseId]) return fail('알 수 없는 장비예요');
  const e: Equip = { ...item, uid: newUid('e'), enhance: Math.max(0, Math.min(15, Number(item.enhance) || 0)), failStack: 0, options: Array.isArray(item.options) ? item.options : [] };
  s.inventory.push(e);
  return { ok: true, msg: `${EQUIP_BY_ID[e.baseId].name} 받았어요` };
}

// ───────── 출석 · 일일 미션 ─────────
function giveDReward(s: GameState, r: DReward): string {
  s.gold += r.gold ?? 0; s.stones += r.stones ?? 0; s.blessings += r.blessings ?? 0; s.refineStones += r.refineStones ?? 0;
  s.runes = (s.runes ?? 0) + (r.runes ?? 0); s.cores += r.cores ?? 0; s.cardPacks = (s.cardPacks ?? 0) + (r.cardPacks ?? 0); s.mythEss = (s.mythEss ?? 0) + (r.mythEss ?? 0);
  let extra = '';
  if (r.egg) { const p = addPet(s, hatch(rngOf(s), r.egg as Grade)); extra = ` · ${PET_GRADE_NAME[p.grade]} ${PET_BY_ID[p.kind].name} 부화!`; }
  return dRewardText(r) + extra;
}
/** 일일 미션 상태 (날짜가 바뀌면 오늘 기준으로 다시 셈) */
export function missionState(s: GameState) {
  const today = kstDate();
  s.cnt ??= {};
  if (s.dm?.date !== today) s.dm = { date: today, base: { ...s.cnt }, chests: [] };
  const list = MISSIONS.map((m) => { const have = Math.max(0, (s.cnt![m.key] ?? 0) - (s.dm!.base[m.key] ?? 0)); return { ...m, have: Math.min(have, m.need), done: have >= m.need }; });
  const pts = list.filter((m) => m.done).reduce((a, m) => a + m.pts, 0);
  return { list, pts, chests: CHESTS.map((c, i) => ({ ...c, i, ready: pts >= c.pts && !s.dm!.chests.includes(i), claimed: s.dm!.chests.includes(i) })) };
}
export function claimChest(s: GameState, i: number): Result {
  const st = missionState(s);
  const c = st.chests[i];
  if (!c) return fail('없는 상자예요');
  if (c.claimed) return fail('이미 받았어요');
  if (!c.ready) return fail(`${c.pts}포인트가 필요해요`);
  s.dm!.chests.push(i);
  return { ok: true, msg: `${c.pts}포인트 상자: ${giveDReward(s, c.reward)}` };
}

// ───────── 친구 용병 (하루 1명, 던전·일일 던전에 동행) ─────────
/** 파티가 4명 미만이면 오늘 빌린 친구 용병을 붙임 */
/** 출전 캐릭터 (시즌 2: 캐릭터 1명) */
export function withGuest(s: GameState): Character[] {
  return partyChars(s);
}
// ───────── 방치 보상 (자리를 비운 동안 용병단이 파견 사냥) ─────────
export const IDLE_CAP_H = 12;
/** 시간당 보상: 마왕숲 최고 층(최대 50층) 기준. 골드 배율은 지옥 80층에서 멈춤 (악몽·종말도 같음) */
export function idleRate(s: GameState) {
  const f = Math.max(1, Math.min(50, s.maxFloor || 1));
  const sc = rewardScale(f);
  return { floor: f, gold: Math.round(800 * sc * inf(Math.min(MAX_FLOOR, (s.maxFloor || 1) + infFloorOf(s) - Math.min(MAX_FLOOR, (s.maxFloor ?? 0) + 1)))), exp: Math.round(900 * sc), stones: 2 + Math.floor(f / 8) };
}
export function idlePending(s: GameState, now = Date.now(), season2 = false) {
  if (!s.idleAt) return { hours: 0, gold: 0, exp: 0, stones: 0 };
  const h = Math.min(IDLE_CAP_H, Math.max(0, (now - s.idleAt) / 3600000));
  const r = idleRate(s);
  const rewardHours = season2 ? h / 3 : h;
  return { hours: h, gold: Math.floor(r.gold * rewardHours), exp: Math.floor(r.exp * rewardHours), stones: Math.floor(r.stones * rewardHours) };
}
export function claimIdle(s: GameState, season2 = false): Result {
  const now = Date.now();
  const p = idlePending(s, now, season2);
  if (p.hours < 1 / 6) return fail('10분 이상 지나야 받을 수 있어요');
  s.gold += p.gold; s.stones += p.stones;
  const party = partyChars(s), each = p.exp / Math.max(1, party.length);
  const ups: string[] = [];
  for (const c of party) { const lv = c.level; gainExp(c, each); syncSkillSlots(c); if (c.level > lv) ups.push(`${c.name} Lv.${c.level}`); }
  s.idleAt = now;
  const hh = Math.floor(p.hours), mm = Math.floor((p.hours - hh) * 60);
  return { ok: true, msg: `파견 ${hh}시간 ${mm}분: ${p.gold.toLocaleString('ko-KR')}G · 경험치 ${p.exp.toLocaleString('ko-KR')} · 강화석 ${p.stones}${ups.length ? ` · ${ups.join(', ')}` : ''}` };
}

// ───────── 펫 진화 (전설 ★5 + 다른 전설 펫 1마리 + 골드) ─────────
export function evoFood(s: GameState, p: Pet) { return s.pets.filter((x) => x.uid !== p.uid && x.grade === 5 && x.uid !== s.activePet && !x.evo).sort((a, b) => a.stars - b.stars)[0]; }
export function evolvePet(s: GameState, uid: string): Result {
  const p = s.pets.find((x) => x.uid === uid);
  if (!p) return fail('펫을 찾을 수 없습니다');
  if (p.evo) return fail('이미 진화했어요');
  if (p.grade < 5 || p.stars < PET_MAX_STARS) return fail('전설 ★5 펫만 진화할 수 있어요');
  const food = evoFood(s, p);
  if (!food) return fail('재료로 쓸 다른 전설 펫이 1마리 필요해요 (데려가는 펫 제외)');
  if (s.gold < PET_EVO_GOLD) return fail('골드가 부족합니다');
  s.gold -= PET_EVO_GOLD;
  s.pets = s.pets.filter((x) => x !== food);
  p.evo = true;
  return { ok: true, msg: `✦ ${PET_BY_ID[p.kind].name} 진화! 효과 ×1.5 + 추가 효과` };
}

// ───────── 장비 승급 (시즌 2: 장비는 그대로 두고 별을 단다, 1~5성 별 하나에 능력치 +20%) ─────────
// 6~10성은 스타포스: 확률, 제련석 + 많은 골드, 별 하나에 +10%
/** 스타포스 성공률 % (6~10성) */
export const SF_RATE: Record<number, number> = { 6: 50, 7: 40, 8: 30, 9: 20, 10: 10 };
/** 9·10성 도전 실패 시 5성으로 돌아갈 확률 % */
export const SF_RESET: Record<number, number> = { 9: 1, 10: 2 };
export const SF_REFINE: Record<number, number> = { 6: 3, 7: 4, 8: 5, 9: 6, 10: 8 };
/** 골드: 2만·4만·8만·16만·32만 × 별마다 정한 기준 층 배율 (고정, data/costs.ts) */
export const SF_GOLD: Record<number, number> = { 6: 20000, 7: 40000, 8: 80000, 9: 160000, 10: 320000 };
/** 초기화 방지에 드는 신화의 정수 */
export const SF_PROTECT_ESS = 10;
/** 다음 별 (최대면 null). sf: 스타포스 단계 */
export function upgradeTarget(e: Equip) {
  const b = EQUIP_BY_ID[e.baseId];
  const cur = e.star ?? 0;
  if (b.set || cur >= STAR_MAX) return null;
  return { star: cur + 1, sf: cur >= STAR_BASE_MAX };
}
export const upgradeCost = (e: Equip, _s?: GameState) => {
  const n = upgradeTarget(e); if (!n) return null;
  if (n.sf) return { gold: Math.round(SF_GOLD[n.star] * sfMult(n.star)), stones: 0, refine: SF_REFINE[n.star] };
  const t = Math.min(7, EQUIP_BY_ID[e.baseId].tier + n.star);
  return { gold: Math.round(equipPrice(t, e.rarity) * 0.5 * upgradeMult(t)), stones: 8 * t, refine: 0 };
};
/** 스타포스 이번 도전 확률 (연속 2번 떨어지면 다음은 100%) */
export function sfInfo(e: Equip, owner?: Character) {
  const n = upgradeTarget(e); if (!n?.sf) return null;
  const sl = owner ? slotOfWorn(owner, e) : null;
  const drops = (sl && owner?.slotEnh?.[sl]?.sfd) || 0;
  const chance = drops >= 2;
  return { star: n.star, rate: chance ? 100 : SF_RATE[n.star], chance, drop: n.star >= 8, reset: chance ? 0 : SF_RESET[n.star] ?? 0 };
}
export function upgradeEquip(s: GameState, equipUid: string, protect = false): Result & { success?: boolean } {
  const f = findEquip(s, equipUid);
  if (!f) return fail('장비를 찾을 수 없습니다');
  const n = upgradeTarget(f.e), c = upgradeCost(f.e, s);
  if (!n || !c) return fail(`더 올릴 수 없어요 (별 ${STAR_MAX}개·세트 장비)`);
  const name = EQUIP_BY_ID[f.e.baseId].name;
  if (n.sf) {
    const sl = f.owner ? slotOfWorn(f.owner, f.e) : null;
    if (!f.owner || !sl) return fail('스타포스는 칸에 붙어요 · 끼고 있는 장비에서 하세요');
    if (s.gold < c.gold) return fail('골드가 부족합니다');
    if (s.refineStones < c.refine) return fail(`제련석이 부족합니다 (${c.refine}개 필요)`);
    const info = sfInfo(f.e, f.owner)!;
    const guard = protect && info.reset > 0;
    if (guard && (s.mythEss ?? 0) < SF_PROTECT_ESS) return fail(`신화의 정수가 부족해요 (${SF_PROTECT_ESS}개 필요)`);
    s.gold -= c.gold; s.refineStones -= c.refine;
    if (guard) s.mythEss = (s.mythEss ?? 0) - SF_PROTECT_ESS;
    const se = ((f.owner.slotEnh ??= {})[sl] ??= { lv: f.e.enhance, fail: f.e.failStack });
    const rng = rngOf(s);
    let msg: string, success = false;
    if (rng.chance(info.rate)) { f.e.star = n.star; se.sfd = 0; success = true; msg = `${name} ★${n.star} 스타포스 성공! 능력치 +${Math.round(SF_STEP * 100)}%`; }
    else if (!guard && info.reset && rng.chance(info.reset)) { f.e.star = STAR_BASE_MAX; se.sfd = 0; msg = `스타포스 실패… ★${STAR_BASE_MAX}로 돌아갔어요`; }
    else if (info.drop) { f.e.star = n.star - 2; se.sfd = (se.sfd ?? 0) + 1; msg = `스타포스 실패… ★${f.e.star}로 떨어졌어요${se.sfd >= 2 ? ' (다음 도전은 100%)' : ''}`; }
    else { se.sfd = 0; msg = `스타포스 실패… ★${f.e.star ?? 0} 유지`; }
    se.star = f.e.star ?? 0;
    return { ok: true, success, msg };
  }
  if (s.gold < c.gold) return fail('골드가 부족합니다');
  if (s.stones < c.stones) return fail(`강화석이 부족합니다 (${c.stones}개 필요)`);
  s.gold -= c.gold; s.stones -= c.stones;
  f.e.star = n.star;
  if (f.owner) { const sl = slotOfWorn(f.owner, f.e); if (sl) { const se = ((f.owner.slotEnh ??= {})[sl] ??= { lv: f.e.enhance, fail: f.e.failStack }); se.star = n.star; } }
  return { ok: true, msg: `${name} ${'★'.repeat(n.star)} 승급! 능력치 +${Math.round(STAR_STEP * 100)}%` };
}

// ───────── 업적 · 칭호 ─────────
function giveAch(s: GameState, r: AchReward) {
  grantSupplies(s, { stones: r.stones, coffins: r.coffins, skillBooks: r.skillBooks, petTickets: r.petTickets, gems: r.gems });
  s.refineStones += r.refine ?? 0;
  s.mythEss = (s.mythEss ?? 0) + (r.ess ?? 0);
  return achRewardText(r);
}
/** 받을 수 있는 단계를 전부 받음 (id 없으면 모든 업적) */
export function claimAch(s: GameState, id?: string): Result {
  s.ach ??= {};
  const sum: Required<AchReward> = { stones: 0, coffins: 0, skillBooks: 0, refine: 0, petTickets: 0, gems: 0, ess: 0 };
  const titles: string[] = [];
  let n = 0;
  for (const d of id ? [ACH_BY_ID[id]].filter(Boolean) : ACHS) {
    const k = achReady(s, d);
    for (let j = 0; j < k; j++) {
      const i = s.ach[d.id] ?? 0;
      const r = ACH_REWARD[i];
      for (const k of Object.keys(sum) as (keyof AchReward)[]) sum[k] += r[k] ?? 0;
      if (d.titles?.[i]) titles.push(TITLE_BY_ID[d.titles[i]].name);
      s.ach[d.id] = i + 1; n++;
    }
  }
  if (!n) return fail('받을 보상이 없어요');
  s.gems = (s.gems ?? 0) + GEM_GAIN.ach * n;
  return { ok: true, msg: `업적 ${n}단계 달성 보상: ${giveAch(s, sum)} · 다이아 ${GEM_GAIN.ach * n}${titles.length ? ` · 칭호 「${titles.join('」「')}」 획득!` : ''}` };
}
export function claimAchMs(s: GameState): Result {
  const i = s.achMs ?? 0, m = ACH_MS[i];
  if (!m) return fail('모든 점수 보상을 받았어요');
  if (achPoints(s) < m.pts) return fail(`업적 점수 ${m.pts}점이 필요해요`);
  s.achMs = i + 1;
  return { ok: true, msg: `업적 점수 ${m.pts}점 보상: ${giveAch(s, m)}${m.title ? ` · 칭호 「${TITLE_BY_ID[m.title].name}」 획득!` : ''}` };
}
export function setTitle(s: GameState, id: string | null): Result {
  if (id && !unlockedTitles(s).includes(id)) return fail('아직 얻지 못한 칭호예요');
  s.title = id ?? undefined;
  return { ok: true, msg: id ? `칭호 「${TITLE_BY_ID[id].name}」 장착 (${TITLE_BY_ID[id].desc})` : '칭호를 뗐어요' };
}
/** 받을 수 있는 업적 단계 수 + 마일스톤 */
export function achReadyCount(s: GameState) {
  const m = ACH_MS[s.achMs ?? 0];
  return ACHS.reduce((a, d) => a + achReady(s, d), 0) + (m && achPoints(s) >= m.pts ? 1 : 0);
}

// ───────── 편성 프리셋 (파티·열·대상·펫·덱·칭호, 장비 제외) ─────────
export interface Preset { name: string; party: string[]; tac: Record<string, { row?: Row; target?: TargetPref }>; pet: string | null; deck: string[]; title?: string; /** 단원 uid → 칸 → 장비 uid */ gear?: Record<string, Partial<Record<EquipSlot, string>>> }
export const PRESET_N = 5;
export const presetList = (s: GameState) => Array.from({ length: PRESET_N }, (_, i) => s.presets?.[i] ?? null);
// ───────── 이용권: 전직 초기화 · 횟수 +1 ─────────
export type TicketId = 'jobReset' | 'daily' | 'raid' | 'r4' | 'wb';
export const TICKETS: Record<TicketId, { name: string; icon: string; desc: string; price: number; perDay: number }> = {
  jobReset: { name: '전직 초기화권', icon: '🔄', desc: '단원 하나를 1차 직업으로 되돌려요. 레벨·장비·각성·초월은 그대로라 바로 다른 갈래로 다시 전직할 수 있어요 (캐릭터 창 「특성·전직」에서 사용)', price: 3000000, perDay: 99 },
  daily: { name: '일일 던전 초기화권', icon: '🗝️', desc: '일일 던전 전체 횟수를 다시 3회로', price: 500000, perDay: 2 },
  raid: { name: '레이드 도전권', icon: '⚔️', desc: '개인 레이드 도전 +1회', price: 800000, perDay: 3 },
  r4: { name: '4인 레이드 도전권', icon: '🛡️', desc: '4인 레이드 보상 +1회 (오늘 이미 받은 난이도도 한 번 더)', price: 1500000, perDay: 1 },
  wb: { name: '월드보스 도전권', icon: '🐉', desc: '월드보스 도전 +1회 (오늘 도전을 한 번 이상 한 뒤 사용 · 하루 2회까지)', price: 1000000, perDay: 2 },
};
export const r4TodayKey = () => r4Today();
export const ticketCount = (s: GameState, id: TicketId) => s.tickets?.[id] ?? 0;
export function ticketBoughtToday(s: GameState, id: TicketId) { return s.ticketBuy?.date === kstDate() ? s.ticketBuy.n[id] ?? 0 : 0; }
export function buyTicket(s: GameState, id: TicketId, n = 1): Result {
  const t = TICKETS[id];
  if (!t) return fail('없는 이용권이에요');
  const left = t.perDay - ticketBoughtToday(s, id);
  if (left <= 0) return fail(`오늘은 더 살 수 없어요 (하루 ${t.perDay}장)`);
  n = Math.max(1, Math.min(n, left));
  if (s.gold < t.price * n) return fail('골드가 부족해요');
  s.gold -= t.price * n;
  s.tickets = { ...s.tickets, [id]: ticketCount(s, id) + n };
  if (s.ticketBuy?.date !== kstDate()) s.ticketBuy = { date: kstDate(), n: {} };
  s.ticketBuy.n[id] = (s.ticketBuy.n[id] ?? 0) + n;
  return { ok: true, msg: `${t.icon} ${t.name} ${n}장 구매 (보유 ${ticketCount(s, id)})` };
}
function spendTicket(s: GameState, id: TicketId) { s.tickets = { ...s.tickets, [id]: ticketCount(s, id) - 1 }; }
/** 횟수 +1 이용권 사용 (월드보스는 서버 확인 뒤 spendWbTicket) */
export function useTicket(s: GameState, id: Exclude<TicketId, 'jobReset' | 'wb'>): Result {
  if (ticketCount(s, id) <= 0) return fail('이용권이 없어요');
  if (id === 'daily') {
    const d = dailyState(s);
    if (!Object.values(d.used).some((v) => v > 0)) return fail('아직 오늘 일일 던전을 하지 않았어요');
    d.used = {};
  } else if (id === 'raid') {
    const r = raidState(s);
    if (r.used <= 0) return fail('아직 오늘 레이드를 하지 않았어요');
    r.used--;
  } else if (id === 'r4') {
    if (s.r4?.date !== r4Today() || !s.r4.done.length) return fail('오늘 받은 4인 레이드 보상이 없어요');
    s.r4.bonus = (s.r4.bonus ?? 0) + 1;
  }
  spendTicket(s, id);
  return { ok: true, msg: `${TICKETS[id].icon} ${TICKETS[id].name} 사용! ${TICKETS[id].desc}` };
}
export function spendWbTicket(s: GameState) { spendTicket(s, 'wb'); }
/** 전직 초기화: 1차 직업으로 (레벨·장비 유지) */
export function resetJob(s: GameState, uid: string): Result {
  const c = byUid(s, uid);
  if (!c) return fail('없는 단원이에요');
  if (ticketCount(s, 'jobReset') <= 0) return fail('전직 초기화권이 없어요');
  const base = JOBS[c.jobId].base as JobId;
  if (c.jobId === base) return fail('이미 1차 직업이에요');
  const from = JOBS[c.jobId].name;
  c.jobId = base;
  syncSkillSlots(c);
  spendTicket(s, 'jobReset');
  return { ok: true, msg: `${c.name}: ${from} → ${JOBS[base].name}. 바로 다른 갈래로 다시 전직할 수 있어요` };
}
// ───────── 꾸미기 ─────────
/** 업적 점수 보상 단계(achMs)로 열리는 꾸미기도 가진 걸로 */
export function cosOwned(s: GameState, id: string) {
  const it = COS_BY_ID[id];
  if (!it) return false;
  if (s.cos?.includes(id)) return true;
  const m = it.src?.match(/^ach:(\d+)$/);
  return !!m && (s.achMs ?? 0) >= Number(m[1]);
}
export function buyCos(s: GameState, id: string): Result {
  const it = COS_BY_ID[id];
  if (!it) return fail('없는 꾸미기예요');
  if (cosOwned(s, id)) return fail('이미 가지고 있어요');
  if (!it.price) return fail(`${it.desc ?? '특별한 방법'}으로 얻을 수 있어요`);
  if (s.gold < it.price) return fail(`골드가 부족해요 (${it.price.toLocaleString('ko-KR')}G)`);
  s.gold -= it.price;
  (s.cos ??= []).push(id);
  return { ok: true, msg: `「${it.name}」 구매! 바로 꾸며보세요` };
}
export const avatarOf = (s: GameState): AvatarState => (s.avatar ??= { look: {} });
/** 아바타 외형 바꾸기: 기본 부품은 자유, 특별한 건 가진 것만 */
export function setAvatarLook(s: GameState, key: keyof AvatarLook, value: string | boolean | null): Result {
  const av = avatarOf(s);
  if (key === 'head' && typeof value === 'string' && !FREE_HEADS.includes(value) && !cosOwned(s, `head:${value}`)) return fail('상점에서 먼저 사야 해요');
  (av.look as Record<string, unknown>)[key] = value;
  return { ok: true };
}
/** 아바타·용병 공통: 아이템 id를 칸에 장착 (null = 해제) */
export function wearCos(s: GameState, target: 'avatar' | string, kind: CosKind, id: string | null): Result {
  if (id && !cosOwned(s, id)) return fail('아직 없는 꾸미기예요');
  const it = id ? COS_BY_ID[id] : null;
  if (it && it.kind !== kind) return fail('맞지 않는 칸이에요');
  if (target === 'avatar') {
    const av = avatarOf(s);
    if (kind === 'cape') { av.capeId = id; av.look.cape = it?.value ?? null; }
    else if (kind === 'wings') { av.wingsId = id; av.look.wings = it?.value ?? null; }
    else if (kind === 'hairColor') { if (it) av.look.hairColor = it.value; }
    else if (kind === 'head') { if (it) av.look.head = it.value; }
    else if (kind === 'aura' || kind === 'plate' || kind === 'ent') av[kind] = id;
    return { ok: true };
  }
  if (!MERC_KINDS.includes(kind)) return fail('용병은 망토·오라·이름표·등장 효과만 달 수 있어요');
  const c = byUid(s, target);
  if (!c) return fail('없는 단원이에요');
  c.cos ??= {};
  if (id) c.cos[kind as 'cape'] = id; else delete c.cos[kind as 'cape'];
  return { ok: true, msg: it ? `${c.name}에게 「${it.name}」` : '해제했어요' };
}

// ───────── 숙련도 ─────────
// ───────── 광장 낚시 ─────────
/** 자동 낚시 숙련 경험치 배율 (손으로 하는 것의 1/4) */
export const AUTO_FISH_XP = 0.25;