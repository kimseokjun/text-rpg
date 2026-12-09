/**
 * 시즌 2 밸런스: 네 직업 모두 딜러, 혼자 싸움 기준.
 *   npx tsx src/cli/s2tune.ts show [N]          층별 직업 클리어율
 *   npx tsx src/cli/s2tune.ts mon [N] [목표%]   몬스터 배율(S2_MON)을 직업 평균이 목표가 되게
 *   npx tsx src/cli/s2tune.ts job [N] [목표%]   직업 배율(bal)을 각 직업이 목표가 되게
 * 표준 캐릭터: 그 층 권장 레벨·장비 (floorsim.standardParty), 골드 성장·펫·카드 없음.
 */
import { zoneOf } from '../data/monsters';
import { S2_MON } from '../core/combat';
import { S2_CURVE, S2_SHAPE } from '../data/s2curve';
import { MAX_FLOOR, floorLevel } from '../data/monsters';
import { writeFileSync } from 'fs';
import { S2_LINES } from '../data/s2skills';
import { applyS2Lines } from '../data/jobs';
import { syncSkillSlots } from '../core/character';
import { standardParty, clearRate } from './floorsim';
import type { BaseJob } from '../core/types';

const BASES: BaseJob[] = ['warrior', 'mage', 'archer', 'priest'];
const NAME: Record<BaseJob, string> = { warrior: '전사', mage: '마법사', archer: '궁수', priest: '성직자' };
const FLOORS = (process.env.FLOORS ?? '8,13,18,23,28,33,38,43,48').split(',').map(Number);
const mode = process.argv[2] ?? 'show';
const N = Number(process.argv[3] ?? 12);
const TARGET = Number(process.argv[4] ?? 70) / 100;

function solo(base: BaseJob, f: number) {
  const c = standardParty(f)[BASES.indexOf(base)];
  c.skillSlots = []; syncSkillSlots(c);
  return c;
}
const rate = (base: BaseJob, f: number) => clearRate([solo(base, f)], f, N);
const mean = (base: BaseJob) => FLOORS.reduce((a, f) => a + rate(base, f), 0) / FLOORS.length;

function show() {
  console.log(`몬스터 HP×${S2_MON.hp.toFixed(3)} 피해×${S2_MON.dmg.toFixed(3)} · 직업 배율 ${BASES.map((b) => `${NAME[b]} ${S2_LINES[b].bal.map((x) => x.toFixed(2)).join('/')}`).join(' ')}`);
  for (const f of FLOORS) {
    const boss = zoneOf(f).boss.floor === f ? '(보스)' : '      ';
    console.log(`${String(f).padStart(2)}층${boss} ${BASES.map((b) => `${NAME[b]} ${String(Math.round(rate(b, f) * 100)).padStart(3)}%`).join(' ')}`);
  }
}
function search(get: () => number, set: (v: number) => void, lo: number, hi: number, higherIsEasier: boolean) {
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    set(mid);
    const r = get();
    const tooEasy = r > TARGET;
    if (tooEasy === higherIsEasier) hi = mid; else lo = mid;
  }
  set((lo + hi) / 2);
}

if (mode === 'mon') {
  const r0 = { hp: S2_MON.hp, dmg: S2_MON.dmg };
  search(() => BASES.reduce((a, b) => a + mean(b), 0) / 4, (k) => { S2_MON.hp = r0.hp * k; S2_MON.dmg = r0.dmg * k; }, 0.3, 3, false);
  console.log(`S2_MON = { hp: ${S2_MON.hp.toFixed(3)}, dmg: ${S2_MON.dmg.toFixed(3)} }`);
  show();
} else if (mode === 'job') {
  // 차수별로: 그 차수 레벨대 층에서 각 직업이 목표가 되게 (일반 층만)
  const tierOf = (f: number) => { const lv = floorLevel(f); return lv >= 90 ? 5 : lv >= 70 ? 4 : lv >= 50 ? 3 : lv >= 20 ? 2 : 1; };
  const normal: number[] = [];
  for (let f = 2; f <= MAX_FLOOR; f++) if (zoneOf(f).boss.floor !== f) normal.push(f);
  for (const b of BASES) {
    for (let t = 1; t <= 5; t++) {
      const fs = normal.filter((f) => tierOf(f) === t).filter((_, i, a) => a.length <= 6 || i % Math.ceil(a.length / 6) === 0);
      if (!fs.length) continue;
      const m = () => fs.reduce((a, f) => a + rate(b, f), 0) / fs.length;
      search(m, (v) => { S2_LINES[b].bal[t - 1] = v; applyS2Lines(); }, 0.35, 2.6, true);
    }
    S2_LINES[b].bal = S2_LINES[b].bal.map((x) => +x.toFixed(2));
    console.log(`${NAME[b]} bal = [${S2_LINES[b].bal.join(', ')}]`);
  }
  show();
} else if (mode === 'curve') {
  // 층마다: 네 직업 평균이 일반 층 목표, 보스 층 목표 -20%p
  for (let f = 1; f <= MAX_FLOOR; f++) {
    const boss = zoneOf(f).boss.floor === f;
    const t = boss ? TARGET - 0.2 : TARGET;
    let lo = 0.03, hi = 5;
    for (let i = 0; i < 10; i++) {
      const mid = Math.sqrt(lo * hi);
      S2_CURVE[f] = mid;
      const r = BASES.reduce((a, b) => a + rate(b, f), 0) / 4;
      if (r > t) lo = mid; else hi = mid;
    }
    S2_CURVE[f] = +Math.sqrt(lo * hi).toFixed(3);
  }
  writeFileSync('src/data/s2curve.ts', `/** 시즌 2 층별 몬스터 배율 (1 = 기본). src/cli/s2tune.ts curve 가 만든다 (목표: 일반 층 ${Math.round(TARGET * 100)}%, 보스 층 ${Math.round(TARGET * 100) - 20}%) */\nexport const S2_CURVE: Record<number, number> = ${JSON.stringify(S2_CURVE).replace(/"/g, '').replace(/,/g, ', ')};\n\n/** 시즌 2 보스 층 모양 (보스 HP×r, 피해÷r). s2tune.ts shape 가 만든다 */\nexport const S2_SHAPE: Record<number, number> = ${JSON.stringify(S2_SHAPE).replace(/"/g, '').replace(/,/g, ', ')};\n`);
  console.log('src/data/s2curve.ts 저장');
  show();
} else if (mode === 'boss') {
  // 보스 층만: 차수별로 각 직업이 목표-20%p가 되게 보스 세기 보정(bossBal)
  const tierOf = (f: number) => { const lv = floorLevel(f); return lv >= 90 ? 5 : lv >= 70 ? 4 : lv >= 50 ? 3 : lv >= 20 ? 2 : 1; };
  const bosses: number[] = [];
  for (let f = 1; f <= MAX_FLOOR; f++) if (zoneOf(f).boss.floor === f) bosses.push(f);
  const t = TARGET - 0.2;
  for (const b of BASES) {
    S2_LINES[b].bossBal = [1, 1, 1, 1, 1];
    for (let tt = 1; tt <= 5; tt++) {
      const fs = bosses.filter((f) => tierOf(f) === tt);
      if (!fs.length) continue;
      let lo = 0.2, hi = 5;
      for (let i = 0; i < 8; i++) { const mid = Math.sqrt(lo * hi); S2_LINES[b].bossBal![tt - 1] = mid; const r = fs.reduce((a, f) => a + rate(b, f), 0) / fs.length; if (r > t) lo = mid; else hi = mid; }
      S2_LINES[b].bossBal![tt - 1] = +Math.sqrt(lo * hi).toFixed(2);
    }
    console.log(`${NAME[b]} bossBal = [${S2_LINES[b].bossBal!.join(', ')}]`);
  }
} else if (mode === 'shape') {
  // 보스 층마다: HP·피해 비율 r을 바꿔 보며 직업 간 차이가 가장 작은 r을 고르고, 평균은 목표-20%p로 다시 맞춘다
  const t = TARGET - 0.2;
  const fitK = (f: number) => { let lo = 0.03, hi = 5; for (let i = 0; i < 6; i++) { const mid = Math.sqrt(lo * hi); S2_CURVE[f] = mid; const r = BASES.reduce((a, b) => a + rate(b, f), 0) / 4; if (r > t) lo = mid; else hi = mid; } S2_CURVE[f] = +Math.sqrt(lo * hi).toFixed(3); };
  for (let f = 1; f <= MAX_FLOOR; f++) {
    if (zoneOf(f).boss.floor !== f) continue;
    let best = { r: 1, spread: 9, k: S2_CURVE[f] };
    for (const r of [0.35, 0.5, 0.7, 1, 1.4, 2, 2.8, 4]) {
      S2_SHAPE[f] = r; fitK(f);
      const rs = BASES.map((b) => rate(b, f));
      const spread = Math.max(...rs) - Math.min(...rs);
      if (spread < best.spread - 0.03) best = { r, spread, k: S2_CURVE[f] };
    }
    S2_SHAPE[f] = best.r; S2_CURVE[f] = best.k;
    console.log(`${f}층 r=${best.r} 차이 ${Math.round(best.spread * 100)}%p`);
  }
  const fmt = (o: Record<number, number>) => JSON.stringify(o).replace(/"/g, '').replace(/,/g, ', ');
  writeFileSync('src/data/s2curve.ts', `/** 시즌 2 층별 몬스터 배율 (1 = 기본). src/cli/s2tune.ts curve·shape 가 만든다 */\nexport const S2_CURVE: Record<number, number> = ${fmt(S2_CURVE)};\n\n/** 시즌 2 보스 층 모양 (보스 HP×r, 피해÷r). s2tune.ts shape 가 만든다 */\nexport const S2_SHAPE: Record<number, number> = ${fmt(S2_SHAPE)};\n`);
} else show();
