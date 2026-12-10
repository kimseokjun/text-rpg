/**
 * 시즌 2 숫자 인플레이션: 층마다 ×1.3.
 * 몬스터는 그 층 배율, 캐릭터는 「도전 중인 최고 층(최고 층+1)」 배율을 HP·공격·마력·방어·마저에 곱한다.
 * 최전선에서는 두 배율이 같아 밸런스(rtsim·s2curve)는 그대로이고, 아래 층은 그만큼 쉬워진다.
 * 골드도 같은 배율: 몹 골드 = 층 배율, 성장·강화·강화석 값 = 캐릭터 배율.
 */
export const INF_RATE = 1.3;
export const inf = (floor: number | undefined) => Math.pow(INF_RATE, Math.max(0, (floor ?? 1) - 1));
/** 방어 공식처럼 크기에 민감한 계산은 배율을 걷어낸 값으로 */
export const deflate = (v: number, floor: number | undefined) => v / inf(floor);
