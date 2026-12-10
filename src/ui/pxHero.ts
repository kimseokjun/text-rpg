// 시즌 2 주인공 픽셀 캐릭터: 부위 조합 그림(pxAvatar)을 무대·HUD·커마에 붙인다.
// <canvas class="pxc" data-pxk="키"> 를 그려 두면 알아서 찾아 그리고 움직인다 (MutationObserver).
import { ANIM, DEFAULT_LOOK, PX, composeAnim, motion, type AnimName, type Layer, type Look } from './pxAvatar';
import type { BaseJob } from '../core/types';

export type { Look } from './pxAvatar';

export const PX_LABEL: Record<Layer, string> = {
  body: '체형', face: '얼굴', hair: '앞머리', hairBack: '뒷머리', top: '상의', bottom: '하의',
  shoes: '신발', cape: '망토', head: '모자', weapon: '무기', sub: '보조',
};
export const PX_NAME: Record<string, string> = {
  a: 'A', b: 'B', basic: '기본', smile: '웃음', sharp: '날카로움', short: '짧은 머리', bang: '일자', page: '덮은 머리',
  bob: '단발', ponytail: '포니테일', long: '긴 머리', tunic: '튜닉', robe: '로브', pants: '바지', skirt: '치마',
  boots: '부츠', hood: '후드', sword1: '검', staff1: '지팡이', bow1: '활', mace1: '메이스', lantern: '등불', folio: '책',
  shield1: '방패', '': '없음',
};
export const PX_SWATCH: Record<keyof Look['dye'], string[]> = {
  skin: ['#f6d2b4', '#e8b890', '#c98d64', '#8d5a3c'],
  hair: ['#6b4a2a', '#2b2430', '#e8e0d0', '#e7c35c', '#c4483e', '#7fc8a0', '#5a6fd0', '#d88ab8'],
  top: ['#3f6fd1', '#8d2f3a', '#4f7a3a', '#e8e0d0', '#5a3a8a', '#2b2430'],
  bottom: ['#4a3a30', '#2b2430', '#3f4f7a', '#8d2f3a', '#e8e0d0'],
  shoes: ['#5a3a28', '#2b2430', '#8d6a3a'],
  cape: ['#8d2f3a', '#3f6fd1', '#2b2430', '#e7c35c', '#4f7a3a'],
  head: ['#4a5a3a', '#2b2430', '#8d2f3a', '#e8e0d0'],
};
export const PX_DYE_LABEL: Record<keyof Look['dye'], string> = { skin: '피부', hair: '머리', top: '상의', bottom: '하의', shoes: '신발', cape: '망토', head: '모자' };
/** 직업에 맞춰 바꿀 수 없는 부위 (무기·보조는 직업이 정함) */
export const PX_LOCKED: Layer[] = ['weapon', 'sub'];

/** 직업별 기본 모습 */
export function defaultLook(base: BaseJob): Look {
  const l: Look = JSON.parse(JSON.stringify(DEFAULT_LOOK));
  const w: Record<BaseJob, Partial<Look>> = {
    warrior: { weapon: 'sword1', sub: 'shield1', top: 'tunic', cape: 'basic', dye: { ...l.dye, top: '#8d2f3a', cape: '#2b2430' } },
    mage: { weapon: 'staff1', sub: '', top: 'robe', head: 'hood', cape: '', dye: { ...l.dye, top: '#5a3a8a', head: '#5a3a8a' } },
    archer: { weapon: 'bow1', sub: '', top: 'tunic', cape: 'basic', hairBack: 'ponytail', dye: { ...l.dye, top: '#4f7a3a', cape: '#4f7a3a' } },
    priest: { weapon: 'mace1', sub: '', top: 'robe', cape: '', dye: { ...l.dye, top: '#e8e0d0', hair: '#e7c35c' } },
  };
  return { ...l, ...w[base] } as Look;
}
/** 직업이 정하는 무기·보조를 덮어씀 (전직·저장 불러오기 때) */
export function fixLook(look: Look, base: BaseJob): Look {
  const d = defaultLook(base);
  return { ...d, ...look, weapon: d.weapon, sub: d.sub, dye: { ...d.dye, ...look.dye } };
}

// ── 프레임 캐시 ──
type Frames = Record<AnimName, HTMLCanvasElement[]>;
const looks = new Map<string, Look>();
const frames = new Map<string, Frames | 'loading'>();
export const lookKey = (l: Look) => JSON.stringify(l);
function framesOf(k: string): Frames | null {
  const f = frames.get(k);
  if (f && f !== 'loading') return f;
  if (!f) {
    const l = looks.get(k);
    if (!l) return null;
    frames.set(k, 'loading');
    void Promise.all((Object.keys(ANIM) as AnimName[]).map((a) => composeAnim(l, a, { cleanHair: true }))).then((arr) => {
      const out = {} as Frames;
      (Object.keys(ANIM) as AnimName[]).forEach((a, i) => { out[a] = arr[i]; });
      frames.set(k, out);
    });
  }
  return null;
}

/** 캔버스 안 여백 (공격 때 앞으로 내미는 만큼) */
const PADX = 6, PADY = 2, CW = PX + PADX * 2, CH = PX + PADY;
/** 무대·아이콘용 캔버스 HTML. h = 표시 높이(px, 무대에선 --k 로 줄어듦). still = 움직이지 않음 */
export function pxCanvas(look: Look, h: number, o: { still?: boolean; stage?: boolean; cls?: string } = {}) {
  const k = lookKey(look);
  looks.set(k, look);
  const height = o.stage ? `calc(var(--k, 1) * ${h}px)` : `${h}px`;
  return `<canvas class="pxc ${o.cls ?? ''}" width="${CW}" height="${CH}" data-pxk="${encodeURIComponent(k)}"${o.still ? ' data-still="1"' : ''} style="height:${height}" aria-hidden="true"></canvas>`;
}

interface Live { cv: HTMLCanvasElement; k: string; anim: AnimName; t0: number; once: boolean; still: boolean; drawn: string }
const live = new Map<HTMLCanvasElement, Live>();
function attach(cv: HTMLCanvasElement) {
  if (live.has(cv) || !cv.dataset.pxk) return;
  live.set(cv, { cv, k: decodeURIComponent(cv.dataset.pxk), anim: 'idle', t0: performance.now(), once: false, still: !!cv.dataset.still, drawn: '' });
}
function scan(root: ParentNode) { root.querySelectorAll<HTMLCanvasElement>('canvas.pxc').forEach(attach); }

/** 동작 한 번 재생 (공격·맞음) 뒤 서 있기로 */
export function pxPlay(host: Element | null, anim: AnimName) {
  const cv = host?.querySelector<HTMLCanvasElement>('canvas.pxc');
  if (!cv) return;
  attach(cv);
  const l = live.get(cv)!;
  l.anim = anim; l.t0 = performance.now(); l.once = anim !== 'idle' && anim !== 'run';
}
/** 계속 도는 동작으로 (달리기 ↔ 서 있기) */
export function pxLoop(host: Element | null, anim: 'idle' | 'run') {
  const cv = host?.querySelector<HTMLCanvasElement>('canvas.pxc');
  if (!cv) return;
  attach(cv);
  const l = live.get(cv)!;
  if (l.anim !== anim && !l.once) { l.anim = anim; l.t0 = performance.now(); }
}

function tick(now: number) {
  for (const l of live.values()) {
    if (!l.cv.isConnected) { live.delete(l.cv); continue; }
    const f = framesOf(l.k);
    if (!f) continue;
    const a = ANIM[l.anim];
    let i = Math.max(0, Math.floor((now - l.t0) / a.ms));
    if (l.once && i >= a.frames.length) { l.anim = 'idle'; l.once = false; l.t0 = now; i = 0; }
    const anim = l.still ? 'idle' : l.anim;
    const idx = l.still ? 0 : i % ANIM[anim].frames.length;
    const key = `${anim}${idx}`;
    if (key === l.drawn) continue;
    l.drawn = key;
    const ctx = l.cv.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CW, CH);
    const m = motion(anim, idx);
    ctx.drawImage(f[anim][idx], PADX + m.dx, m.dy + PADY);
  }
  requestAnimationFrame(tick);
}
if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') {
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach((n) => { if (n instanceof HTMLElement) { if (n.matches('canvas.pxc')) attach(n as HTMLCanvasElement); else scan(n); } }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  requestAnimationFrame(tick);
  queueMicrotask(() => scan(document));
}
