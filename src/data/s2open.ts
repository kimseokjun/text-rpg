/**
 * 시즌 2 콘텐츠 열림 표: 처음엔 사냥·성장·스킬·영웅·석관과 재료 던전을 열고, 나머지는 하나씩 연다.
 * 열 때는 여기서 true로 바꾸고 공지 migration을 추가한다.
 */
export const S2_OPEN = {
  dungeon: false, // 기타 던전: 무한 탑·카드 던전·레이드·월드보스·결투·멀티
  raid4: true,    // 4인 레이드 (시즌 2 층 기준 보스·시즌 2 재화)
  shop: false,    // 잡화점
  smith: false,   // 대장간(제련·제작). 칸 강화는 영웅 화면에서
  cards: false,   // 카드 보관함
  pets: false,    // 펫 우리
  ach: true,      // 업적
} as const;
export type S2Content = keyof typeof S2_OPEN;

/** 화면 → 콘텐츠 */
const SCREEN_OF: Record<string, S2Content> = {
  gate: 'dungeon', tower: 'dungeon', carddun: 'dungeon', raid: 'dungeon', raid4: 'raid4', world: 'dungeon', duel: 'dungeon', multi: 'dungeon', dungeon: 'dungeon',
  shop: 'shop', smith: 'smith', refinery: 'smith', forge: 'smith', cards: 'cards', pets: 'pets', ach: 'ach',
};
export const contentOf = (screen: string): S2Content | undefined => SCREEN_OF[screen];
export const screenOpen = (screen: string) => { const c = SCREEN_OF[screen]; return !c || S2_OPEN[c]; };
export const CONTENT_NAME: Record<S2Content, string> = { dungeon: '던전', raid4: '4인 레이드', shop: '잡화점', smith: '대장간', cards: '카드 보관함', pets: '펫', ach: '업적' };

/** 닫힌 콘텐츠가 필요한 가이드 목표는 건너뛴다 */
const QUEST_NEEDS: Record<string, S2Content> = { pot: 'shop', refine: 'smith', pet: 'pets', raid: 'dungeon', tower10: 'dungeon', craft: 'smith', tower30: 'dungeon', tower50: 'dungeon' };
export const questOpen = (id: string) => { const c = QUEST_NEEDS[id]; return !c || S2_OPEN[c]; };
