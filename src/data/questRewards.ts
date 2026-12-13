export interface QuestSupplies {
  gold?: number;
  gems?: number;
  skillBooks?: number;
  coffins?: number;
  stones?: number;
  blessings?: number;
  petTickets?: number;
}
export interface SupplyQuest {
  id: string;
  title: string;
  key: 'huntKill' | 'growth' | 'dailyClear' | 'skillDraw' | 'petDraw';
  need: number;
  reward: QuestSupplies;
}
export const REPEAT_QUESTS: SupplyQuest[] = [
  { id: 'hunt100', title: '몬스터 잡기', key: 'huntKill', need: 100, reward: { skillBooks: 10 } },
  { id: 'skill10', title: '스킬 뽑기', key: 'skillDraw', need: 10, reward: { petTickets: 10 } },
  { id: 'pet10', title: '펫 뽑기', key: 'petDraw', need: 10, reward: { gold: 2000, coffins: 5, gems: 100, blessings: 1 } },
];
export const DAILY_QUESTS: SupplyQuest[] = [
  { id: 'hunt', title: '사냥터 몬스터 처치', key: 'huntKill', need: 60, reward: { gold: 1500, coffins: 3 } },
  { id: 'growth', title: '성장 스탯 레벨 올리기', key: 'growth', need: 10, reward: { gems: 20, stones: 4 } },
  { id: 'dungeons', title: '일일 던전 클리어 또는 소탕', key: 'dailyClear', need: 2, reward: { skillBooks: 3, blessings: 1 } },
];
export const WEEKLY_QUESTS: SupplyQuest[] = [
  { id: 'hunt', title: '사냥터 몬스터 처치', key: 'huntKill', need: 600, reward: { gold: 12000, coffins: 10, petTickets: 1 } },
  { id: 'growth', title: '성장 스탯 레벨 올리기', key: 'growth', need: 60, reward: { gems: 60, blessings: 3, stones: 15 } },
  { id: 'dungeons', title: '일일 던전 클리어 또는 소탕', key: 'dailyClear', need: 12, reward: { skillBooks: 10, petTickets: 2 } },
];

export const GEM_DRAW_PRICE = 100;
export const GEM_EXCHANGES = [
  { id: 'skill', name: '스킬 소환권', price: GEM_DRAW_PRICE, reward: { skillBooks: 1 } },
  { id: 'coffin', name: '석관', price: GEM_DRAW_PRICE, reward: { coffins: 1 } },
  { id: 'pet', name: '펫 소환권', price: GEM_DRAW_PRICE, reward: { petTickets: 1 } },
] as const;

export type SupplyQuestKind = 'repeat' | 'daily' | 'weekly';
export const SUPPLY_QUEST_GROUPS = {
  repeat: REPEAT_QUESTS,
  daily: DAILY_QUESTS,
  weekly: WEEKLY_QUESTS,
};

export function supplyRewardText(r: QuestSupplies) {
  return [
    r.gold && `골드 ${Math.round(r.gold).toLocaleString('ko-KR')}`,
    r.gems && `다이아 ${r.gems}`,
    r.skillBooks && `스킬 소환권 ${r.skillBooks}장`,
    r.coffins && `석관 ${r.coffins}개`,
    r.stones && `강화석 ${r.stones}개`,
    r.blessings && `축복 주문서 ${r.blessings}장`,
    r.petTickets && `펫 소환권 ${r.petTickets}장`,
  ].filter(Boolean).join(' · ');
}
