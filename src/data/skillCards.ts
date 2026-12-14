import type { BaseJob, Grade, Modifier } from '../core/types';
import { lineUnlocks, S2_SKILLS } from './s2skills';

export const SKILL_CARD_ODDS: Record<Grade, number> = { 1: 55, 2: 28, 3: 12, 4: 4, 5: 1 };
export const LEGEND_DRAW_LIMIT = 50;
export const SKILL_GRADES: readonly Grade[] = [1, 2, 3, 4, 5];
export const PCT_PASSIVE_PER_LEVEL = 0.05;

interface CardBase {
  id: string;
  name: string;
  grade: Grade;
  tier: Grade;
  level: number;
  icon: string;
}
export type SkillCard = CardBase & (
  { kind: 'active' } | { kind: 'passive'; stat: Modifier['key']; value: number; label: string }
);

const extras: Record<BaseJob, [string, string]> = {
  warrior: ['w_crossCut', 'w_emberArc'],
  mage: ['m_arcNeedle', 'm_frostRing'],
  archer: ['a_twinShot', 'a_tailwind'],
  priest: ['p_dawnStrike', 'p_beacon'],
};
const passiveNames: Record<BaseJob, string[]> = {
  warrior: ['무쇠 맥박', '단련된 손목', '강철 심장', '전장의 침착', '불굴의 후예'],
  mage: ['마력 숨결', '마나 결정', '원소의 확신', '마력 장막', '별의 서약'],
  archer: ['바람의 호흡', '깃털의 긴장', '사냥의 리듬', '순풍의 가호', '최후의 표적'],
  priest: ['촛불의 온기', '성가의 울림', '빛의 규율', '안식의 장막', '새벽의 서약'],
};

const collectionActives: Record<BaseJob, Array<[string, Grade]>> = {
  warrior: [['w_ironThrust', 1], ['w_cleave', 2], ['w_drinkingBlade', 2], ['w_rampart', 3], ['w_faultline', 3], ['w_heavyCleave', 4], ['w_ironOath', 4], ['w_blackSun', 5]],
  mage: [['m_ember', 1], ['m_sparkNet', 2], ['m_frostbrand', 2], ['m_mirrorWard', 3], ['m_inkStorm', 3], ['m_thunderhead', 4], ['m_moonGlobe', 4], ['m_astralRift', 5]],
  archer: [['a_reedArrow', 1], ['a_fanShot', 2], ['a_thornShot', 2], ['a_windWard', 3], ['a_brushVolley', 3], ['a_hawkDive', 4], ['a_mistCloak', 4], ['a_noonPiercer', 5]],
  priest: [['p_candleRay', 1], ['p_bellWave', 2], ['p_votiveSeal', 2], ['p_sanctuary', 3], ['p_roseFire', 3], ['p_vespers', 4], ['p_lanternWard', 4], ['p_dawnChorus', 5]],
};

const collectionPassives: Record<BaseJob, Array<[string, Modifier['key'], number, string]>> = {
  warrior: [['굳은살', 'def', 2, '방어력'], ['철검 연마', 'normalDmg', 3, '일반 공격 피해'], ['강철 외투', 'res', 3, '마법 저항'], ['성벽 전공', 'defPierce', 3, '방어 무시'], ['철혈의 표장', 'physDmg', 4, '물리 피해']],
  mage: [['별가루 수집', 'expGain', 2, '경험치 획득'], ['심층 마법', 'mag', 2, '마력'], ['거울 각인', 'magTaken', -3, '받는 마법 피해'], ['룬 해독', 'resPierce', 3, '마법 저항 무시'], ['잔별의 서고', 'skillDmg', 4, '스킬 피해']],
  archer: [['행군 수첩', 'goldGain', 2, '골드 획득'], ['매의 시선', 'normalDmg', 3, '일반 공격 피해'], ['마른 잎 걸음', 'agi', 3, '민첩'], ['날촉 가공', 'defPierce', 3, '방어 무시'], ['왕의 사냥표', 'bossDmg', 4, '보스 피해']],
  priest: [['기도의 손길', 'healPower', 2, '회복량'], ['고요한 성가', 'res', 2, '마법 저항'], ['침묵의 순례', 'mag', 3, '마력'], ['성소의 서원', 'healPower', 4, '회복량'], ['불멸의 촛대', 'dmgTaken', -4, '받는 피해']],
};

/** 기본 직업부터 소환하고 사용할 수 있는 상위 등급 카드. */
const earlyActives: Record<BaseJob, [string, string, string]> = {
  warrior: ['w_guardRush', 'w_armorSplit', 'w_crimsonReprisal'],
  mage: ['m_glacierVeil', 'm_thunderBrand', 'm_solarHalo'],
  archer: ['a_venomVolley', 'a_evasiveShot', 'a_duskFinisher'],
  priest: ['p_wardChime', 'p_purifyingSeal', 'p_dawnLantern'],
};
const earlyPassives: Record<BaseJob, [string, Modifier['key'], number, string]> = {
  warrior: ['전열의 버팀', 'def', 5, '방어력'],
  mage: ['빙정 해독', 'resPierce', 4, '마법 저항 무시'],
  archer: ['고요한 시위', 'agi', 5, '민첩'],
  priest: ['등불의 결의', 'healPower', 6, '치유 효과'],
};

const lowerGradeActives: Record<BaseJob, [string, string, string, string]> = {
  warrior: ['w_haftStrike', 'w_ironStep', 'w_reapingTurn', 'w_shieldCounter'],
  mage: ['m_iceChip', 'm_cinderMark', 'm_frostBurst', 'm_prismBurst'],
  archer: ['a_reedFeint', 'a_barbedPin', 'a_threeFeathers', 'a_brushAmbush'],
  priest: ['p_altarSpark', 'p_softPrayer', 'p_goldIncense', 'p_silverAbsolution'],
};
const lowerGradePassives: Record<BaseJob, Array<[string, Modifier['key'], number, string]>> = {
  warrior: [['가죽 손잡이', 'atk', 1, '공격력'], ['곧은 자세', 'def', 2, '방어력'], ['후열 돌파', 'defPierce', 2, '방어 무시'], ['무게 중심', 'hp', 4, '최대 HP']],
  mage: [['재의 기억', 'mag', 1, '마력'], ['투명 마력막', 'res', 2, '마법 저항'], ['서리결', 'skillDmg', 2, '스킬 피해'], ['결정의 공명', 'magTaken', -3, '받는 마법 피해']],
  archer: [['화살 손질', 'normalDmg', 1, '일반 공격 피해'], ['좁은 보폭', 'agi', 2, '민첩'], ['예리한 추적', 'defPierce', 2, '방어 무시'], ['야간의 눈', 'bossDmg', 4, '보스 피해']],
  priest: [['순례자의 숨결', 'hp', 1, '최대 HP'], ['은빛 초심', 'healPower', 2, '치유 효과'], ['긴 기도', 'res', 3, '마법 저항'], ['성소의 온기', 'dmgTaken', -3, '받는 피해']],
};

function buildCatalog(base: BaseJob): SkillCard[] {
  const original = lineUnlocks(base, 5).skills;
  const active: SkillCard[] = original.map(({ skillId: id, level }, i) => {
    const grade = SKILL_GRADES[Math.floor(i / 2)];
    return { id, name: S2_SKILLS[id].name, kind: 'active', grade, tier: grade, level, icon: id };
  });
  extras[base].forEach((id, i) => {
    const tier = i === 0 ? 1 : 3;
    active.push({ id, name: S2_SKILLS[id].name, kind: 'active', grade: tier, tier, level: i === 0 ? 5 : 50, icon: original[i * 4].skillId });
  });
  const stats: [Modifier['key'], number, string][] = [
    ['hp', 3, '최대 HP'],
    [base === 'mage' || base === 'priest' ? 'mag' : 'atk', 4, base === 'mage' || base === 'priest' ? '마력' : '공격력'],
    ['skillDmg', 5, '스킬 피해'], ['dmgTaken', -4, '받는 피해'], ['bossDmg', 6, '보스 피해'],
  ];
  const passive = SKILL_GRADES.map((grade, i): SkillCard => {
    const [stat, value, label] = stats[i];
    return { id: `passive_${base}_${grade}`, name: passiveNames[base][i], kind: 'passive', grade,
      tier: grade, level: [1, 20, 50, 70, 90][i], icon: original[i * 2 + 1].skillId, stat, value, label };
  });
  for (const [id, tier] of collectionActives[base]) {
    active.push({ id, name: S2_SKILLS[id].name, kind: 'active', grade: tier, tier,
      level: [5, 20, 50, 70, 90][tier - 1], icon: original[(tier - 1) * 2].skillId });
  }
  collectionPassives[base].forEach(([name, stat, value, label], i) => {
    const grade = SKILL_GRADES[i];
    passive.push({ id: `passive_${base}_extra_${grade}`, name, kind: 'passive', grade, tier: grade,
      level: [5, 20, 50, 70, 90][i], icon: original[i * 2].skillId, stat, value, label });
  });
  const earlyGrades = [2, 3, 5] as const;
  earlyActives[base].forEach((id, i) => {
    const grade = earlyGrades[i];
    active.push({ id, name: S2_SKILLS[id].name, kind: 'active', grade, tier: 1, level: 1, icon: original[(grade - 1) * 2].skillId });
  });
  const [name, stat, value, label] = earlyPassives[base];
  passive.push({ id: `passive_${base}_early_heroic`, name, kind: 'passive', grade: 4,
    tier: 1, level: 1, icon: original[7].skillId, stat, value, label });
  for (const [i, id] of lowerGradeActives[base].entries()) {
    const grade = SKILL_GRADES[i];
    const [name, stat, value, label] = lowerGradePassives[base][i];
    active.push({ id, name: S2_SKILLS[id].name, kind: 'active', grade, tier: 1, level: 1, icon: original[i * 2].skillId });
    passive.push({ id: `passive_${base}_early_expand_${grade}`, name, kind: 'passive', grade, tier: 1, level: 1,
      icon: original[i * 2 + 1].skillId, stat, value, label });
  }
  return [...active, ...passive].sort((a, b) => a.grade - b.grade);
}

export const SKILL_CARDS: Record<BaseJob, SkillCard[]> = {
  warrior: buildCatalog('warrior'), mage: buildCatalog('mage'),
  archer: buildCatalog('archer'), priest: buildCatalog('priest'),
};
export const SKILL_CARD_BY_ID = Object.fromEntries(Object.values(SKILL_CARDS).flat().map((card) => [card.id, card]));
export const skillCardOpen = (card: SkillCard, tier: number, level: number) => tier >= card.tier && level >= card.level;
export const passiveCardValue = (value: number, level: number) => value * (1 + Math.max(0, level - 1) * PCT_PASSIVE_PER_LEVEL);
