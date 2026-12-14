/**
 * 시즌 2 골드 성장: 골드로 스탯 레벨을 올린다 (×1·×10·×100·최대).
 * 2차(2026-12-11): 방치형처럼 레벨이 자주 오르게 — 비용 증가를 완만하게(×1.006/레벨 + 직선 2%), 대신 레벨당 효과를 1/5로.
 * 1분 사냥이면 Lv50에서 +13~140, Lv200에서 +2~50 정도. 40층까지 공격력에 몰면 약 Lv550(예전 Lv90과 비슷한 세기).
 * 성장은 표준 캐릭터보다 조금 앞서게 해 주는 여유분이다. 예전 레벨은 migrate에서 ×5로 환산(GROWTH_SCALE).
 * 3차(2026-12-14): 모든 스탯 Lv.600에서 끝 (GROWTH_MAX). 그 뒤 성장은 다른 요소(장비 각성 등)가 맡는다.
 */
import type { Modifier } from '../core/types';
import { growthMult } from './costs';

export type GrowthKey = 'atk' | 'hp' | 'def' | 'crit' | 'critDmg' | 'evade';

export interface GrowthDef {
  key: GrowthKey;
  name: string;
  /** 레벨당 설명 */
  unit: string;
  /** 레벨 → 효과 */
  mods: (lv: number) => Modifier[];
  /** 레벨당 증가량 (표시용) */
  per: number;
  /** 최대 레벨 (없으면 무한) */
  max?: number;
  /** 1레벨 비용 */
  base: number;
  /** 비용 증가율 (레벨마다 곱) */
  rate: number;
}

/** 성장 스탯 최대 레벨 (6종 공통) */
export const GROWTH_MAX = 600;

const P = (key: Modifier['key'], value: number): Modifier => ({ key, kind: 'flat', value, scope: 'party' });

export const GROWTH: GrowthDef[] = [
  { key: 'atk', name: '공격력', unit: '공격·마력', per: 0.2, max: GROWTH_MAX, base: 10, rate: 1.006, mods: (lv) => [P('atk', 0.2 * lv), P('mag', 0.2 * lv)] },
  { key: 'hp', name: '체력', unit: '최대 HP', per: 2.4, max: GROWTH_MAX, base: 10, rate: 1.006, mods: (lv) => [P('hp', 2.4 * lv)] },
  { key: 'def', name: '방어력', unit: '방어·마저', per: 0.1, max: GROWTH_MAX, base: 13, rate: 1.006, mods: (lv) => [P('def', 0.1 * lv), P('res', 0.1 * lv)] },
  { key: 'crit', name: '치명타 확률', unit: '%p', per: 0.02, max: GROWTH_MAX, base: 33, rate: 1.005, mods: (lv) => [P('crit', 0.02 * lv)] },
  { key: 'critDmg', name: '치명타 피해', unit: '%p', per: 0.1, max: GROWTH_MAX, base: 33, rate: 1.006, mods: (lv) => [P('critDmg', 0.001 * lv)] },
  { key: 'evade', name: '회피', unit: '%p', per: 0.01, max: GROWTH_MAX, base: 50, rate: 1.006, mods: (lv) => [P('evade', 0.01 * lv)] },
];
/** 2차 재조정 때 예전 레벨을 바꾸는 배수 (레벨당 효과가 1/5가 됨) */
export const GROWTH_SCALE = 5;
export const GROWTH_BY_KEY = Object.fromEntries(GROWTH.map((g) => [g.key, g])) as Record<GrowthKey, GrowthDef>;

export const GROWTH_BAND = 100;

/** 먼저 모든 성장 스탯을 현재 구간 끝까지 올려야 다음 구간이 열린다. */
export function growthBandLimit(levels: Partial<Record<GrowthKey, number>> | undefined): number {
  const lowest = Math.min(...GROWTH.map((g) => {
    const lv = levels?.[g.key] ?? 0;
    return g.max !== undefined && lv >= g.max ? Infinity : lv;
  }));
  return Math.min(GROWTH_MAX, (Math.floor(lowest / GROWTH_BAND) + 1) * GROWTH_BAND);
}
/** 6종 모두 최대 레벨 */
export const growthDone = (levels: Partial<Record<GrowthKey, number>> | undefined) => GROWTH.every((g) => (levels?.[g.key] ?? 0) >= (g.max ?? Infinity));

/** lv → lv+1 비용 */
/** 고정 비용: 레벨로만 정해짐 (누구나 같은 값, data/costs.ts) */
export const growthCost = (g: GrowthDef, lv: number) => Math.round(g.base * (1 + lv * 0.02) * Math.pow(g.rate, lv) * growthMult(lv));

/** 지금 레벨에서 n번(또는 골드가 허락하는 만큼) 올릴 때: 실제로 올리는 횟수와 총비용 */
export function growthBuy(g: GrowthDef, lv: number, want: number, gold: number, bandLimit = Infinity): { n: number; cost: number } {
  let n = 0, cost = 0;
  const limit = Math.min(g.max ?? Infinity, bandLimit);
  while (n < want && lv + n < limit) {
    const c = growthCost(g, lv + n);
    if (cost + c > gold) break;
    cost += c; n++;
  }
  return { n, cost };
}

/** 모든 성장 효과 */
export function growthMods(levels: Partial<Record<GrowthKey, number>> | undefined): Modifier[] {
  if (!levels) return [];
  return GROWTH.flatMap((g) => (levels[g.key] ? g.mods(levels[g.key]!) : []));
}
