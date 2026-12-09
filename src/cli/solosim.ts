/**
 * 시즌 2 혼자 보정 맞추기: 층마다 표준 캐릭터 1명(직업별)으로 그 층을 N번 돌려 4인 표준 파티와 비교
 *   npx tsx src/cli/solosim.ts [N] [hp%] [dmg%] [def%]
 */
import { MAX_FLOOR, zoneOf } from '../data/monsters';
import { SOLO } from '../core/dungeon';
import { standardParty, clearRate } from './floorsim';

const N = Number(process.argv[2] ?? 20);
if (process.argv[3]) SOLO.hp = Number(process.argv[3]);
if (process.argv[4]) SOLO.dmg = Number(process.argv[4]);
if (process.argv[5]) SOLO.def = Number(process.argv[5]);
const FLOORS = (process.env.FLOORS ?? "3,7,10,13,20,23,30,33,40,43,50").split(",").map(Number).filter((f) => f <= MAX_FLOOR);
const names = ['전사', '마법사', '궁수', '성직자'];
console.log(`보정 HP+${SOLO.hp}% 피해+${SOLO.dmg}% 방어+${SOLO.def}%`);
for (const f of FLOORS) {
  const p = standardParty(f);
  const party = Math.round(clearRate(p, f, N) * 100);
  const solo = p.map((c) => Math.round(clearRate([c], f, N) * 100));
  const boss = zoneOf(f).boss.floor === f ? '(보스)' : '      ';
  console.log(`${String(f).padStart(2)}층${boss} 4인 ${String(party).padStart(3)}% | ${solo.map((v, i) => `${names[i]} ${String(v).padStart(3)}%`).join(' ')}`);
}
