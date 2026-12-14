import type { QuestSupplies } from './questRewards';

/** 시즌 2 협동 월드보스. 서버 계산은 supabase/migrations/20261214081640_s2_coop_boss.sql */
export const COOP_DAILY = 3;
export const COOP_NAME = '심연의 왕';
export const COOP_SPRITE = 'abyssKing';
/** 처치된 주에만 받는 기여 보상: 1위, 기여 20% 이상, 5% 이상, 참여 */
export const COOP_TIERS: { label: string; share: number; reward: QuestSupplies }[] = [
  { label: '1위', share: Infinity, reward: { gems: 1000, coffins: 30, skillBooks: 20, petTickets: 5 } },
  { label: '기여 20% 이상', share: 0.2, reward: { gems: 700, coffins: 20, skillBooks: 15, petTickets: 3 } },
  { label: '기여 5% 이상', share: 0.05, reward: { gems: 500, coffins: 15, skillBooks: 10, petTickets: 2 } },
  { label: '참여', share: 0, reward: { gems: 300, coffins: 10, skillBooks: 8, petTickets: 1 } },
];
/** 도전 1번마다 바로 받는 석관 */
export const COOP_HIT_COFFINS = 1;
export function coopTier(rank: number, myDamage: number, total: number) {
  if (rank === 1) return COOP_TIERS[0];
  const share = total > 0 ? myDamage / total : 0;
  return COOP_TIERS.slice(1).find((t) => share >= t.share) ?? COOP_TIERS[COOP_TIERS.length - 1];
}
