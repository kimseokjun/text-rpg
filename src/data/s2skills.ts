/**
 * 시즌 2 스킬: 직업마다 액티브 10개 + 패시브 5개, 전직은 갈래 없이 한 줄.
 * 액티브는 6개를 골라 장착한다 (SKILL_SLOTS, 프리셋 3개). MP 대신 쿨타임으로 쓴다 (데이터 cd는 cdSec로 초로 바꾼다). 기획서 「스킬 (시즌 2 새로 짬)」.
 * 숫자는 src/cli/solosim.ts로 직업 간 차이가 ±10%p 안이 되게 맞춘다.
 */
import type { BaseJob, JobId, Modifier, SkillDef } from '../core/types';
import type { PassiveUnlock, SkillUnlock } from './jobs';

export const SKILL_SLOT_LEVELS = [1, 5, 10, 20, 35, 50] as const;
export const SKILL_SLOTS = SKILL_SLOT_LEVELS.length;
/** 스킬 프리셋 수 */
export const SKILL_PRESETS = 3;
/** 시즌 2 화면의 실제 쿨타임(초). 데이터의 cd 숫자에서 바꾼다: cd 2 = 5초.
 *  시즌 2 전투는 쿨타임(초) 기반 실시간이라 설명·문구에 턴 수를 쓰지 않는다 (AGENTS.md). */
export const cdSec = (cd = 0) => (cd ? cd * 2 + 1 : 0);
/** 버프·디버프·독·화상·도발 지속(데이터 turns) 1이 실시간 사냥에서 몇 초인지 (= RT.round) */
export const TURN_SEC = 1.5;

const pct = (key: Modifier['key'], value: number, extra: Partial<Modifier> = {}): Modifier => ({ key, kind: 'pct', value, ...extra });
const flat = (key: Modifier['key'], value: number, extra: Partial<Modifier> = {}): Modifier => ({ key, kind: 'flat', value, ...extra });

/** 스킬 종류 (화면 표시·필터용) */
export type SkillKind = 'atk' | 'surv' | 'buff' | 'party';
export const SKILL_KIND_NAME: Record<SkillKind, string> = { atk: '공격', surv: '생존', buff: '강화', party: '파티' };

type Def = SkillDef & { kind: SkillKind };
const sk = (d: Def) => d;

export const S2_SKILLS: Record<string, Def> = {
  // ── 전사: 근접 난타 + 흡혈 ──
  w_bash: sk({ id: 'w_bash', name: '강타', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk', power: 1.8, target: 'single' }] }),
  w_whirl: sk({ id: 'w_whirl', name: '회전 베기', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.0, target: 'all' }], defaultCondition: { type: 'enemyCount', min: 2 } }),
  w_bloodlust: sk({ id: 'w_bloodlust', name: '피의 갈망', kind: 'surv', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.6, target: 'single', lifestealPct: 50 }] }),
  w_charge: sk({ id: 'w_charge', name: '돌진', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 1.5, target: 'single', status: { type: 'stun', turns: 1, chance: 50 } }] }),
  w_fury: sk({ id: 'w_fury', name: '분노 폭발', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 2.6, target: 'single' }] }),
  w_warcry: sk({ id: 'w_warcry', name: '전쟁의 함성', kind: 'party', mp: 0, cd: 7, effects: [{ type: 'buff', target: 'party', mods: [pct('atk', 25)], turns: 3 }], defaultCondition: { type: 'notActive' } }),
  w_ironwall: sk({ id: 'w_ironwall', name: '철벽', kind: 'surv', mp: 0, cd: 6, effects: [{ type: 'taunt', turns: 2 }, { type: 'buff', target: 'self', mods: [pct('dmgTaken', -50)], turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 50 } }),
  w_quake: sk({ id: 'w_quake', name: '대지 가르기', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 1.6, target: 'all' }, { type: 'debuff', target: 'all', mods: [pct('def', -20)], turns: 3 }] }),
  w_godmode: sk({ id: 'w_godmode', name: '투신 강림', kind: 'buff', mp: 0, cd: 8, effects: [{ type: 'buff', target: 'self', mods: [pct('atk', 20)], turns: 4, flag: 'extraHit' }], defaultCondition: { type: 'notActive' } }),
  w_cataclysm: sk({ id: 'w_cataclysm', name: '천지 붕괴', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk', power: 3.4, target: 'all' }] }),

  // ── 마법사: 광역 폭딜 + 마나 보호막 ──
  m_fireball: sk({ id: 'm_fireball', name: '화염구', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'mag', power: 1.6, target: 'single', status: { type: 'burn', turns: 3, chance: 60 } }] }),
  m_bolt: sk({ id: 'm_bolt', name: '번개', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'mag', power: 0.8, target: 'single', hits: 3 }] }),
  m_manashield: sk({ id: 'm_manashield', name: '마나 보호막', kind: 'surv', mp: 0, cd: 6, effects: [{ type: 'buff', target: 'self', mods: [], turns: 3, flag: 'manaShield' }], defaultCondition: { type: 'notActive' } }),
  m_icespear: sk({ id: 'm_icespear', name: '얼음 창', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'mag', power: 1.8, target: 'single' }, { type: 'debuff', target: 'single', mods: [pct('agi', -30)], turns: 2 }] }),
  m_meteor: sk({ id: 'm_meteor', name: '메테오', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'mag', power: 2.0, target: 'all' }] }),
  m_amplify: sk({ id: 'm_amplify', name: '마력 증폭', kind: 'party', mp: 0, cd: 7, effects: [{ type: 'buff', target: 'party', mods: [pct('mag', 25)], turns: 3 }], defaultCondition: { type: 'notActive' } }),
  m_timestop: sk({ id: 'm_timestop', name: '시간 정지', kind: 'surv', mp: 0, cd: 8, effects: [{ type: 'debuff', target: 'all', mods: [], turns: 1, status: { type: 'stun', turns: 1, chance: 70 } }] }),
  m_chain: sk({ id: 'm_chain', name: '연쇄 번개', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'mag', power: 1.7, target: 'all' }] }),
  m_starfall: sk({ id: 'm_starfall', name: '별의 낙하', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'mag', power: 3.6, target: 'all' }] }),
  m_overload: sk({ id: 'm_overload', name: '원소 폭주', kind: 'buff', mp: 0, cd: 8, effects: [{ type: 'buff', target: 'self', mods: [pct('skillDmg', 40), pct('mag', 15)], turns: 3 }], defaultCondition: { type: 'notActive' } }),

  // ── 궁수: 빠른 연사 + 회피 ──
  a_rapid: sk({ id: 'a_rapid', name: '연사', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk', power: 0.7, target: 'single', hits: 3 }] }),
  a_poison: sk({ id: 'a_poison', name: '독화살', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.2, target: 'single', status: { type: 'poison', turns: 3, chance: 80 } }] }),
  a_windwalk: sk({ id: 'a_windwalk', name: '바람 걸음', kind: 'surv', mp: 0, cd: 6, effects: [{ type: 'buff', target: 'self', mods: [flat('evade', 30)], turns: 3 }], defaultCondition: { type: 'notActive' } }),
  a_rain: sk({ id: 'a_rain', name: '화살비', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.1, target: 'all' }], defaultCondition: { type: 'enemyCount', min: 2 } }),
  a_snipe: sk({ id: 'a_snipe', name: '저격', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 2.8, target: 'single', guaranteedCrit: true }] }),
  a_mark: sk({ id: 'a_mark', name: '사냥꾼의 표식', kind: 'party', mp: 0, cd: 6, effects: [{ type: 'debuff', target: 'single', mods: [pct('dmgTaken', 25)], turns: 3 }], defaultCondition: { type: 'notActive' } }),
  a_firstaid: sk({ id: 'a_firstaid', name: '응급 처치', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'heal', target: 'lowestAlly', pctMaxHp: 30 }], defaultCondition: { type: 'selfHpBelow', pct: 50 } }),
  a_pierce: sk({ id: 'a_pierce', name: '관통 사격', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 1.6, target: 'all' }] }),
  a_heaven: sk({ id: 'a_heaven', name: '천궁의 화살', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk', power: 5.0, target: 'single', critBonus: 30 }] }),
  a_storm: sk({ id: 'a_storm', name: '폭풍 연사', kind: 'buff', mp: 0, cd: 8, effects: [{ type: 'buff', target: 'self', mods: [pct('atk', 15)], turns: 3, flag: 'extraHit' }], defaultCondition: { type: 'notActive' } }),

  // ── 성직자 → 성기사: 신성 공격 + 자힐·보호막 ──
  p_judge: sk({ id: 'p_judge', name: '심판의 빛', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.4, target: 'single', undeadBonus: 0.8 }] }),
  p_heal: sk({ id: 'p_heal', name: '치유의 기도', kind: 'party', mp: 0, cd: 5, effects: [{ type: 'heal', target: 'party', pctMaxHp: 18 }], defaultCondition: { type: 'allyHpBelow', pct: 60 } }),
  p_shield: sk({ id: 'p_shield', name: '신성 보호막', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'shield', target: 'party', pctMaxHp: 18, turns: 3 }], defaultCondition: { type: 'allyHpBelow', pct: 80 } }),
  p_smite: sk({ id: 'p_smite', name: '성스러운 일격', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.6, target: 'single', lifestealPct: 20 }] }),
  p_storm: sk({ id: 'p_storm', name: '신성한 폭풍', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.5, target: 'all', undeadBonus: 0.5 }] }),
  p_rain: sk({ id: 'p_rain', name: '축복의 비', kind: 'party', mp: 0, cd: 6, effects: [{ type: 'heal', target: 'party', pctMaxHp: 10 }, { type: 'buff', target: 'party', mods: [pct('dmgTaken', -10)], turns: 3 }], defaultCondition: { type: 'allyHpBelow', pct: 70 } }),
  p_purge: sk({ id: 'p_purge', name: '정화의 불길', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'cleanse', pctMaxHp: 10 }, { type: 'damage', scale: 'atk+mag', power: 1.6, target: 'all' }] }),
  p_angel: sk({ id: 'p_angel', name: '수호 천사', kind: 'party', mp: 0, cd: 8, effects: [{ type: 'shield', target: 'party', pctMaxHp: 25, turns: 3 }], defaultCondition: { type: 'allyHpBelow', pct: 50 } }),
  p_heaven: sk({ id: 'p_heaven', name: '천상의 심판', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk+mag', power: 3.4, target: 'all', undeadBonus: 0.5 }] }),
  p_archangel: sk({ id: 'p_archangel', name: '대천사 강림', kind: 'buff', mp: 0, cd: 8, effects: [{ type: 'buff', target: 'self', mods: [pct('atk', 50), pct('mag', 50), pct('healPower', 50)], turns: 4 }], defaultCondition: { type: 'notActive' } }),
  // 소환 전용 액티브. 전직으로 얻는 기본 슬롯과 같은 전투 규칙을 사용한다.
  w_crossCut: sk({ id: 'w_crossCut', name: '십자 가르기', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.05, hits: 2, target: 'single' }] }),
  w_emberArc: sk({ id: 'w_emberArc', name: '잿불의 반월', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 1.9, target: 'all' }] }),
  m_arcNeedle: sk({ id: 'm_arcNeedle', name: '마력 바늘', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'mag', power: 1.0, hits: 2, target: 'single' }] }),
  m_frostRing: sk({ id: 'm_frostRing', name: '서리 고리', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'mag', power: 1.9, target: 'all' }] }),
  a_twinShot: sk({ id: 'a_twinShot', name: '쌍깃 화살', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.05, hits: 2, target: 'single' }] }),
  a_tailwind: sk({ id: 'a_tailwind', name: '순풍의 사격', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 1.9, target: 'all' }] }),
  p_dawnStrike: sk({ id: 'p_dawnStrike', name: '새벽빛 일격', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.9, target: 'single' }] }),
  p_beacon: sk({ id: 'p_beacon', name: '잔불의 성표', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.85, target: 'all' }] }),


  // 시즌 2 수집 확장 카드
  w_ironThrust: sk({ id: 'w_ironThrust', name: '철갑 찌르기', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk', power: 1.55, target: 'single' }] }),
  w_cleave: sk({ id: 'w_cleave', name: '전열 절단', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.2, target: 'all' }] }),
  w_drinkingBlade: sk({ id: 'w_drinkingBlade', name: '피를 머금은 검', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 1.6, target: 'single', lifestealPct: 35 }] }),
  w_rampart: sk({ id: 'w_rampart', name: '무쇠 결계', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 20, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  w_faultline: sk({ id: 'w_faultline', name: '균열 베기', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 1.55, target: 'all' }] }),
  w_heavyCleave: sk({ id: 'w_heavyCleave', name: '중철검', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 2.25, target: 'single', critBonus: 20 }] }),
  w_ironOath: sk({ id: 'w_ironOath', name: '강철 맹세', kind: 'surv', mp: 0, cd: 7, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 28, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  w_blackSun: sk({ id: 'w_blackSun', name: '흑철 일몰', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk', power: 3.15, target: 'all' }] }),
  m_ember: sk({ id: 'm_ember', name: '잿불 탄환', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'mag', power: 1.55, target: 'single' }] }),
  m_sparkNet: sk({ id: 'm_sparkNet', name: '전류 그물', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'mag', power: 1.15, target: 'all' }] }),
  m_frostbrand: sk({ id: 'm_frostbrand', name: '서리 낙인', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'mag', power: 1.65, target: 'single', status: { type: 'burn', turns: 2, chance: 50 } }] }),
  m_mirrorWard: sk({ id: 'm_mirrorWard', name: '거울 결계', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 21, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  m_inkStorm: sk({ id: 'm_inkStorm', name: '먹구름 소나기', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'mag', power: 1.55, target: 'all' }] }),
  m_thunderhead: sk({ id: 'm_thunderhead', name: '뇌운 관통', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'mag', power: 2.15, target: 'single', critBonus: 20 }] }),
  m_moonGlobe: sk({ id: 'm_moonGlobe', name: '달빛 구체', kind: 'surv', mp: 0, cd: 7, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 27, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  m_astralRift: sk({ id: 'm_astralRift', name: '성운 파열', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'mag', power: 3.1, target: 'all' }] }),
  a_reedArrow: sk({ id: 'a_reedArrow', name: '갈대살', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk', power: 1.5, target: 'single' }] }),
  a_fanShot: sk({ id: 'a_fanShot', name: '부채꼴 사격', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk', power: 1.15, target: 'all' }] }),
  a_thornShot: sk({ id: 'a_thornShot', name: '가시촉', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk', power: 1.6, target: 'single', status: { type: 'poison', turns: 2, chance: 55 } }] }),
  a_windWard: sk({ id: 'a_windWard', name: '바람의 울타리', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 19, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  a_brushVolley: sk({ id: 'a_brushVolley', name: '수풀 일제사격', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 1.5, target: 'all' }] }),
  a_hawkDive: sk({ id: 'a_hawkDive', name: '매의 급습', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk', power: 2.15, target: 'single', critBonus: 20 }] }),
  a_mistCloak: sk({ id: 'a_mistCloak', name: '안개의 장막', kind: 'surv', mp: 0, cd: 7, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 25, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  a_noonPiercer: sk({ id: 'a_noonPiercer', name: '한낮을 꿰는 화살', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk', power: 3.2, target: 'all' }] }),
  p_candleRay: sk({ id: 'p_candleRay', name: '촛불 광선', kind: 'atk', mp: 0, cd: 2, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.5, target: 'single' }] }),
  p_bellWave: sk({ id: 'p_bellWave', name: '종소리의 파문', kind: 'atk', mp: 0, cd: 3, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.15, target: 'all' }] }),
  p_votiveSeal: sk({ id: 'p_votiveSeal', name: '봉헌의 인장', kind: 'atk', mp: 0, cd: 4, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.55, target: 'single', undeadBonus: 0.45 }] }),
  p_sanctuary: sk({ id: 'p_sanctuary', name: '작은 안식처', kind: 'surv', mp: 0, cd: 5, effects: [{ type: 'shield', target: 'lowestAlly', pctMaxHp: 20, turns: 2 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  p_roseFire: sk({ id: 'p_roseFire', name: '장미 성화', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk+mag', power: 1.5, target: 'all' }] }),
  p_vespers: sk({ id: 'p_vespers', name: '저녁 종의 심판', kind: 'atk', mp: 0, cd: 5, effects: [{ type: 'damage', scale: 'atk+mag', power: 2.2, target: 'single', critBonus: 20 }] }),
  p_lanternWard: sk({ id: 'p_lanternWard', name: '등불의 가호', kind: 'surv', mp: 0, cd: 7, effects: [{ type: 'heal', target: 'lowestAlly', pctMaxHp: 28 }], defaultCondition: { type: 'selfHpBelow', pct: 65 } }),
  p_dawnChorus: sk({ id: 'p_dawnChorus', name: '여명의 합창', kind: 'atk', mp: 0, cd: 7, effects: [{ type: 'damage', scale: 'atk+mag', power: 3.1, target: 'all' }] }),
  // 기본 직업 소환 전용. 후반 스킬보다 짧은 효과나 낮은 피해로 역할을 구분한다.
  w_guardRush: sk({ id: 'w_guardRush', name: '방패 전진', kind: 'surv', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 1.15, target: 'single' }, { type: 'shield', target: 'lowestAlly', pctMaxHp: 12, turns: 2 }] }),
  w_armorSplit: sk({ id: 'w_armorSplit', name: '갑옷 쪼개기', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 1.9, target: 'single' }, { type: 'debuff', target: 'single', mods: [pct('def', -15)], turns: 2 }] }),
  w_crimsonReprisal: sk({ id: 'w_crimsonReprisal', name: '핏빛 역공', kind: 'surv', mp: 0, cd: 6,
    effects: [{ type: 'damage', scale: 'atk', power: 2.55, target: 'single', lifestealPct: 35 }],
    defaultCondition: { type: 'selfHpBelow', pct: 70 } }),

  m_glacierVeil: sk({ id: 'm_glacierVeil', name: '빙벽 장막', kind: 'surv', mp: 0, cd: 4,
    effects: [{ type: 'shield', target: 'party', pctMaxHp: 14, turns: 2 }],
    defaultCondition: { type: 'selfHpBelow', pct: 75 } }),
  m_thunderBrand: sk({ id: 'm_thunderBrand', name: '벼락 각인', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'mag', power: 1.9, target: 'single', status: { type: 'stun', chance: 35, turns: 1 } }] }),
  m_solarHalo: sk({ id: 'm_solarHalo', name: '태양 고리', kind: 'atk', mp: 0, cd: 6,
    effects: [{ type: 'damage', scale: 'mag', power: 1.75, target: 'all', status: { type: 'burn', chance: 55, turns: 2 } }],
    defaultCondition: { type: 'enemyCount', min: 2 } }),

  a_venomVolley: sk({ id: 'a_venomVolley', name: '독깃 흩뿌리기', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 0.85, target: 'all', status: { type: 'poison', chance: 55, turns: 2 } }],
    defaultCondition: { type: 'enemyCount', min: 2 } }),
  a_evasiveShot: sk({ id: 'a_evasiveShot', name: '비켜쏘기', kind: 'surv', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 1.55, target: 'single' }, { type: 'buff', target: 'self', mods: [flat('evade', 12)], turns: 2 }] }),
  a_duskFinisher: sk({ id: 'a_duskFinisher', name: '황혼 조준', kind: 'atk', mp: 0, cd: 6,
    effects: [{ type: 'damage', scale: 'atk', power: 2.85, target: 'single', guaranteedCrit: true }] }),

  p_wardChime: sk({ id: 'p_wardChime', name: '수호의 종', kind: 'party', mp: 0, cd: 4,
    effects: [{ type: 'heal', target: 'lowestAlly', pctMaxHp: 14 }, { type: 'shield', target: 'lowestAlly', pctMaxHp: 9, turns: 2 }],
    defaultCondition: { type: 'allyHpBelow', pct: 65 } }),
  p_purifyingSeal: sk({ id: 'p_purifyingSeal', name: '정결의 문장', kind: 'surv', mp: 0, cd: 5,
    effects: [{ type: 'cleanse', pctMaxHp: 8 }, { type: 'damage', scale: 'atk+mag', power: 1.7, target: 'single' }] }),
  p_dawnLantern: sk({ id: 'p_dawnLantern', name: '여명의 등대', kind: 'party', mp: 0, cd: 7,
    effects: [{ type: 'heal', target: 'party', pctMaxHp: 17 }, { type: 'shield', target: 'party', pctMaxHp: 15, turns: 2 }],
    defaultCondition: { type: 'allyHpBelow', pct: 60 } }),
  // 기본 직업 소환 확장
  w_haftStrike: sk({ id: 'w_haftStrike', name: '자루 치기', kind: 'atk', mp: 0, cd: 2,
    effects: [{ type: 'damage', scale: 'atk', power: 1.45, target: 'single' }] }),
  w_ironStep: sk({ id: 'w_ironStep', name: '무쇠 발걸음', kind: 'surv', mp: 0, cd: 4,
    effects: [{ type: 'buff', target: 'self', mods: [pct('def', 22)], turns: 2 }] }),
  w_reapingTurn: sk({ id: 'w_reapingTurn', name: '쓸어 베기', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 1.35, target: 'all' }], defaultCondition: { type: 'enemyCount', min: 2 } }),
  w_shieldCounter: sk({ id: 'w_shieldCounter', name: '수비 반격', kind: 'surv', mp: 0, cd: 6,
    effects: [{ type: 'shield', target: 'party', pctMaxHp: 17, turns: 2 }, { type: 'damage', scale: 'atk', power: 1.8, target: 'single' }],
    defaultCondition: { type: 'selfHpBelow', pct: 70 } }),

  m_iceChip: sk({ id: 'm_iceChip', name: '얼음 파편', kind: 'atk', mp: 0, cd: 2,
    effects: [{ type: 'damage', scale: 'mag', power: 1.4, target: 'single' }, { type: 'debuff', target: 'single', mods: [pct('agi', -10)], turns: 2 }] }),
  m_cinderMark: sk({ id: 'm_cinderMark', name: '잿불 낙인', kind: 'atk', mp: 0, cd: 3,
    effects: [{ type: 'damage', scale: 'mag', power: 1.6, target: 'single', status: { type: 'burn', chance: 55, turns: 2 } }] }),
  m_frostBurst: sk({ id: 'm_frostBurst', name: '한기 폭발', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'mag', power: 1.25, target: 'all' }, { type: 'debuff', target: 'all', mods: [pct('agi', -12)], turns: 2 }],
    defaultCondition: { type: 'enemyCount', min: 2 } }),
  m_prismBurst: sk({ id: 'm_prismBurst', name: '분광 파열', kind: 'atk', mp: 0, cd: 5,
    effects: [{ type: 'debuff', target: 'single', mods: [pct('res', -12)], turns: 2 }, { type: 'damage', scale: 'mag', power: 2.05, target: 'single' }] }),

  a_reedFeint: sk({ id: 'a_reedFeint', name: '갈대틈 사격', kind: 'atk', mp: 0, cd: 2,
    effects: [{ type: 'damage', scale: 'atk', power: 1.45, target: 'single' }] }),
  a_barbedPin: sk({ id: 'a_barbedPin', name: '발목 꿰기', kind: 'atk', mp: 0, cd: 3,
    effects: [{ type: 'damage', scale: 'atk', power: 1.5, target: 'single' }, { type: 'debuff', target: 'single', mods: [pct('agi', -20)], turns: 2 }] }),
  a_threeFeathers: sk({ id: 'a_threeFeathers', name: '세 깃 연사', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk', power: 0.74, hits: 3, target: 'single' }] }),
  a_brushAmbush: sk({ id: 'a_brushAmbush', name: '수풀 매복', kind: 'surv', mp: 0, cd: 5,
    effects: [{ type: 'damage', scale: 'atk', power: 2.0, target: 'single' }, { type: 'buff', target: 'self', mods: [flat('evade', 16)], turns: 2 }] }),

  p_altarSpark: sk({ id: 'p_altarSpark', name: '제단의 불꽃', kind: 'atk', mp: 0, cd: 2,
    effects: [{ type: 'damage', scale: 'atk+mag', power: 1.42, target: 'single' }] }),
  p_softPrayer: sk({ id: 'p_softPrayer', name: '고요한 기원', kind: 'party', mp: 0, cd: 4,
    effects: [{ type: 'heal', target: 'lowestAlly', pctMaxHp: 18 }], defaultCondition: { type: 'allyHpBelow', pct: 65 } }),
  p_goldIncense: sk({ id: 'p_goldIncense', name: '황금 향연', kind: 'atk', mp: 0, cd: 4,
    effects: [{ type: 'damage', scale: 'atk+mag', power: 1.2, target: 'all', undeadBonus: 0.45 }], defaultCondition: { type: 'enemyCount', min: 2 } }),
  p_silverAbsolution: sk({ id: 'p_silverAbsolution', name: '은빛 사면', kind: 'party', mp: 0, cd: 6,
    effects: [{ type: 'cleanse', pctMaxHp: 12 }, { type: 'shield', target: 'party', pctMaxHp: 15, turns: 2 }],
    defaultCondition: { type: 'allyHpBelow', pct: 70 } }),
};

/** 차수별로 열리는 레벨: 액티브 2개, 패시브 1개 */
const ACT_LV: Record<1 | 2 | 3 | 4 | 5, [number, number]> = { 1: [1, 5], 2: [20, 30], 3: [50, 60], 4: [70, 80], 5: [90, 95] };
const PAS_LV: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 10, 2: 25, 3: 55, 4: 75, 5: 95 };

interface Line {
  /** 스탯 성향 (HP MP 공 마 방 저 민 치, S·A·B·C·D) — 네 직업 모두 딜러 기준 */
  apt: string;
  /** 직업 밸런스 배율, 차수(1~5차)별 (공·마·HP·방·저에 곱함). s2tune.ts job 으로 맞춘다 */
  bal: number[];
  /** 보스 세기 보정, 차수별 (혼자 보스전에서 보스 HP·공격에 곱함). s2tune.ts boss 로 맞춘다 */
  bossBal?: number[];
  /** 1~5차 직업 id */
  chain: [JobId, JobId, JobId, JobId, JobId];
  names: [string, string, string, string, string];
  descs: [string, string, string, string, string];
  /** 차수별 액티브 2개씩 */
  acts: [string, string][];
  /** 차수별 패시브 1개씩 */
  pas: Omit<PassiveUnlock, 'level'>[];
}

export const S2_LINES: Record<BaseJob, Line> = {
  warrior: {
    apt: 'A C S D B C C B', bal: [0.87, 1.01, 0.85, 1.31, 1.54], bossBal: [0.98, 1.03, 0.99, 1.16, 1.13],
    chain: ['warrior', 'berserker', 'slaughterer', 'warlord', 'bloodGod'],
    names: ['전사', '검투사', '검성', '전쟁군주', '투신'],
    descs: [
      '근접에서 적을 두들기고, 벤 만큼 피를 빨아 버틴다.',
      '피의 갈망으로 베면서 회복하는 근접 투사.',
      '분노를 칼끝에 실어 한 방을 노리는 검의 달인.',
      '철벽으로 버티고 대지를 갈라 적 전체를 무너뜨린다.',
      '신이 된 전사. 강림하면 두 번씩 벤다.',
    ],
    acts: [['w_bash', 'w_whirl'], ['w_bloodlust', 'w_charge'], ['w_fury', 'w_warcry'], ['w_ironwall', 'w_quake'], ['w_godmode', 'w_cataclysm']],
    pas: [
      { name: '근성', desc: 'HP 30% 이하일 때 받는 피해 -20%', mods: [pct('dmgTaken', -20, { when: 'selfHpBelow30' })] },
      { name: '연속 베기', desc: '일반 공격 피해 +25%', mods: [pct('normalDmg', 25)] },
      { name: '불굴', desc: '쓰러질 공격을 1회 HP 1로 버팀', passive: 'endure' },
      { name: '피의 순환', desc: '최대 HP +15%', mods: [pct('hp', 15)] },
      { name: '전장의 주인', desc: '잃은 HP 비율만큼 공격력 상승 (최대 +50%)', passive: 'berserkScale' },
    ],
  },
  mage: {
    apt: 'B S D S C B B B', bal: [0.83, 0.99, 1.01, 1.06, 1.77], bossBal: [1.03, 0.96, 0.91, 0.91, 0.97],
    chain: ['mage', 'elementalist', 'archmage', 'sage', 'starSage'],
    names: ['마법사', '원소술사', '대마법사', '현자', '성좌의 마도사'],
    descs: [
      '불과 번개로 적을 태운다. 몸은 약하지만 화력이 강하다.',
      '마나 보호막으로 버티며 얼음으로 적을 느리게 만든다.',
      '메테오로 적 전체를 쓸어버리는 광역 화력의 정점.',
      '시간을 멈추고 번개를 잇는 이치의 마법사.',
      '별을 떨어뜨리는 마도사. 폭주하면 MP 없이 마법을 퍼붓는다.',
    ],
    acts: [['m_fireball', 'm_bolt'], ['m_manashield', 'm_icespear'], ['m_meteor', 'm_amplify'], ['m_timestop', 'm_chain'], ['m_starfall', 'm_overload']],
    pas: [
      { name: '마나 순환', desc: '마나 보호막이 쓰는 MP가 1.5초마다 3%씩 차오름', passive: 'manaRegen3' },
      { name: '원소 공명', desc: '스킬 피해 +15%, 최대 HP +25%', mods: [pct('skillDmg', 15), pct('hp', 25)] },
      { name: '영혼 수확', desc: '적 처치 시 MP 10% 회복', passive: 'soulHarvest' },
      { name: '마나 갑주', desc: '방어·마법 저항 +40%, 최대 HP +15%', mods: [pct('def', 40), pct('res', 40), pct('hp', 15)] },
      { name: '대마도', desc: '스킬 피해 +25%', mods: [pct('skillDmg', 25)] },
    ],
  },
  archer: {
    apt: 'B C S D C C S A', bal: [0.82, 1.27, 1.11, 0.55, 0.99], bossBal: [0.92, 1.01, 1.13, 1.07, 1.06],
    chain: ['archer', 'ranger', 'sharpshooter', 'windArcher', 'godslayer'],
    names: ['궁수', '레인저', '저격수', '바람의 사수', '천궁'],
    descs: [
      '빠른 연사와 독화살로 적을 하나씩 끊어낸다.',
      '바람처럼 피하며 화살비를 쏟는 사수.',
      '표식을 새기고 급소를 꿰뚫는 저격수.',
      '응급 처치로 버티며 적진을 관통하는 바람의 사수.',
      '하늘을 가르는 화살. 보스를 잡기 위해 태어났다.',
    ],
    acts: [['a_rapid', 'a_poison'], ['a_windwalk', 'a_rain'], ['a_snipe', 'a_mark'], ['a_firstaid', 'a_pierce'], ['a_heaven', 'a_storm']],
    pas: [
      { name: '집중', desc: '치명타 확률 +10%p', mods: [flat('crit', 10)] },
      { name: '바람의 가호', desc: '회피 +10%p', mods: [flat('evade', 10)] },
      { name: '약점 포착', desc: '치명타 피해 +30%p', mods: [flat('critDmg', 0.3)] },
      { name: '사냥 본능', desc: '보스·엘리트에게 주는 피해 +15%, 최대 HP +20%', mods: [pct('bossDmg', 15), pct('hp', 20)] },
      { name: '천궁', desc: '공격할 때마다 첫 타 치명타 확정', passive: 'skyBow' },
    ],
  },
  priest: {
    apt: 'A A A A B B C C', bal: [0.89, 0.89, 0.76, 0.99, 1.31], bossBal: [1.49, 1.01, 1.02, 0.97, 0.94],
    chain: ['priest', 'paladin', 'crusader', 'templar', 'avatar'],
    names: ['성직자', '성기사', '성전사', '심판관', '대천사'],
    descs: [
      '신성한 빛으로 적을 치고 스스로를 치유한다.',
      '보호막을 두르고 벤 만큼 회복하는 성기사.',
      '신성한 폭풍으로 적 전체를 정화하는 성전사.',
      '불길로 해로운 기운을 태우고 수호 천사를 부른다.',
      '하늘의 심판을 내리는 대천사. 쓰러져도 다시 일어선다.',
    ],
    acts: [['p_judge', 'p_heal'], ['p_shield', 'p_smite'], ['p_storm', 'p_rain'], ['p_purge', 'p_angel'], ['p_heaven', 'p_archangel']],
    pas: [
      { name: '신앙', desc: '회복량 +15%', mods: [pct('healPower', 15)] },
      { name: '빛의 갑옷', desc: '받는 마법 피해 -15%', mods: [pct('magTaken', -15)] },
      { name: '응징', desc: '받은 피해 30% 반사', passive: 'reflect30' },
      { name: '성역', desc: '층 클리어 회복 +20%p', mods: [flat('floorRegen', 20)] },
      { name: '신의 대리인', desc: '탐험당 1회 쓰러질 때 HP 30%로 일어섬', passive: 'immortalWill' },
    ],
  },
};

/** 직업 차수(1~5)까지 열린 스킬·패시브 (누적) */
export function lineUnlocks(base: BaseJob, tier: 1 | 2 | 3 | 4 | 5): { skills: SkillUnlock[]; passives: PassiveUnlock[] } {
  const L = S2_LINES[base];
  const skills: SkillUnlock[] = [], passives: PassiveUnlock[] = [];
  for (let t = 1 as 1 | 2 | 3 | 4 | 5; t <= tier; t = (t + 1) as 1 | 2 | 3 | 4 | 5) {
    const [a, b] = L.acts[t - 1];
    skills.push({ level: ACT_LV[t][0], skillId: a }, { level: ACT_LV[t][1], skillId: b });
    passives.push({ level: PAS_LV[t], ...L.pas[t - 1] });
    if (t === 5) break;
  }
  return { skills, passives };
}

/** 기본으로 장착할 4개를 고르는 우선순위 (생존 1개 + 강한 공격 위주) */
export const S2_PRIORITY = [
  'p_angel', 'p_heal', 'p_rain', 'p_shield', 'a_firstaid', 'w_ironwall', 'm_manashield', 'a_windwalk',
  'w_godmode', 'a_storm', 'm_overload', 'p_archangel', 'w_warcry', 'm_amplify', 'a_mark',
  'w_cataclysm', 'm_starfall', 'a_heaven', 'p_heaven', 'm_timestop',
  'w_quake', 'm_chain', 'a_pierce', 'p_purge', 'm_meteor', 'p_storm', 'a_snipe', 'w_fury',
  'w_bloodlust', 'p_smite', 'a_rain', 'm_icespear', 'w_charge', 'w_whirl',
  'a_rapid', 'm_bolt', 'a_poison', 'm_fireball', 'p_judge', 'w_bash',
];
