/** 이미 서버에서 확정된 피해를 전투 연출의 타격으로 나눈다. */
export function coopBattleHits(dealt: number, attacks = 4): number[] {
  const count = Math.min(attacks, dealt);
  return Array.from({ length: count }, (_, index) =>
    Math.floor(dealt * (index + 1) / count) - Math.floor(dealt * index / count));
}
