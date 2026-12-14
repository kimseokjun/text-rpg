// 시즌 2 난이도 단계: 지옥(지금의 1~80층) → 악몽 → 종말. 악몽·종말은 1층부터 70층까지 다시 오른다.
// 앞 단계 70층을 깨면 다음 단계가 열린다.
// 악몽·종말의 몹은 70층 능력치에 단계 배율(층마다 오름)을 곱한다. 숫자 배율(인플레이션)은 캐릭터와 같게 맞춰서
// 세기는 단계 배율로만 정해진다. 배율은 1등 계정 기준 시뮬로 정함 (70층 몹 ×4.5배까지 깸 → 악몽 48층 근처).
import { MAX_FLOOR, MONSTERS, ZONES, zoneOf, type MonsterDef } from './monsters';

export type TierId = 0 | 1 | 2;
export interface TierDef { name: string; floors: number; mult: [number, number] }
export const TIERS: TierDef[] = [
  { name: '지옥', floors: MAX_FLOOR, mult: [1, 1] },
  { name: '악몽', floors: 70, mult: [1.2, 8] },
  { name: '종말', floors: 70, mult: [8, 50] },
];
/** 앞 단계를 이 층까지 깨면 다음 단계가 열림 */
export const TIER_UNLOCK = 70;
/** 악몽·종말 몹 능력치 기준 층 */
export const TIER_STAT_FLOOR = 70;
/** 층 첫 클리어 보상 배율 (석관·스킬 소환권·다이아·펫 소환권·골드) */
export const TIER_REWARD = [1, 2, 3];

export const tierOk = (t: number): t is TierId => Number.isInteger(t) && t >= 0 && t < TIERS.length;
export const tierFloors = (t: number) => TIERS[t]?.floors ?? MAX_FLOOR;
/** 단계 배율: 1층 a배 → 마지막 층 b배 (층마다 같은 비율로) */
export function tierMult(t: number, n: number) {
  const d = TIERS[t];
  if (!d || t === 0) return 1;
  const [a, b] = d.mult;
  const k = (Math.max(1, Math.min(d.floors, n)) - 1) / (d.floors - 1);
  return a * Math.pow(b / a, k);
}
/** 「악몽 3층」 */
export const tierLabel = (t: number, n: number) => `${TIERS[t]?.name ?? '지옥'} ${n}층`;

/** 레이드 등 한 줄 사다리: 지옥 1~80, 악몽 81~150, 종말 151~220 */
export const ladderOf = (t: number, n: number) => (t === 0 ? n : MAX_FLOOR + 70 * (t - 1) + n);
export function fromLadder(l: number): { t: TierId; n: number } {
  const v = Math.max(1, Math.round(l));
  if (v <= MAX_FLOOR) return { t: 0, n: v };
  const t = Math.min(TIERS.length - 1, 1 + Math.floor((v - MAX_FLOOR - 1) / 70)) as TierId;
  return { t, n: Math.max(1, Math.min(70, v - ladderOf(t, 0))) };
}
export const LADDER_TOP = ladderOf(TIERS.length - 1, 70);

// 지역마다 몹 기본 능력치가 달라서(앞 지역일수록 약함) 70층 지역 평균에 맞춰 준다.
type ZoneAvg = { hp: number; off: number; def: number; res: number };
const off = (d: MonsterDef) => (d.attackScale === 'mag' ? d.stats.mag : d.stats.atk);
const zoneAvg = new Map<string, ZoneAvg>();
for (const z of ZONES) {
  const ds = z.pool.map((p) => MONSTERS[p.id]).filter(Boolean);
  const a = (f: (d: MonsterDef) => number) => ds.reduce((s, d) => s + f(d), 0) / Math.max(1, ds.length);
  zoneAvg.set(z.name, { hp: a((d) => d.stats.hp), off: a(off), def: a((d) => d.stats.def), res: a((d) => d.stats.res) });
}
/** 악몽·종말 n층 몹 정의: 그 층 지역의 몹(모습·스킬) + 70층 지역 평균에 맞춘 능력치 */
export function tierDef(def: MonsterDef, n: number): MonsterDef {
  const z = zoneAvg.get(zoneOf(Math.max(1, Math.min(MAX_FLOOR, n))).name), top = zoneAvg.get(zoneOf(TIER_STAT_FLOOR).name);
  if (!z || !top) return def;
  const r = (a: number, b: number) => (a > 0 ? b / a : 1);
  const kOff = r(z.off, top.off);
  const st = def.stats;
  return { ...def, stats: { ...st, hp: st.hp * r(z.hp, top.hp), atk: st.atk * kOff, mag: st.mag * kOff, def: st.def * r(z.def, top.def), res: st.res * r(z.res, top.res) } };
}

/** 높은 난이도와 사냥 층에서 얻는 시즌 2 골드 배율. */
export const tierGoldMult = (tier: number, floor: number) => tier > 0 ? 1 + tier + Math.max(0, floor - 1) / 70 : 1;
