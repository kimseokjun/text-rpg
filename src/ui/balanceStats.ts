/**
 * 관리자 「밸런스 통계」: 저장 데이터 + 행동 로그를 아이디 없이 집계한다.
 * 결과는 화면 표와 복사용 글(Claude에게 붙여넣기) 두 가지로 만든다.
 */
import * as G from '../state/game';
import { JOBS } from '../data/jobs';
import type { Equip } from '../core/types';

export interface BalanceInput { saves: { data: unknown; updated_at: string }[]; events: { kind: string; detail: string; created_at: string }[]; days: number }
interface Table { title: string; head: string[]; rows: (string | number)[][]; note?: string }

const med = (a: number[]) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : Math.round((b[m - 1] + b[m]) / 2); };
const avg = (a: number[]) => (a.length ? Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10 : 0);
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : '-');
const bucket = (f: number, size = 10) => (f <= 0 ? '0층' : `${Math.floor((f - 1) / size) * size + 1}~${Math.floor((f - 1) / size) * size + size}층`);
const bucketKey = (f: number, size = 10) => (f <= 0 ? 0 : Math.floor((f - 1) / size) + 1);

export function computeBalance(inp: BalanceInput): { tables: Table[]; text: string } {
  const now = Date.now();
  const states = inp.saves.map((s) => ({ gs: G.migrate(JSON.parse(JSON.stringify(s.data))), at: Date.parse(s.updated_at) })).filter((x): x is { gs: G.GameState; at: number } => !!x.gs);
  const tables: Table[] = [];

  // 1) 활동
  const act7 = states.filter((x) => now - x.at < 7 * 864e5).length;
  tables.push({ title: '활동', head: ['항목', '값'], rows: [[`최근 ${inp.days}일 저장한 플레이어`, states.length], ['최근 7일', act7], [`행동 로그 (${inp.days}일 이내, 최대 5000건)`, inp.events.length]] });

  // 2) 진행도 · 재화 (최고 층 10층 구간)
  const groups = new Map<number, G.GameState[]>();
  for (const { gs } of states) { const k = bucketKey(gs.maxFloor ?? 0); groups.set(k, [...(groups.get(k) ?? []), gs]); }
  const keys = [...groups.keys()].sort((a, b) => a - b);
  const label = (k: number) => (k === 0 ? '0층' : `${(k - 1) * 10 + 1}~${k * 10}층`);
  tables.push({
    title: '진행도 (최고 층 구간별)', head: ['구간', '인원', '전투력 중간값', '단원 수 중간값', '평균 레벨(파티)', '무한 탑 중간값'],
    rows: keys.map((k) => { const g = groups.get(k)!; return [label(k), g.length, med(g.map((s) => G.statePower(s))), med(g.map((s) => s.roster.length)), avg(g.map((s) => avg(G.partyChars(s).map((c) => c.level)))), med(g.map((s) => s.tower?.best ?? 0))]; }),
  });
  tables.push({
    title: '재화 보유 중간값 (최고 층 구간별)', head: ['구간', '골드', '강화석', '축복', '제련석', '고대 룬석', '군단장의 핵', '신화의 정수', '카드 팩'],
    rows: keys.map((k) => { const g = groups.get(k)!; return [label(k), med(g.map((s) => s.gold)), med(g.map((s) => s.stones)), med(g.map((s) => s.blessings ?? 0)), med(g.map((s) => s.refineStones)), med(g.map((s) => s.runes ?? 0)), med(g.map((s) => s.cores)), med(g.map((s) => s.mythEss ?? 0)), med(g.map((s) => s.cardPacks ?? 0))]; }),
  });

  // 3) 성장: 파티 장비 강화 · 잠재 등급 · 전직 차수
  const eq: Equip[] = states.flatMap(({ gs }) => G.partyChars(gs).flatMap((c) => Object.values(c.equipment).filter((e): e is Equip => !!e)));
  const tiers = states.flatMap(({ gs }) => G.partyChars(gs).map((c) => JOBS[c.jobId]?.tier ?? 1));
  const potN = [1, 2, 3, 4].map((g) => eq.filter((e) => (e.pot ?? 1) === g).length);
  tables.push({
    title: '성장 (출전 파티 기준)', head: ['항목', '값'],
    rows: [['착용 장비 수', eq.length], ['평균 강화 단계', avg(eq.map((e) => e.enhance))], ['+10 이상 비율', pct(eq.filter((e) => e.enhance >= 10).length, eq.length)],
      ['잠재 레어/에픽/유니크/레전드리', potN.map((n) => pct(n, eq.length)).join(' / ')],
      ['전직 1~5차 비율', [1, 2, 3, 4, 5].map((t) => pct(tiers.filter((x) => x === t).length, tiers.length)).join(' / ')]],
  });

  // 4) 던전 결과 (|f=층|s=이유| 태그가 있는 로그만)
  const tag = (d: string) => { const f = /\|f=(\d+)/.exec(d), s = /\|s=(\w+)/.exec(d); return f && s ? { f: +f[1], s: s[1] } : null; };
  const runs = inp.events.filter((e) => e.kind === 'run').map((e) => tag(e.detail)).filter((x): x is { f: number; s: string } => !!x);
  const rb = new Map<number, { n: number; wipe: number; timeout: number }>();
  for (const r of runs) { const k = bucketKey(r.f); const b = rb.get(k) ?? { n: 0, wipe: 0, timeout: 0 }; b.n++; if (r.s === 'wipe') b.wipe++; if (r.s === 'timeout') b.timeout++; rb.set(k, b); }
  tables.push({
    title: '던전 끝난 층 (전멸·시간 초과 비율)', head: ['끝난 층', '판수', '전멸', '시간 초과'],
    rows: [...rb.keys()].sort((a, b) => a - b).map((k) => { const b = rb.get(k)!; return [label(k), b.n, pct(b.wipe, b.n), pct(b.timeout, b.n)]; }),
    note: runs.length ? undefined : '아직 태그가 붙은 던전 로그가 없어요 (이번 업데이트 이후 판부터 쌓여요)',
  });
  const wipeFloors = new Map<number, number>();
  for (const r of runs) if (r.s === 'wipe') wipeFloors.set(r.f, (wipeFloors.get(r.f) ?? 0) + 1);
  const topWipe = [...wipeFloors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (topWipe.length) tables.push({ title: '전멸이 많은 층 TOP 8', head: ['층', '전멸 수'], rows: topWipe.map(([f, n]) => [`${f}층`, n]) });

  // 5) 무한 탑 · 일일 던전
  const tw = inp.events.filter((e) => e.kind === 'tower').map((e) => tag(e.detail)).filter((x): x is { f: number; s: string } => !!x);
  if (tw.length) { const by = new Map<string, number>(); for (const t of tw) if (t.s === 'wipe' || t.s === 'timeout') by.set(bucket(t.f), (by.get(bucket(t.f)) ?? 0) + 1); tables.push({ title: '무한 탑 막힌 층', head: ['구간', '막힌 수'], rows: [...by.entries()].sort((a, b) => parseInt(a[0]) - parseInt(b[0])) }); }
  const dl = inp.events.filter((e) => e.kind === 'daily');
  if (dl.length) {
    const by = new Map<string, { n: number; ok: number }>();
    for (const e of dl) { const name = e.detail.split(' · ')[1]?.replace(/ \d+단계$/, '') ?? '?'; const b = by.get(name) ?? { n: 0, ok: 0 }; b.n++; if (/클리어/.test(e.detail)) b.ok++; by.set(name, b); }
    tables.push({ title: '일일 던전', head: ['던전', '시도', '성공률'], rows: [...by.entries()].map(([k, b]) => [k, b.n, pct(b.ok, b.n)]) });
  }

  // 6) 4인 레이드 (「난이도 처치」 / 「난이도 실패 (n%)」)
  const r4 = inp.events.filter((e) => e.kind === 'raid4' && !/시작/.test(e.detail));
  if (r4.length) {
    const by = new Map<string, { n: number; ok: number; left: number[] }>();
    for (const e of r4) { const m = /^(.+?) (처치|실패 \((\d+)%\))/.exec(e.detail); if (!m) continue; const b = by.get(m[1]) ?? { n: 0, ok: 0, left: [] }; b.n++; if (m[2] === '처치') b.ok++; else if (m[3]) b.left.push(100 - +m[3]); by.set(m[1], b); }
    tables.push({ title: '4인 레이드', head: ['난이도', '판수', '성공률', '실패 시 보스 남은 HP 평균'], rows: [...by.entries()].map(([k, b]) => [k, b.n, pct(b.ok, b.n), b.left.length ? `${avg(b.left)}%` : '-']) });
  }

  // 7) 하루 평균 행동
  const kinds = ['run', 'tower', 'daily', 'raid4', 'worldboss', 'enhance', 'refine', 'hire'];
  tables.push({ title: `하루 평균 행동 (최근 ${inp.days}일)`, head: ['행동', '하루 평균'], rows: kinds.map((k) => [k, Math.round((inp.events.filter((e) => e.kind === k).length / inp.days) * 10) / 10]) });

  const text = [`# 밸런스 통계 (${new Date(now + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')} KST, 최근 ${inp.days}일, 아이디 없음)`,
    ...tables.map((t) => [`\n## ${t.title}`, t.head.join(' | '), ...t.rows.map((r) => r.join(' | ')), ...(t.note ? [`(${t.note})`] : [])].join('\n'))].join('\n');
  return { tables, text };
}
