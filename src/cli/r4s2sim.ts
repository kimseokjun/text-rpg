/**
 * 시즌 2 4인 레이드: 그 층 표준 4인(전사·마법사·궁수·성직자, 숫자 배율 그대로)으로 층 레이드 자동 전투
 *   npx tsx src/cli/r4s2sim.ts [N=20] [층 목록] [난이도 목록] [보스]
 *   SOLO=0~3 으로 그 자리 표준 캐릭터 혼자 + AI 동료 3명(게임과 같은 복제) · RATIO=2 로 표준보다 2배 센 4인 · MULT='{"normal":{"hp":6,"dmg":1}}' 로 난이도 배율 바꿔 보기 · SIZE=2 로 앞에서 2명만(나머지 빈자리)
 */
import { Raid4Battle, type R4Member } from '../core/raid4battle';
import { R4_DIFFS, R4_S2, type R4BossId, type R4Diff } from '../data/raid4';
import { standardParty } from './floorsim';
import { aiCompanion } from '../state/game';
import type { BaseJob } from '../core/types';
if (process.env.MULT) Object.assign(R4_S2, JSON.parse(process.env.MULT));
const N = Number(process.argv[2] ?? 20);
const FL = (process.argv[3] ?? '10,20,30,40,50,60,70,80').split(',').map(Number);
const DIFFS = (process.argv[4] ?? R4_DIFFS.join(',')).split(',') as R4Diff[];
const BOSS = (process.argv[5] ?? 'abaddon') as R4BossId;
const SIZE = Number(process.env.SIZE ?? 4);
/** 전투력 배율: 표준 캐릭터 능력치를 RATIO배로 (POWER 전투력도 대략 같은 배율) */
const RATIO = Number(process.env.RATIO ?? 1);
const mods = RATIO === 1 ? [] : (['hp', 'atk', 'mag', 'def', 'res'] as const).map((key) => ({ key, kind: 'pct' as const, value: (RATIO - 1) * 100 }));
for (const diff of DIFFS) {
  const row: string[] = [];
  for (const f of FL) {
    const std = standardParty(f);
    const solo = process.env.SOLO;
    const chars = solo !== undefined ? (() => { const me = std[Number(solo)]; const order = (['warrior', 'mage', 'archer', 'priest'] as BaseJob[]).filter((_, i) => i !== Number(solo)); return [me, ...order.map((b, i) => aiCompanion(me, b, i))]; })() : std.slice(0, SIZE);
    const mems: R4Member[] = chars.map((c, i) => ({ owner: `user${i}xxxxxxx`, ownerName: `P${i}`, char: c, mods }));
    let win = 0, frac = 0, rounds = 0, deaths = 0;
    for (let s = 0; s < N; s++) {
      const b = new Raid4Battle(mems, diff, 1000 + s * 7 + f, undefined, BOSS, f); b.runAuto();
      const st = b.state();
      if (b.win) { win++; rounds += st.round; }
      frac += st.dealt / st.maxHp;
      deaths += b.ctx.log.filter((e) => e.t === 'death' && e.side === 'party').length;
    }
    row.push(`${f}층 ${String(Math.round((win / N) * 100)).padStart(3)}%/${Math.round((frac / N) * 100)}%${win ? `/${(rounds / win).toFixed(0)}R` : ''}/☠${(deaths / N).toFixed(1)}`);
  }
  console.log(`${diff.padEnd(6)} ${row.join('  ')}`);
}
