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
  return [...active, ...passive];
}

export const SKILL_CARDS: Record<BaseJob, SkillCard[]> = {
  warrior: buildCatalog('warrior'), mage: buildCatalog('mage'),
  archer: buildCatalog('archer'), priest: buildCatalog('priest'),
};
export const SKILL_CARD_BY_ID = Object.fromEntries(Object.values(SKILL_CARDS).flat().map((card) => [card.id, card]));
export const skillCardOpen = (card: SkillCard, tier: number, level: number) => tier >= card.tier && level >= card.level;
export const passiveCardValue = (value: number, level: number) => value * (1 + Math.max(0, level - 1) * PCT_PASSIVE_PER_LEVEL);
