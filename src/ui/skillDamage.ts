import type { BattleEvent } from '../core/types';

type Damage = Extract<BattleEvent, { t: 'damage' }>;

/** 화면 숫자만 합친다. 원본 이벤트는 체력·처치·전투 기록에 그대로 쓴다. */
export function skillDamageLabels(events: readonly BattleEvent[], actor: string): Map<BattleEvent, Damage | null> {
  const groups = new Map<string, Damage[]>();
  for (const event of events) {
    if (event.t !== 'damage' || event.from !== actor) continue;
    const group = groups.get(event.to);
    if (group) group.push(event);
    else groups.set(event.to, [event]);
  }
  const labels = new Map<BattleEvent, Damage | null>();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    labels.set(group[0], {
      ...group[0],
      amount: group.reduce((total, event) => total + event.amount, 0),
      crit: group.some((event) => event.crit),
    });
    for (const event of group.slice(1)) labels.set(event, null);
  }
  return labels;
}
