/** 스킬별 이펙트: 스킬 이름 → 연출 방식·색. 레이드 무대(r4stage)에서 사용 */

export type FxStyle =
  | 'slash' | 'spin' | 'quake' | 'orb' | 'shard' | 'bolt' | 'chain' | 'meteor' | 'starfall' | 'nova' | 'arrow' | 'volley' | 'skyArrow'
  | 'poison' | 'hammer' | 'breath' | 'drain' | 'trap' | 'seal'
  | 'heal' | 'barrier' | 'aura' | 'summon' | 'taunt' | 'blizzard' | 'dark'
  | 'thrust' | 'cross' | 'beam' | 'bell';
export interface FxSpec { style: FxStyle; c1: string; c2: string; big?: boolean; icon?: string }

const F = (style: FxStyle, c1: string, c2: string, o: { big?: boolean; icon?: string } = {}): FxSpec => ({ style, c1, c2, ...o });
const FIRE = ['#ffd080', '#ff4a1a'], ICE = ['#e8faff', '#4ab0ff'], HOLY = ['#fff8d0', '#ffd24a'], DARK = ['#d8a0ff', '#5a1aa0'], BLOOD = ['#ff9aa8', '#b0102a'], NATURE = ['#d8ffb0', '#4ac04a'], STEEL = ['#ffffff', '#a8c8e8'], BOLT = ['#fffbd0', '#ffe040'], ARC = ['#f0d0ff', '#a050ff'];

/** 스킬 이름 → 이펙트 (보스 기술 포함) */
const BY_NAME: Record<string, FxSpec> = {
  // 전사
  강타: F('slash', STEEL[0], STEEL[1]), 휩쓸기: F('spin', STEEL[0], STEEL[1]), 철벽: F('aura', STEEL[0], '#8aa8c8', { icon: '🛡' }), '방패 치기': F('slash', '#e0f0ff', '#4a90d0', { icon: '💫' }),
  도발: F('taunt', '#ffb0a0', '#ff4030', { icon: '❗' }), '피의 일격': F('slash', BLOOD[0], BLOOD[1], { big: true }), '피의 폭풍': F('spin', BLOOD[0], BLOOD[1], { big: true }),
  '야수의 포효': F('aura', '#ffc890', '#e0601a', { icon: '🐾' }), 아이기스: F('barrier', HOLY[0], HOLY[1], { icon: '🛡' }), '전쟁의 함성': F('aura', '#ffd8a0', '#ff8a1a'),
  '대지의 진군': F('quake', '#e8d0a0', '#a06a2a', { big: true }), '성검 일섬': F('slash', HOLY[0], HOLY[1], { big: true }), '거신의 성벽': F('barrier', '#e8f0ff', '#7a9ad8', { icon: '🏰', big: true }),
  '학살의 춤': F('spin', '#ffd0d0', '#ff2040', { big: true }), '불멸의 맹세': F('aura', '#fff', '#ffd95e', { icon: '✨' }),
  // 마법사
  파이어볼: F('orb', FIRE[0], FIRE[1]), 썬더: F('bolt', BOLT[0], BOLT[1]), '마나 실드': F('barrier', '#c8e8ff', '#4a80ff'), 빙결: F('shard', ICE[0], ICE[1]),
  메테오: F('meteor', FIRE[0], FIRE[1], { big: true }), 저주: F('poison', ARC[0], '#6a2aa0'), '생명 흡수': F('drain', BLOOD[0], BLOOD[1]), '아케인 노바': F('nova', ARC[0], ARC[1], { big: true }),
  '해골 군단': F('summon', '#f0ead8', '#8a7a5a', { icon: '💀' }), '연쇄 번개': F('chain', BOLT[0], '#6ac8ff', { big: true }), '죽음의 저주': F('poison', '#c0a0d0', '#2a0a3a', { big: true }),
  '별의 낙하': F('starfall', '#fff', '#a0c8ff', { big: true }), '망자의 군세': F('summon', '#c0ffd0', '#2a6a4a', { icon: '👻', big: true }), '용의 숨결': F('breath', '#ffe0a0', '#ff5a10', { big: true }),
  // 궁수
  '조준 사격': F('arrow', '#fff2b0', '#ffd95e'), 연사: F('volley', '#fff2b0', '#ffc040'), 독화살: F('poison', NATURE[0], '#3a9a2a'), '침묵 화살': F('arrow', ARC[0], ARC[1], { icon: '🤐' }),
  '급소 사격': F('arrow', '#ffd0d0', '#ff3040', { big: true }), '함정 설치': F('trap', '#e0d0b0', '#8a6a3a'), '늑대 소환': F('summon', '#e0e8f0', '#7a8a9a', { icon: '🐺' }),
  '천공의 화살': F('skyArrow', '#e8f8ff', '#6ac8ff', { big: true }), '폭풍 화살': F('volley', NATURE[0], '#30c080', { big: true }), '신살의 화살': F('arrow', HOLY[0], HOLY[1], { big: true }),
  // 성직자
  '홀리 라이트': F('orb', HOLY[0], HOLY[1]), 치유: F('heal', '#d0ffd0', '#4ae07a'), 축복: F('aura', HOLY[0], HOLY[1], { icon: '✦' }), 보호막: F('barrier', '#d0f0ff', '#6ab8ff'),
  '봉인의 기도': F('seal', HOLY[0], '#c8a0ff'), 정화: F('heal', '#ffffff', '#9ad8ff', { icon: '✨' }), '심판의 망치': F('hammer', HOLY[0], HOLY[1], { big: true }), 대치유: F('heal', '#e0ffe0', '#30d070', { big: true }),
  '신성한 방벽': F('barrier', HOLY[0], HOLY[1], { big: true }), '신성 심판': F('nova', HOLY[0], HOLY[1], { big: true }), 성역: F('heal', HOLY[0], HOLY[1], { big: true, icon: '✚' }),
  '심판의 날': F('meteor', '#fffbe0', '#ffd24a', { big: true }), '천상의 은총': F('heal', '#ffffff', '#ffe28a', { big: true, icon: '🕊' }),
  // 시즌 2의 새 스킬 이름. 직업과 기술 유형에 맞는 모양을 사용한다.
  '회전 베기': F('spin', STEEL[0], '#75c5ea'), '피의 갈망': F('drain', BLOOD[0], BLOOD[1]),
  돌진: F('slash', '#ffe1a9', '#db8038'), '분노 폭발': F('nova', FIRE[0], FIRE[1], { big: true }),
  '대지 가르기': F('quake', '#f6dfb1', '#ad7838'), '투신 강림': F('aura', HOLY[0], '#ff743e'),
  '천지 붕괴': F('quake', '#fff0ad', '#f46b39', { big: true }),
  화염구: F('orb', FIRE[0], FIRE[1]), 번개: F('bolt', BOLT[0], '#70cfff'),
  '마나 보호막': F('barrier', ICE[0], ICE[1]), '얼음 창': F('shard', ICE[0], ICE[1]),
  '마력 증폭': F('aura', ARC[0], ARC[1]), '시간 정지': F('blizzard', '#dfedff', '#8176c8'),
  '원소 폭주': F('aura', '#ffe4a9', '#ad6cfa', { big: true }),
  '바람 걸음': F('aura', NATURE[0], '#54cec0'), 화살비: F('starfall', NATURE[0], '#54ae82'),
  저격: F('arrow', '#ffe7af', '#ff7749', { big: true }), '사냥꾼의 표식': F('seal', '#ffce88', '#f4745e'),
  '응급 처치': F('heal', '#dbffb0', '#50bf71'), '관통 사격': F('volley', '#e4ffc4', '#51ba84'),
  '천궁의 화살': F('skyArrow', '#eefbff', '#68b4ff', { big: true }),
  '폭풍 연사': F('aura', NATURE[0], '#5bb282', { big: true }),
  '심판의 빛': F('bolt', HOLY[0], HOLY[1]), '치유의 기도': F('heal', '#ddffdb', '#62d8a5'),
  '신성 보호막': F('barrier', HOLY[0], '#7cc8fc'), '성스러운 일격': F('slash', HOLY[0], HOLY[1]),
  '신성한 폭풍': F('nova', HOLY[0], HOLY[1]), '축복의 비': F('heal', '#f4ffe1', '#8bdba0', { big: true }),
  '정화의 불길': F('meteor', '#fff6c3', '#fca86a'), '수호 천사': F('barrier', '#ffffe3', '#9cbcfb', { big: true }),
  '천상의 심판': F('starfall', HOLY[0], HOLY[1], { big: true }), '대천사 강림': F('aura', HOLY[0], '#c9a2ff', { big: true }),
  '십자 가르기': F('slash', STEEL[0], '#e89d64'), '잿불의 반월': F('spin', FIRE[0], FIRE[1], { big: true }),
  '마력 바늘': F('shard', ARC[0], ARC[1]), '서리 고리': F('nova', ICE[0], ICE[1]),
  '쌍깃 화살': F('volley', NATURE[0], '#67b58d'), '순풍의 사격': F('volley', '#fff1b4', '#52bea0', { big: true }),
  '새벽빛 일격': F('slash', HOLY[0], HOLY[1]), '잔불의 성표': F('nova', '#fff6c3', '#e1875e'),
  '무쇠 결계': F('barrier', STEEL[0], STEEL[1]), '강철 맹세': F('barrier', STEEL[0], '#687c9f'),
  '거울 결계': F('barrier', ARC[0], ICE[1]), '달빛 구체': F('barrier', ICE[0], ARC[1]),
  '바람의 울타리': F('barrier', NATURE[0], '#59bb93'), '안개의 장막': F('barrier', ICE[0], '#58958f'),
  '작은 안식처': F('barrier', HOLY[0], HOLY[1]), '등불의 가호': F('heal', HOLY[0], NATURE[1]),
  '흑철 일몰': F('spin', FIRE[0], BLOOD[1], { big: true }), '성운 파열': F('nova', ARC[0], ARC[1], { big: true }),
  '한낮을 꿰는 화살': F('skyArrow', HOLY[0], '#e6b362', { big: true }), '여명의 합창': F('starfall', HOLY[0], HOLY[1], { big: true }),
  // 시즌 2 상점·직업 스킬 (이펙트 표가 비어 이름 짐작으로 나오던 48개)
  // 전사: 찌르기·십자·휩쓸기·땅울림을 나눠 서로 다르게 보인다.
  '철갑 찌르기': F('thrust', STEEL[0], '#8fb4d8'), '전열 절단': F('spin', '#fff4dc', '#ff9a4a'),
  '피를 머금은 검': F('drain', BLOOD[0], BLOOD[1]), '균열 베기': F('quake', '#f6dfb1', '#c06a2a'),
  중철검: F('cross', '#ffffff', '#7fa8d8', { big: true }), '방패 전진': F('thrust', '#e0f0ff', '#4a90d0', { icon: '🛡' }),
  '갑옷 쪼개기': F('hammer', '#eef3fa', '#ff7a3a', { icon: '💢' }), '핏빛 역공': F('cross', BLOOD[0], BLOOD[1], { big: true }),
  '자루 치기': F('slash', '#ffe1a9', '#c08040'), '무쇠 발걸음': F('aura', '#dfe8f5', '#7a8ca8', { icon: '🛡' }),
  '쓸어 베기': F('spin', '#fffbe0', '#ffcc3a'), '수비 반격': F('cross', '#e0f0ff', '#4a90d0', { icon: '🛡' }),
  // 마법사: 번개는 내리꽂기·그물·관통 광선, 불은 탄환·고리·낙인, 얼음은 파편·폭풍, 빙벽 장막은 방어막
  '잿불 탄환': F('orb', FIRE[0], FIRE[1]), '전류 그물': F('chain', BOLT[0], '#6ac8ff'),
  '서리 낙인': F('seal', ICE[0], ICE[1], { icon: '❄' }), '먹구름 소나기': F('bolt', '#e6ecff', '#6a7ad0', { big: true }),
  '뇌운 관통': F('beam', BOLT[0], '#70cfff', { big: true }), '빙벽 장막': F('barrier', ICE[0], ICE[1], { big: true, icon: '🧊' }),
  '벼락 각인': F('bolt', '#fffbb0', '#ffc030', { icon: '⚡' }), '태양 고리': F('nova', FIRE[0], '#ff7a1a', { big: true }),
  '얼음 파편': F('shard', ICE[0], ICE[1]), '잿불 낙인': F('seal', FIRE[0], FIRE[1], { icon: '🔥' }),
  '한기 폭발': F('blizzard', ICE[0], '#6ac0ff', { big: true }), '분광 파열': F('beam', '#ffffff', '#c070ff'),
  // 궁수: 한 발·연사·하늘에서 꽂기·화살비·독 구름
  갈대살: F('arrow', '#f0ffd0', '#9ad06a'), '부채꼴 사격': F('volley', '#fff2b0', '#ffb040'),
  가시촉: F('poison', NATURE[0], '#3a9a2a'), '수풀 일제사격': F('starfall', NATURE[0], '#3fae6a', { big: true }),
  '매의 급습': F('skyArrow', '#ffffff', '#ffb050', { big: true, icon: '🦅' }), '독깃 흩뿌리기': F('poison', '#e8ff9a', '#5aa020'),
  비켜쏘기: F('arrow', '#e8fff0', '#50c8a0'), '황혼 조준': F('arrow', '#ffd8a0', '#ff5a3a', { big: true, icon: '🎯' }),
  '갈대틈 사격': F('arrow', '#f0ffd0', '#7ab850'), '발목 꿰기': F('trap', '#f0e0c0', '#a07a3a'),
  '세 깃 연사': F('volley', '#fff1b4', '#ff9a40'), '수풀 매복': F('arrow', NATURE[0], '#2a9a5a', { big: true, icon: '🌿' }),
  // 성직자: 빛줄기·종소리 파문·성표·회복 고리
  '촛불 광선': F('beam', '#fff4c0', '#ffb040'), '종소리의 파문': F('bell', HOLY[0], HOLY[1], { big: true }),
  '봉헌의 인장': F('seal', HOLY[0], HOLY[1], { icon: '✚' }), '장미 성화': F('starfall', '#ffe0ea', '#ff6a90', { big: true }),
  '저녁 종의 심판': F('bell', '#fff0c0', '#e0902a', { big: true }), '수호의 종': F('heal', HOLY[0], '#7cc8fc', { icon: '🔔' }),
  '정결의 문장': F('seal', '#ffffff', '#9ad8ff', { icon: '✨' }), '여명의 등대': F('heal', '#fff8e0', '#ffc060', { big: true, icon: '☀' }),
  '제단의 불꽃': F('orb', '#fff6c3', '#ff9a40'), '고요한 기원': F('heal', '#f0fff0', '#8ad8c0', { icon: '🙏' }),
  '황금 향연': F('nova', HOLY[0], '#ffc020', { big: true }), '은빛 사면': F('heal', '#ffffff', '#b8c8e8', { big: true, icon: '✨' }),
  // 레이드 보스
  '심연 강타': F('slash', DARK[0], DARK[1], { big: true }), '공허의 숨결': F('breath', DARK[0], DARK[1], { big: true }), '심연의 표식': F('seal', '#ff9ab0', '#c01040'),
  '사도 소환': F('summon', DARK[0], DARK[1], { icon: '👁' }), '부식의 저주': F('poison', '#c0ff90', '#3a6a1a', { big: true }),
  '서리 강타': F('shard', ICE[0], ICE[1], { big: true }), 눈보라: F('blizzard', ICE[0], ICE[1], { big: true }), '얼음 감옥': F('shard', '#ffffff', '#8ad0ff', { big: true }),
  '흡혈 일격': F('drain', BLOOD[0], BLOOD[1], { big: true }), '핏빛 파도': F('breath', BLOOD[0], BLOOD[1], { big: true }), '박쥐 떼': F('summon', BLOOD[0], BLOOD[1], { icon: '🦇' }), 출혈: F('poison', BLOOD[0], BLOOD[1], { big: true }),
};

export function fxFor(skill: string, boss: boolean): FxSpec {
  return BY_NAME[skill] ?? (boss ? F('dark', DARK[0], DARK[1], { big: true }) : guess(skill));
}
/** 표에 없는 스킬은 이름으로 대충 */
function guess(s: string): FxSpec {
  if (/화살|사격|궁|샷/.test(s)) return F('arrow', '#fff2b0', '#ffd95e');
  if (/불|화염|파이어/.test(s)) return F('orb', FIRE[0], FIRE[1]);
  if (/얼음|서리|빙/.test(s)) return F('shard', ICE[0], ICE[1]);
  if (/번개|썬더/.test(s)) return F('bolt', BOLT[0], BOLT[1]);
  if (/치유|회복|힐/.test(s)) return F('heal', '#d0ffd0', '#4ae07a');
  if (/빛|성|신/.test(s)) return F('orb', HOLY[0], HOLY[1]);
  return F('slash', STEEL[0], STEEL[1]);
}
/** 이펙트 종류별 기본 (투사체 계열인지, 범위 연출을 한 번에 하는지) */
export const AREA: Partial<Record<FxStyle, true>> = { spin: true, quake: true, bolt: true, chain: true, meteor: true, starfall: true, nova: true, breath: true, blizzard: true, bell: true };
export const SELF: Partial<Record<FxStyle, true>> = { aura: true, barrier: true, summon: true, taunt: true };
