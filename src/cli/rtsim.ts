/**
 * 시즌 2 실시간 사냥 시뮬: 1인(표준 전투력)으로 층마다 몹 RT.kills마리 → 보스까지 걸린 시간·성공률
 *   npx tsx src/cli/rtsim.ts [N=8] [층 목록]
 */
import { Expedition, DEFAULT_SETTINGS, RT, FLOOR_BOSS } from '../core/dungeon';
import { Rng } from '../core/rng';
import { standardParty } from './floorsim';
import { syncSkillSlots } from '../core/character';
import { SKILLS } from '../data/skills';
import { cdSec } from '../data/s2skills';
if (process.env.RT) Object.assign(RT, JSON.parse(process.env.RT));
if (process.env.FB) Object.assign(FLOOR_BOSS, JSON.parse(process.env.FB));
const N = Number(process.argv[2] ?? 8);
const FL = (process.argv[3] ?? '3,8,13,18,23,33,43').split(',').map(Number);
const NAME = ['전사', '마법사', '궁수', '성직자'];
function run(b: number, f: number, seed: number) {
  const c = standardParty(f)[b]; c.skillSlots = []; syncSkillSlots(c);
  const ex = new Expedition([c], { ...DEFAULT_SETTINGS, startFloor: f, hunt: true }, new Rng(seed));
  let t = 0; const ready: Record<string, number> = {};
  ex.manual = { take: (u, canUse) => { for (const sl of c.skillSlots) if ((ready[sl.skillId] ?? 0) <= t && canUse(sl.skillId)) { ready[sl.skillId] = t + cdSec(SKILLS[sl.skillId]?.cd); return sl.skillId; } return 'attack'; } };
  ex.rtBegin();
  const dt = 0.05;
  let bossAt = 0, deaths = 0;
  for (; t < 240; t += dt) {
    ex.rtStep(dt);
    if (ex.rt!.phase === 'boss' && !bossAt) bossAt = t;
    if (ex.rt!.signal === 'clear') return { ok: true, t, bossAt, deaths };
    if (ex.rt!.signal === 'fail') return { ok: false, t, bossAt, deaths: deaths + 1 };
  }
  return { ok: false, t, bossAt, deaths };
}
for (const f of FL) {
  const row = NAME.map((n, b) => {
    const rs = Array.from({ length: N }, (_, i) => run(b, f, i * 31 + f));
    const ok = rs.filter((r) => r.ok);
    const mob = rs.filter((r) => r.bossAt).map((r) => r.bossAt);
    return `${n} ${String(Math.round(ok.length / N * 100)).padStart(3)}% 몹${mob.length ? Math.round(mob.reduce((a, x) => a + x, 0) / mob.length) : '-'}s 총${ok.length ? Math.round(ok.reduce((a, r) => a + r.t, 0) / ok.length) : '-'}s`;
  });
  console.log(`${String(f).padStart(2)}층 ${row.join(' | ')}`);
}
