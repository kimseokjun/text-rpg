/**
 * 시즌 2 골드 비용 (2026-12-14 4차): 비용은 누구나 같다.
 * 값은 사는 물건의 단계(성장 레벨·강화 +N·승급 티어·스타포스 별·유물 레벨 합)로만 정해지고,
 * 플레이어의 층이나 숫자 배율(priceMult)은 쓰지 않는다.
 *
 * 단계마다 「기준 층」을 하나 정하고, 그 층에서 예전에 내던 값(숫자 배율 × 초반 할인)을 고정값으로 쓴다.
 * 기준 층은 실제 계정 기록(s2_events)에서 그 단계를 보통 몇 층에서 샀는지로 맞췄다.
 *   성장: Lv100 ≈ 7층, Lv200 ≈ 22층, Lv300 ≈ 40층, Lv400 ≈ 55층, Lv500 ≈ 70층, Lv600 ≈ 80층
 *   강화: 고수 계정이 +10은 70층 전후, +15는 80층에서 → 초반에도 손댈 수 있게 +1 4층부터 +4층씩
 */
import { inf } from '../core/inflate';

/** 사냥·방치 골드 배율 상한: 지옥 80층 (악몽·종말에서도 골드는 여기서 멈춤) */
export const GOLD_INF_CAP = inf(80);

/** 초반 할인: 예전에 골드 보상이 수입에서 차지하던 몫만큼 (10층 35% … 70층부터 0%) */
export const COST_EASE: [number, number][] = [[10, 0.65], [15, 0.75], [20, 0.82], [30, 0.9], [40, 0.94], [50, 0.965], [60, 0.985], [70, 1]];

/** 꺾은선: pts 사이를 직선으로 잇고 양 끝 밖은 끝값 */
export function lerpPts(pts: [number, number][], x: number) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [b, vb] = pts[i], [a, va] = pts[i - 1];
    if (x <= b) return va + ((vb - va) * (x - a)) / (b - a);
  }
  return pts[pts.length - 1][1];
}
export const costEase = (f: number) => lerpPts(COST_EASE, f);
/** 기준 층 f의 고정 비용 배율 (모두 같은 값) */
export const costAt = (f: number) => inf(f) * costEase(f);

/** 성장 레벨 → 기준 층 */
export const GROWTH_REF: [number, number][] = [[0, 1], [100, 7], [200, 20], [300, 36], [400, 49], [500, 63], [600, 75]];
export const growthMult = (lv: number) => costAt(lerpPts(GROWTH_REF, lv));

/** 강화 +n → 기준 층: +1~+10은 4층씩(+10 = 40층), +11~+20은 6층씩(+15 = 70층, +20 = 100층) */
export const enhanceRef = (n: number) => (n <= 10 ? 4 * n : 40 + 6 * (n - 10));
export const enhanceMult = (n: number) => costAt(enhanceRef(n));

/** 승급(★1~5): 올린 뒤 티어 t → 기준 층 10·t (7티어 = 70층) */
export const upgradeMult = (t: number) => costAt(10 * t);

/** 스타포스 별 → 기준 층 (80층부터 4층씩. 골드는 80층에서 멈추므로 별 하나에 ×약 5) */
export const SF_REF: Record<number, number> = { 6: 80, 7: 84, 8: 88, 9: 92, 10: 96 };
export const sfMult = (star: number) => costAt(SF_REF[star] ?? 96);

/** 유물 뽑기: 가진 유물 레벨 합 → 기준 층 80 + 합/10 (15종 × 10레벨 = 150 → 95층) */
export const relicMult = (totalLv: number) => costAt(80 + Math.floor(totalLv / 10));
