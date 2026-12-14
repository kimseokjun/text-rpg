/**
 * 시즌 2 4인 레이드 층별 보스 HP 배율 맞추기: 그 층 표준 4인이 노말(피해 ×1)을 TARGET 승률로 깨는 HP 배율 (이분 탐색)
 *   npx tsx src/cli/r4s2tune.ts [N=40] [TARGET=0.85]  → R4_S2_HP 표 출력
 */
import { Raid4Battle, type R4Member } from '../core/raid4battle';
import { R4_S2, R4_S2_HP } from '../data/raid4';
import { standardParty } from './floorsim';
const N = Number(process.argv[2] ?? 40);
const TARGET = Number(process.argv[3] ?? 0.85);
R4_S2.normal = { hp: 1, dmg: 1 };
const out: number[] = [];
for (let f = 1; f <= 80; f++) {
  const mems: R4Member[] = standardParty(f).map((c, i) => ({ owner: `user${i}xxxxxxx`, ownerName: `P${i}`, char: c, mods: [] }));
  const rate = (h: number) => { R4_S2_HP[f - 1] = h; let w = 0; for (let s = 0; s < N; s++) { const b = new Raid4Battle(mems, 'normal', 5000 + s * 13 + f, undefined, 'abaddon', f); b.runAuto(); if (b.win) w++; } return w / N; };
  let lo = 0.2, hi = 60;
  for (let i = 0; i < 12; i++) { const m = Math.sqrt(lo * hi); if (rate(m) >= TARGET) lo = m; else hi = m; }
  out.push(Number(lo.toPrecision(2)));
  process.stderr.write(`${f}:${out[f - 1]} `);
}
console.log(`\n${JSON.stringify(out)}`);
