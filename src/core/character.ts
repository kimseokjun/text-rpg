import { ADVANCE_AT, JOBS, TIER_CAP, advanceOptions } from '../data/jobs';
import { SKILL_CARDS, skillCardOpen } from '../data/skillCards';
import { SKILLS } from '../data/skills';
import { COMMON_TRAITS } from '../data/traits';
import type { MercDef } from '../data/mercenaries';
import { Rng } from './rng';
import { expToNext } from './stats';
import type { Character, JobId, SkillSlot } from './types';
import { S2_PRIORITY, S2_SKILLS, SKILL_SLOTS, SKILL_SLOT_LEVELS } from '../data/s2skills';

let uidSeq = 0;
export const newUid = (p: string) => `${p}_${Date.now().toString(36)}_${(uidSeq++).toString(36)}`;

export const skillSlotLimit = (c: Character) => c.skillCopies
  ? SKILL_SLOT_LEVELS.filter((level) => c.level >= level).length
  : SKILL_SLOTS;

/** 이미 저장된 뒤쪽 슬롯은 보존하고, 해금된 슬롯만 전투에 제공한다. */
export function activeSkillSlots(c: Character): SkillSlot[] {
  const limit = skillSlotLimit(c);
  return c.skillSlots.length <= limit ? c.skillSlots : c.skillSlots.slice(0, limit);
}

export function eligibleSkills(c: Character): string[] {
  const job = JOBS[c.jobId];
  if (c.skillCopies) return SKILL_CARDS[job.base]
    .filter((card) => card.kind === 'active' && skillCardOpen(card, job.tier, c.level)).map((card) => card.id);
  return job.skills.filter((s) => s.level <= c.level).map((s) => s.skillId);
}

export function unlockedSkills(c: Character): string[] {
  const copies = c.skillCopies;
  return eligibleSkills(c).filter((id) => !copies || Object.prototype.hasOwnProperty.call(copies, id));
}


/** 시즌 2: 장착 4칸 기본값 = 생존 1 + 강화 1 + 공격 2 (모자라면 남은 것으로 채움) */
export function defaultSkillSlots(c: Character): SkillSlot[] {
  const have = new Set(unlockedSkills(c));
  const order = S2_PRIORITY.filter((id) => have.delete(id));
  order.push(...have);
  const kindOf = (id: string) => S2_SKILLS[id]?.kind;
  const pick: string[] = [];
  const take = (f: (id: string) => boolean, n: number) => { for (const id of order) if (pick.length < SKILL_SLOTS && n > 0 && !pick.includes(id) && f(id)) { pick.push(id); n--; } };
  take((id) => kindOf(id) === 'surv' || (kindOf(id) === 'party' && SKILLS[id].effects.some((e) => e.type === 'heal' || e.type === 'shield')), 1);
  take((id) => kindOf(id) === 'buff' || kindOf(id) === 'party', 1);
  take((id) => kindOf(id) === 'atk', 2);
  take(() => true, SKILL_SLOTS);
  // 쓰는 순서: 생존 → 강화 → 공격(강한 것부터)
  pick.sort((x, y) => order.indexOf(x) - order.indexOf(y));
  return pick.map((id) => ({ skillId: id, condition: SKILLS[id].defaultCondition }));
}

/** 장착 스킬 정리: 못 쓰는 스킬은 빼고, 빈칸은 기본값으로 채운다 (최대 4칸, 순서 유지) */
export function syncSkillSlots(c: Character) {
  const have = new Set(unlockedSkills(c));
  const cur = c.skillSlots.filter((s) => have.has(s.skillId) && S2_SKILLS[s.skillId]).slice(0, SKILL_SLOTS);
  if (cur.length < SKILL_SLOTS) {
    for (const d of defaultSkillSlots(c)) if (cur.length < SKILL_SLOTS && !cur.some((s) => s.skillId === d.skillId)) cur.push(d);
  }
  c.skillSlots = cur;
}

export function createHero(name = '주인공'): Character {
  const c: Character = {
    uid: 'hero', mercId: null, name, isHero: true, jobId: 'warrior', level: 1, exp: 0,
    grade: 2, traitIds: [], uniqueTraitId: null, awakening: 0, bonusPoints: {}, equipment: {}, skillSlots: [],
  };
  c.skillSlots = defaultSkillSlots(c);
  return c;
}

/** 고용 시 레벨: 길드 최고 레벨 -3 ~ 0 */
export function hireLevel(heroLevel: number, rng: Rng) {
  return Math.max(1, heroLevel - rng.int(0, 3));
}

export function hirePrice(def: MercDef, level: number) {
  return Math.round(def.basePrice * (1 + (level - 1) * 0.15));
}

export function createMerc(def: MercDef, level: number): Character {
  const c: Character = {
    uid: newUid('c'), mercId: def.id, name: def.name, isHero: false, jobId: def.job, level, exp: 0,
    grade: def.grade, traitIds: [...def.traits], uniqueTraitId: def.unique, awakening: 0,
    bonusPoints: {}, equipment: {}, skillSlots: [],
  };
  c.skillSlots = defaultSkillSlots(c);
  return c;
}

/** 중복 고용 → 각성. 3단계에서 특성 없으면 1개 추가 */
export const MAX_TRANSCEND = 5;
/** 초월 단계마다 필요한 같은 용병 수 (1→5단계) */
export const TRANSCEND_NEED = [1, 2, 2, 3, 3];
export function awaken(c: Character, rng: Rng): string | null {
  if (c.awakening >= 5) {
    if ((c.transcend ?? 0) >= MAX_TRANSCEND) return null;
    const need = TRANSCEND_NEED[c.transcend ?? 0];
    c.transShard = (c.transShard ?? 0) + 1;
    if (c.transShard < need) return `${c.name} 초월 재료 ${c.transShard}/${need} (${need - c.transShard}명 더 모으면 초월 ${(c.transcend ?? 0) + 1}단계)`;
    c.transShard = 0;
    c.transcend = (c.transcend ?? 0) + 1;
    return `${c.name} 초월 ${c.transcend}단계! (모든 능력치 +${c.transcend * 4}%${c.transcend >= MAX_TRANSCEND ? ' · 치명타 확률 +5%p' : ''})`;
  }
  c.awakening++;
  if (c.awakening === 3) {
    const pool = COMMON_TRAITS.filter((t) => !c.traitIds.includes(t));
    const t = rng.pick(pool);
    c.traitIds.push(t);
    return `${c.name} 각성 ${c.awakening}단계! 새 특성 [${t}]`;
  }
  return `${c.name} 각성 ${c.awakening}단계!`;
}

/** 지금 직업 단계의 레벨 상한 (1차 20 / 2차 50 / 3차 70 / 4차 90 / 5차는 제한 없음) */
export const levelCap = (c: Character) => {
  const tier = JOBS[c.jobId].tier;
  return tier >= 5 ? Infinity : TIER_CAP[tier];
};

export function gainExp(c: Character, amount: number): number {
  const cap = levelCap(c);
  if (c.level >= cap) return 0;
  c.exp += amount;
  let ups = 0;
  while (c.level < cap && c.exp >= expToNext(c.level)) {
    c.exp -= expToNext(c.level);
    c.level++;
    ups++;
  }
  // 상한에 닿으면 남은 경험치는 다음 레벨 직전까지만 보존
  if (c.level >= cap) c.exp = Math.min(c.exp, expToNext(c.level) - 1);
  if (ups) syncSkillSlots(c);
  return ups;
}

export function canAdvance(c: Character) {
  const tier = JOBS[c.jobId].tier;
  return tier < 5 && c.level >= ADVANCE_AT[tier as 1 | 2 | 3 | 4];
}

export function advanceJob(c: Character, to: JobId) {
  if (!canAdvance(c) || !advanceOptions(c.jobId).includes(to)) throw new Error('전직 불가');
  c.jobId = to;
  syncSkillSlots(c);
}
