/**
 * 시즌 2 유물 (2026-12-14): 성장 스탯 6종을 모두 Lv.600까지 올리면 열린다.
 * 골드로 뽑고(숫자 배율에 비례), 가진 유물은 모두 출전 파티 전원에게 효과를 준다.
 * 같은 유물이 또 나오면 레벨 +1 (최대 Lv.10). Lv.10에서 또 나오면 뽑기 골드의 30%를 돌려준다.
 */
import type { Grade, Modifier, ModKey } from '../core/types';
import type { Rng } from '../core/rng';

export interface RelicDef { id: string; name: string; grade: Grade; desc: string; effects: { key: ModKey; kind: 'flat' | 'pct'; per: number; label: string; unit: string }[] }
const pct = (key: ModKey, per: number, label: string) => ({ key, kind: 'pct' as const, per, label, unit: '%' });
const pp = (key: ModKey, per: number, label: string) => ({ key, kind: 'flat' as const, per, label, unit: '%p' });

export const RELICS: RelicDef[] = [
  { id: 'r_hilt', name: '녹슨 검자루', grade: 1, desc: '이름 모를 용병이 쥐던 검의 손잡이.', effects: [pct('atk', 1, '공격력'), pct('mag', 1, '마력')] },
  { id: 'r_buckler', name: '금 간 방패', grade: 1, desc: '수없이 막아 낸 흔적이 남아 있다.', effects: [pct('def', 1.5, '방어력'), pct('res', 1.5, '마법 저항')] },
  { id: 'r_cup', name: '낡은 성배', grade: 1, desc: '바닥에 마른 포도주 자국이 있다.', effects: [pct('hp', 1.5, '최대 HP')] },
  { id: 'r_purse', name: '도굴꾼의 주머니', grade: 1, desc: '아직 금화 냄새가 난다.', effects: [pct('goldGain', 2, '골드 획득')] },
  { id: 'r_candle', name: '학자의 촛대', grade: 2, desc: '밤새 책을 읽던 학자의 것.', effects: [pct('expGain', 2, '경험치')] },
  { id: 'r_horn', name: '사냥꾼의 뿔피리', grade: 2, desc: '불면 큰 짐승이 몸을 떤다.', effects: [pct('bossDmg', 1, '보스·정예 피해')] },
  { id: 'r_feather', name: '바람 깃털', grade: 2, desc: '손에 쥐면 몸이 가벼워진다.', effects: [pct('agi', 1.5, '민첩')] },
  { id: 'r_scale', name: '용의 비늘', grade: 3, desc: '불길도 뚫지 못하는 비늘 한 장.', effects: [pct('hp', 2.5, '최대 HP')] },
  { id: 'r_blade', name: '피 묻은 성검', grade: 3, desc: '마왕군 장수를 베었다는 검.', effects: [pct('atk', 2, '공격력'), pct('mag', 2, '마력')] },
  { id: 'r_compass', name: '별의 나침반', grade: 3, desc: '바늘이 늘 약점을 가리킨다.', effects: [pp('crit', 0.3, '치명타 확률')] },
  { id: 'r_crown', name: '부서진 왕관', grade: 4, desc: '몰락한 왕의 마지막 왕관.', effects: [{ key: 'critDmg', kind: 'flat', per: 0.02, label: '치명타 피해', unit: '' }] },
  { id: 'r_bone', name: '성자의 유골', grade: 4, desc: '만지면 상처가 아문다.', effects: [pct('healPower', 3, '회복량')] },
  { id: 'r_demonhorn', name: '마왕의 뿔', grade: 4, desc: '아직도 어둠의 힘이 흐른다.', effects: [pct('bossDmg', 2, '보스·정예 피해')] },
  { id: 'r_heart', name: '신의 심장', grade: 5, desc: '멈추지 않고 뛰는 황금 심장.', effects: [pct('atk', 3, '공격력'), pct('mag', 3, '마력'), pct('hp', 3, '최대 HP')] },
  { id: 'r_hourglass', name: '시간의 모래시계', grade: 5, desc: '모래가 거꾸로 흐른다.', effects: [pct('skillDmg', 3, '스킬 피해')] },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r])) as Record<string, RelicDef>;
export const RELIC_MAX_LV = 10;
export const RELIC_ODDS: Record<Grade, number> = { 1: 45, 2: 30, 3: 17, 4: 7, 5: 1 };
/** 유물 뽑기: 유물 뽑기권 1장에 1회 (골드 아님) */
/** Lv.10 유물이 또 나오면 돌려주는 다이아 */
export const RELIC_REFUND_GEMS = 30;
/** 유물이 처음 열릴 때 한 번 주는 유물 뽑기권 */
export const RELIC_GIFT = 10;

const fmtNum = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, ''));
/** 레벨에 따른 효과 */
export function relicMods(owned: Record<string, number> | undefined): Modifier[] {
  if (!owned) return [];
  return Object.entries(owned).flatMap(([id, lv]) => {
    const r = RELIC_BY_ID[id]; if (!r || !lv) return [];
    return r.effects.map((e) => ({ key: e.key, kind: e.kind, value: +(e.per * lv).toFixed(3), scope: 'party' as const }));
  });
}
export function relicEffectText(r: RelicDef, lv: number) {
  return r.effects.map((e) => (e.key === 'critDmg' ? `${e.label} +${fmtNum(e.per * lv * 100)}%p` : `${e.label} +${fmtNum(e.per * lv)}${e.unit}`)).join(' · ');
}
export function rollRelic(rng: Rng): RelicDef {
  const grade = rng.weighted([1, 2, 3, 4, 5] as Grade[], (g) => RELIC_ODDS[g]);
  return rng.pick(RELICS.filter((r) => r.grade === grade));
}
