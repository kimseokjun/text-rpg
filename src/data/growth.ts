/**
 * 시즌 2 골드 성장: 골드로 스탯 레벨을 올린다 (×1·×10·×100·최대).
 * 수치·비용: 층 클리어 골드(20층 약 1.3천, 60층 약 1.2만)에 맞춘 1차값. 성장은 표준 캐릭터보다 조금 앞서게 해 주는 여유분이다.
 */
import type { Modifier } from '../core/types';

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

const P = (key: Modifier['key'], value: number): Modifier => ({ key, kind: 'flat', value, scope: 'party' });

export const GROWTH: GrowthDef[] = [
  { key: 'atk', name: '공격력', unit: '공격·마력', per: 1, base: 30, rate: 1.05, mods: (lv) => [P('atk', lv), P('mag', lv)] },
  { key: 'hp', name: '체력', unit: '최대 HP', per: 12, base: 30, rate: 1.05, mods: (lv) => [P('hp', 12 * lv)] },
  { key: 'def', name: '방어력', unit: '방어·마저', per: 0.5, base: 40, rate: 1.05, mods: (lv) => [P('def', 0.5 * lv), P('res', 0.5 * lv)] },
  { key: 'crit', name: '치명타 확률', unit: '%p', per: 0.1, max: 300, base: 100, rate: 1.04, mods: (lv) => [P('crit', 0.1 * lv)] },
  { key: 'critDmg', name: '치명타 피해', unit: '%p', per: 0.5, base: 100, rate: 1.05, mods: (lv) => [P('critDmg', 0.005 * lv)] },
  { key: 'evade', name: '회피', unit: '%p', per: 0.05, max: 200, base: 150, rate: 1.05, mods: (lv) => [P('evade', 0.05 * lv)] },
];
export const GROWTH_BY_KEY = Object.fromEntries(GROWTH.map((g) => [g.key, g])) as Record<GrowthKey, GrowthDef>;

/** lv → lv+1 비용 */
/** mult: 시즌 2 숫자 배율 (state/game.ts priceMult) */
export const growthCost = (g: GrowthDef, lv: number, mult = 1) => Math.round(g.base * (1 + lv * 0.1) * Math.pow(g.rate, lv) * mult);

/** 지금 레벨에서 n번(또는 골드가 허락하는 만큼) 올릴 때: 실제로 올리는 횟수와 총비용 */
export function growthBuy(g: GrowthDef, lv: number, want: number, gold: number, mult = 1): { n: number; cost: number } {
  let n = 0, cost = 0;
  while (n < want && (g.max === undefined || lv + n < g.max)) {
    const c = growthCost(g, lv + n, mult);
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
