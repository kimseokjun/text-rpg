import { pxPlay } from './pxHero';
import { SPRITES } from '../data/spriteManifest';
import { stageSkillFx } from './r4stage';
import { fxFor, AREA } from './skillfx';
/**
 * 모든 전투 공용 2D 무대 (횡스크롤): 왼쪽 적 · 오른쪽 파티, 위 보스 HP, 아래 파티 상태창, 기술 이름 배너, 피해 숫자·돌진·피격 연출.
 * 유닛 DOM 구조(.bar i · small · id)는 기존 setHp/setDead가 그대로 쓰도록 맞춤.
 */
export type StageTheme = 'crypt' | 'forest' | 'castle' | 'chamber' | 'gold' | 'crystal' | 'tower' | 'raid' | 'arena';

const BGS: Partial<Record<StageTheme, string>> = {};
const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
export function stageBg(theme: StageTheme): string {
  if (BGS[theme]) return BGS[theme]!;
  if (theme === 'crypt') {
    const arches = [22, 102, 182, 262].map((x) => `<g transform="translate(${x})">
      <path d="M-6 120V53H0V40H8V33H16V27H40V33H48V40H56V53H62V120Z" fill="#312737"/>
      <path d="M0 120V56H6V44H14V37H21V34H35V37H42V44H50V56H56V120Z" fill="#19151f"/>
      <path d="M12 116V74H16V67H39V74H43V116Z" fill="#24202b"/>
      <path d="M18 87H37M18 102H37" stroke="#342c3a" stroke-width="2"/>
    </g>`).join('');
    const bricks = Array.from({ length: 12 }, (_, row) => {
      const y = row * 10;
      return `<path d="M0 ${y}H320 M${row % 2 ? 10 : 30} ${y}v10 M${row % 2 ? 170 : 190} ${y}v10" stroke="#2e2634"/>`;
    }).join('');
    BGS.crypt = `<svg class="s2bg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="320" height="180" fill="#211b28"/>${bricks}${arches}
      <path d="M0 119H320V180H0Z" fill="#312831"/><path d="M0 120H320M0 139H320M0 162H320" stroke="#443543" stroke-width="2"/>
      <path d="M40 120l-30 60M100 120l-20 60M160 120v60M220 120l20 60M280 120l30 60" stroke="#3e303d"/>
    </svg>`;
    return BGS.crypt;
  }
  const P: Record<Exclude<StageTheme, 'crypt'>, { sky: [string, string, string]; far: string; mid: string; ground: string; line: string; deco: 'tree' | 'pillar' | 'crystal' | 'torch' | 'none' }> = {
    forest: { sky: ['#5a8ac8', '#9ac8e8', '#d8ecf0'], far: '#6a9a7a', mid: '#3a6a4a', ground: '#5a7a3a', line: '#7a9a4a', deco: 'tree' },
    castle: { sky: ['#2a1a2a', '#5a2a3a', '#8a4a4a'], far: '#3a2a3a', mid: '#2a1e2a', ground: '#4a3a3a', line: '#6a5050', deco: 'torch' },
    chamber: { sky: ['#0e0618', '#2a0e3a', '#4a1a5a'], far: '#1e0e2a', mid: '#160a20', ground: '#2a1a3a', line: '#5a3a7a', deco: 'pillar' },
    gold: { sky: ['#3a2a10', '#7a5a20', '#c89a40'], far: '#5a4a20', mid: '#3a2e14', ground: '#6a5a2a', line: '#a88a3a', deco: 'pillar' },
    crystal: { sky: ['#0e1a3a', '#1a3a6a', '#3a6aa0'], far: '#1a2a4a', mid: '#12203a', ground: '#2a3a5a', line: '#4a7ac0', deco: 'crystal' },
    tower: { sky: ['#1a1a2a', '#3a3a5a', '#6a6a8a'], far: '#2a2a3a', mid: '#1e1e2e', ground: '#3a3a4a', line: '#5a5a7a', deco: 'pillar' },
    raid: { sky: ['#2a0a0a', '#6a1a1a', '#c84a2a'], far: '#3a1010', mid: '#240a0a', ground: '#4a2020', line: '#8a3a2a', deco: 'torch' },
    arena: { sky: ['#4a6aa0', '#8aa8d0', '#d8e0e8'], far: '#8a7a6a', mid: '#6a5a4a', ground: '#a8906a', line: '#c8b08a', deco: 'none' },
  };
  const p = P[theme];
  const hills = (n: number, base: number, h: number, c: string, seed: number) => {
    let d = `M0 ${base}`;
    for (let i = 0; i <= n; i++) { const x = (i / n) * 320; d += ` L${x.toFixed(0)} ${(base - h * (0.4 + rnd(i + seed) * 0.6)).toFixed(0)}`; }
    return `<path d="${d} L320 ${base} Z" fill="${c}"/>`;
  };
  const deco = Array.from({ length: 7 }, (_, i) => {
    const x = 10 + i * 48 + rnd(i + 50) * 14, y = 112 + rnd(i + 70) * 6;
    if (p.deco === 'tree') return `<rect x="${x - 1.5}" y="${y - 10}" width="3" height="12" fill="#4a2e1a"/><circle cx="${x}" cy="${y - 16}" r="9" fill="#2f5a3a"/><circle cx="${x - 3}" cy="${y - 19}" r="5" fill="#3f7a4a"/>`;
    if (p.deco === 'pillar') return `<rect x="${x - 5}" y="${y - 40}" width="10" height="42" fill="${p.mid}"/><rect x="${x - 7}" y="${y - 42}" width="14" height="4" fill="${p.line}"/><rect x="${x - 7}" y="${y}" width="14" height="3" fill="${p.line}"/>`;
    if (p.deco === 'torch') return `<rect x="${x - 1}" y="${y - 22}" width="2" height="22" fill="#2a1a14"/><circle cx="${x}" cy="${y - 25}" r="3" fill="#ffb02a"/><circle cx="${x}" cy="${y - 25}" r="7" fill="#ffb02a" opacity=".2"/>`;
    if (p.deco === 'crystal') return `<polygon points="${x},${y - 26} ${x + 6},${y} ${x - 6},${y}" fill="#6ac8ff" opacity=".7"/><polygon points="${x + 8},${y - 14} ${x + 12},${y} ${x + 4},${y}" fill="#bfe8ff" opacity=".6"/>`;
    return '';
  }).join('');
  const tiles = Array.from({ length: 40 }, (_, i) => `<rect x="${Math.floor(rnd(i + 300) * 320)}" y="${124 + Math.floor(rnd(i + 400) * 54)}" width="${3 + Math.floor(rnd(i + 500) * 6)}" height="1.5" fill="${p.line}" opacity=".5"/>`).join('');
  BGS[theme] = `<svg class="s2bg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">
    <defs><linearGradient id="s2sky-${theme}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".6" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#s2sky-${theme})"/>
    ${hills(10, 100, 40, p.far, 1)}${hills(14, 118, 30, p.mid, 2)}${deco}
    <rect y="120" width="320" height="60" fill="${p.ground}"/><rect y="120" width="320" height="2" fill="${p.line}"/>${tiles}
  </svg>`;
  return BGS[theme]!;
}

/** 자리: 퍼센트 좌표 = 발 위치 (땅은 위에서 67%부터). 좌표는 적 왼쪽 기준이고 그릴 때 좌우를 뒤집어 파티는 왼쪽, 적은 오른쪽.
 *  전열은 상대 쪽(가운데)으로, 후열은 뒤쪽으로 20% 떨어진 줄에 세운다. */
export interface Pos { x: number; y: number }
/** 한 줄에 n명일 때 세로 자리 (위 = 화면 안쪽) */
const COL_Y: Record<number, number[]> = { 1: [84], 2: [77, 91], 3: [73, 83, 93], 4: [72, 79, 86, 93] };
/** 모바일(무대가 정사각형): 위아래 간격을 더 벌려 이름표·그림이 안 겹치게 */
const COL_Y_M: Record<number, number[]> = { 1: [84], 2: [74, 91], 3: [70, 80, 91], 4: [69, 76, 84, 91] };
const mobile = () => typeof window !== 'undefined' && window.matchMedia('(max-width:600px)').matches;
/** 같은 줄 안에서 살짝 엇갈리게 (겹침 방지) */
const ZIG = [-2, 2, -2, 2];
const COL_X = { p: { front: 60, back: 80 }, e: { front: 40, back: 20 } } as const;
/** 모바일: 앞줄끼리 조금 더 떨어지게 */
const COL_X_M = { p: { front: 63, back: 84 }, e: { front: 37, back: 16 } } as const;
function column(side: 'p' | 'e', row: 'front' | 'back', n: number): Pos[] {
  const m = mobile();
  const ys = (m ? COL_Y_M : COL_Y)[Math.min(4, Math.max(1, n))];
  const dir = side === 'p' ? 1 : -1;
  return Array.from({ length: n }, (_, i) => ({ x: (m ? COL_X_M : COL_X)[side][row] + dir * ZIG[i % 4] * (m ? 2 : 1), y: ys[i % ys.length] + (i >= 4 ? 4 : 0) }));
}
/** 줄 정보(전열/후열) 목록 → 자리 목록 (같은 순서) */
export function formation(side: 'p' | 'e', rows: ('front' | 'back')[]): Pos[] {
  const f = column(side, 'front', rows.filter((r) => r === 'front').length);
  const b = column(side, 'back', rows.filter((r) => r === 'back').length);
  let fi = 0, bi = 0;
  return rows.map((r) => (r === 'front' ? f[fi++] : b[bi++]));
}
/** 몬스터 무리: 앞줄 최대 3, 나머지 뒷줄. 보스가 있으면 보스는 뒤 가운데, 졸개는 전부 앞줄 */
export function enemyFormation(n: number, withBoss: boolean): Pos[] {
  if (withBoss) return column('e', 'front', n).map((p) => ({ ...p, x: p.x + 4 }));
  return formation('e', Array.from({ length: n }, (_, i) => (i < 3 ? 'front' : 'back')));
}
/** 일일 던전의 큰 몬스터는 가로로 엇갈려 배치한다. */
const DAILY_X: Record<number, number[]> = { 1: [32], 2: [18, 39], 3: [17, 39, 28], 4: [16, 36, 24, 43] };
export function dailyEnemyFormation(n: number): Pos[] {
  const count = Math.min(n, 4);
  const ys = (mobile() ? COL_Y_M : COL_Y)[count];
  return Array.from({ length: n }, (_, i) => ({ x: DAILY_X[count][i % count], y: ys[i % count] }));
}
/** 실시간 사냥 몹 자리: 영웅과 같은 땅 높이(84%) 중심으로 앞뒤 엇갈림 (위로 붕 뜨지 않게) */
export const RT_POS: Pos[] = [{ x: 38, y: 85 }, { x: 25, y: 79 }, { x: 25, y: 92 }, { x: 12, y: 85 }, { x: 12, y: 93 }];
export const BOSS_POS: Pos = { x: 18, y: 88 };
/** 싸움 중에 불려 나온 졸개 (빈자리 쪽) */
export const SUMMON_POS: Pos[] = [{ x: 30, y: 74 }, { x: 30, y: 93 }, { x: 8, y: 76 }, { x: 8, y: 93 }, { x: 46, y: 84 }];

/** 그림 스프라이트 (public/sprites/<key>.webp). 없으면 null → 기존 도트 그림 사용.
 *  h = PC 기준 표시 높이(px). 모바일은 .s2 의 --k 로 줄어듦. 공격 자세가 있으면 겹쳐 두고 공격 순간에만 보임 */
export function spriteImg(key: string, h: number): string | null {
  const sp = SPRITES[key]; if (!sp) return null;
  const idle = `<img class="s2i" src="./sprites/${key}.webp" alt="" style="height:calc(var(--k, 1) * ${h}px)" draggable="false">`;
  const px = (v: number) => `calc(var(--k, 1) * ${Math.round((h * v) / sp.h)}px)`;
  const atk = sp.ah ? `<img class="s2i s2atk" src="./sprites/${key}_atk.webp" alt="" style="height:${px(sp.ah)};right:${px(sp.ar ?? 0)};bottom:${px(sp.ab ?? 0)}" draggable="false" loading="eager">` : '';
  return idle + atk;
}
const CRYPT_PIXELS: Readonly<Record<string, number>> = {
  rat: 48, skeleton: 48, bat: 48, ghoul: 48, skeletonKnight: 64, morten: 96,
};

/** 시즌 2 몬스터 시트의 칸 순서: 대기 2, 공격 3, 피격 1. */
export function monsterPixel(id: string): string | null {
  const size = CRYPT_PIXELS[id];
  if (!size) return null;
  return `<span class="s2-mon-pixel" aria-hidden="true" style="--frame-size:${size}px;background-image:url(./sprites/px/mon/${id}.png)"></span>`;
}
const monsterMotion = new WeakMap<HTMLElement, Animation>();
export function playMonsterPixel(unit: HTMLElement, pose: 'attack' | 'hit', duration: number) {
  const sprite = unit.querySelector<HTMLElement>('.s2-mon-pixel');
  if (!sprite || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  monsterMotion.get(sprite)?.cancel();
  const frames = pose === 'attack' ? [2, 3, 4] : [5];
  const keyframes = frames.map((frame, i) => ({ backgroundPosition: `${20 * frame}% 0`, offset: i / frames.length, easing: 'steps(1,end)' }));
  keyframes.push({ ...keyframes.at(-1)!, offset: 1 });
  monsterMotion.set(sprite, sprite.animate(keyframes, { duration }));
}

/** 몬스터별 크기 (기본 1). 작은 짐승은 작게 */
const MON_SIZE: Record<string, number> = {
  treasureGoblin: 0.75, mimic: 0.72, stoneBeetle: 0.64, crystalSpirit: 0.7, trainingDummy: 0.82,
  goldGolem: 1.12, shardGolem: 1.16, rockGiant: 1.2,
  // 작은 짐승·벌레·떠다니는 것
  rat: 0.55, bat: 0.62, crystalBat: 0.62, volcBat: 0.62, vampireBat: 0.62, mosquito: 0.6, imp: 0.7, eggCluster: 0.65,
  swampToad: 0.7, salamander: 0.6, venomSpider: 0.65, webSpider: 0.7, frostWolf: 0.75, hellhound: 0.75, chaosHound: 0.75,
  spirit: 0.75, iceSpirit: 0.8, coreSpirit: 0.75, chaosEcho: 0.85, wardStone: 0.8, grimoire: 0.75, rotVine: 0.8,
  kobold: 0.82, bomberKobold: 0.82, lesserDemon: 0.88,
  // 큰 것
  skeletonKnight: 1.08, statue: 1.1, caveGolem: 1.15, ironGolem: 1.12, yeti: 1.2, lavaGolem: 1.15, coralGolem: 1.15,
  siegeGolem: 1.12, gargoyle: 1.1, inkGolem: 1.1, hellTitan: 1.2, nightmare: 1.1,
};
export const JOB_SPRITE_H = 116;
export function monSpriteH(id: string, boss?: boolean, elite?: boolean) {
  return Math.round((boss ? 210 : 108 * (elite ? 1.12 : 1)) * (MON_SIZE[id] ?? 1));
}

export function stageShell(theme: StageTheme) {
  return `<div class="s2" id="s2" data-theme="${theme}">${stageBg(theme)}
    <div class="s2boss" id="s2boss" hidden><b id="s2bossName"></b><div class="s2bossbar"><i></i></div><small></small></div>
    <div class="s2cap" id="s2cap"></div>
    <div class="s2units" id="eside"></div><div class="s2units" id="pside"></div>
    <div class="s2fx" id="s2fx"></div>
  </div>
  <div class="s2status" id="s2status"></div>`;
}

/** 유닛 하나 (적/파티 공통). 기존 setHp가 찾는 .bar i 와 small 을 포함 */
export function unitBox(o: { id: string; name: string; icon: string; hp: number; max: number; dead: boolean; side: 'p' | 'e'; boss?: boolean; pos: Pos; owner?: string }) {
  const p = o.boss ? BOSS_POS : o.pos;
  const pct = Math.max(0, Math.min(100, (o.hp / Math.max(1, o.max)) * 100));
  return `<div class="s2u ${o.side} ${o.boss ? 'boss' : ''} ${o.dead ? 'dead' : ''}" id="${o.id}" data-name="${o.name.replace(/"/g, '&quot;')}" style="left:${100 - p.x}%;top:${p.y}%;z-index:${Math.round(p.y)}">
    <div class="s2spr">${o.icon}</div>
    <div class="s2tag"><span class="s2n">${o.name}${o.owner ? ` <i>${o.owner}</i>` : ''}</span><div class="bar"><i style="width:${pct}%"></i></div><small>${Math.round(o.hp)}/${o.max}</small></div>
  </div>`;
}

// ───── 연출 ─────
const el = (name: string) => document.querySelector<HTMLElement>(`#s2 .s2u[data-name="${CSS.escape(name)}"]`);
const fxLayer = () => document.getElementById('s2fx');
function at(e: HTMLElement) { return { x: parseFloat(e.style.left), y: parseFloat(e.style.top) }; }
export function fxCaption(text: string, side: 'p' | 'e') {
  const c = document.getElementById('s2cap'); if (!c) return;
  c.className = `s2cap on ${side}`; c.textContent = text;
  clearTimeout(Number(c.dataset.t)); c.dataset.t = String(setTimeout(() => (c.className = 's2cap'), 1300));
}
export function fxLunge(actor: string, fast: boolean) {
  const a = el(actor); if (!a) return;
  const dir = a.classList.contains('p') ? 1 : -1;
  const spr = a.querySelector<HTMLElement>('.s2spr'); if (!spr) return;
  const ms = fast ? 180 : 320;
  const px = !!spr.querySelector('canvas.pxc');
  const flip = a.classList.contains('p') && !px ? ' scaleX(-1)' : ''; // 캐릭(왼쪽)은 좌우 뒤집힌 채로 움직여야 함 (픽셀 캐릭은 원래 오른쪽을 봄)
  if (px) pxPlay(spr, 'atk');
  playMonsterPixel(spr, 'attack', ms);
  spr.animate([{ transform: `translateX(0)${flip}` }, { transform: `translateX(${dir * 28}px)${flip}` }, { transform: `translateX(0)${flip}` }], { duration: ms, easing: 'ease-out' });
  // 공격 자세 그림이 있으면 그 순간만 바꿔 보임
  if (spr.querySelector('.s2atk')) { spr.classList.add('atking'); setTimeout(() => spr.classList.remove('atking'), ms + 60); }
}
/** 기본 공격 이펙트: 전사 베기 · 궁수 화살 · 마법사 마력탄 · 성직자 빛 구슬 · 몹 할퀴기 */
export type BasicFx = 'warrior' | 'mage' | 'archer' | 'priest' | 'mob';
export function fxBasic(from: string, to: string, kind: BasicFx, crit: boolean, fast: boolean) {
  const a = el(from), t = el(to), L = fxLayer();
  if (!a || !t || !L || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const pa = at(a), pt = at(t);
  const lift = (e: HTMLElement) => (e.classList.contains('boss') ? 16 : 7);
  const ax = pa.x, ay = pa.y - lift(a), tx = pt.x + (Math.random() * 3 - 1.5), ty = pt.y - lift(t) + (Math.random() * 3 - 1.5);
  const k = fast ? 0.6 : 1;
  const put = (cls: string, x: number, y: number) => { const d = document.createElement('div'); d.className = `bfx ${cls}${crit ? ' crit' : ''}`; d.style.left = `${x}%`; d.style.top = `${y}%`; L.appendChild(d); return d; };
  const burst = (cls: string, delay: number) => setTimeout(() => {
    if (!L.isConnected) return;
    const impact = put(cls, tx, ty);
    const sparks = put(`sparks ${kind}`, tx, ty);
    setTimeout(() => { impact.remove(); sparks.remove(); }, 420 * k);
  }, delay);
  if (kind === 'warrior' || kind === 'mob') {
    const d = put(kind === 'mob' ? 'claw' : 'slash', tx, ty);
    d.style.setProperty('--r', `${kind === 'mob' ? 200 + Math.random() * 30 : -30 + Math.random() * 40}deg`);
    setTimeout(() => d.remove(), 380 * k);
    burst(kind === 'mob' ? 'scratch-hit' : 'spark', 42 * k);
    return;
  }
  const L2 = L.getBoundingClientRect();
  const dx = ((tx - ax) / 100) * L2.width, dy = ((ty - ay) / 100) * L2.height;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const cls = kind === 'archer' ? 'arrow' : kind === 'mage' ? 'bolt' : 'holy';
  const d = put(cls, ax, ay);
  const ms = (kind === 'archer' ? 160 : 220) * k;
  d.animate([{ transform: `translate(-50%,-50%) translate(0,0) rotate(${ang}deg)` }, { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${ang}deg)` }], { duration: ms, easing: 'linear', fill: 'forwards' });
  setTimeout(() => d.remove(), ms);
  burst(kind === 'archer' ? 'spark' : kind === 'mage' ? 'pop' : 'cross', ms);
}
export function fxNumber(target: string, text: string, kind: 'dmg' | 'crit' | 'heal' | 'miss' | 'gold') {
  const t = el(target), L = fxLayer(); if (!t || !L) return;
  const p = at(t);
  const n = document.createElement('div');
  n.className = `s2num ${kind}`; n.textContent = text;
  const damage = kind === 'dmg' || kind === 'crit';
  if (damage) {
    for (const old of L.querySelectorAll<HTMLElement>('.s2num[data-target]')) {
      if (old.dataset.target === target) old.remove();
    }
    n.dataset.target = target;
  }
  n.style.left = `${Math.max(8, Math.min(92, p.x))}%`;
  n.style.top = `${p.y - (t.classList.contains('boss') ? 37 : 25)}%`;
  L.appendChild(n); setTimeout(() => n.remove(), 720);
  if (damage) {
    const s = t.querySelector('.s2spr'), px = !!s?.querySelector('canvas.pxc'), f = t.classList.contains('p') && !px ? ' scaleX(-1)' : '';
    if (px) pxPlay(s, 'hit');
    s?.animate([{ transform: `translateX(0)${f}`, filter: 'brightness(3)' }, { transform: `translateX(-4px)${f}` }, { transform: `translateX(4px)${f}` }, { transform: `translateX(0)${f}`, filter: 'none' }], { duration: 260 });
  }
}
export function fxBossBar(name: string | null, hp = 0, max = 1) {
  const b = document.getElementById('s2boss'); if (!b) return;
  if (!name) { b.hidden = true; return; }
  b.hidden = false;
  b.querySelector('#s2bossName')!.textContent = name;
  (b.querySelector('.s2bossbar i') as HTMLElement).style.width = `${Math.max(0, Math.min(100, (hp / max) * 100))}%`;
  b.querySelector('small')!.textContent = `${Math.max(0, Math.round(hp)).toLocaleString('ko-KR')} / ${max.toLocaleString('ko-KR')}`;
}
/** 아래 파티 상태창 */
export function statusPanel(rows: { name: string; hp: number; max: number; mp?: number; mpMax?: number; dead: boolean; icon: string }[]) {
  const s = document.getElementById('s2status'); if (!s) return;
  s.innerHTML = rows.map((r) => `<div class="s2row ${r.dead ? 'dead' : ''}" data-name="${r.name.replace(/"/g, '&quot;')}"><span class="s2ri">${r.icon}</span><b>${r.name}</b>
    <span class="s2lbl">HP</span><div class="s2hp"><i style="width:${Math.max(0, Math.min(100, (r.hp / Math.max(1, r.max)) * 100))}%"></i></div><small>${Math.round(r.hp)}</small>
    ${r.mpMax ? `<span class="s2lbl">MP</span><div class="s2mpb"><i style="width:${Math.max(0, Math.min(100, ((r.mp ?? 0) / r.mpMax) * 100))}%"></i></div><small>${Math.round(r.mp ?? 0)}</small>` : ''}</div>`).join('');
}
/** 상태창 MP 갱신 (스킬을 쓸 때마다) */
export function statusMp(name: string, mp: number, max: number) {
  const r = document.querySelector<HTMLElement>(`#s2status .s2row[data-name="${CSS.escape(name)}"]`); if (!r) return;
  const b = r.querySelector<HTMLElement>('.s2mpb i'); if (!b) return;
  b.style.width = `${Math.max(0, Math.min(100, (mp / Math.max(1, max)) * 100))}%`;
  const smalls = r.querySelectorAll('small'); if (smalls[1]) smalls[1].textContent = String(Math.max(0, Math.round(mp)));
}
export function statusHp(name: string, hp: number, max: number, dead?: boolean) {
  const r = document.querySelector<HTMLElement>(`#s2status .s2row[data-name="${CSS.escape(name)}"]`); if (!r) return;
  (r.querySelector('.s2hp i') as HTMLElement).style.width = `${Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100))}%`;
  r.querySelector('small')!.textContent = String(Math.max(0, Math.round(hp)));
  if (dead !== undefined) r.classList.toggle('dead', dead);
}

/** 스킬 이펙트 (4인 레이드와 같은 연출). 이름으로 유닛을 찾고, 같은 편·상대 편은 무대 클래스(p/e)로 나눔 */
export async function fxSkill(skill: string, actor: string, targets: string[], o: { heal?: boolean; crit?: boolean; fast?: boolean }) {
  const host = document.getElementById('s2'), layer = fxLayer(), a = el(actor);
  if (!host || !layer || !a) return;
  const ts = [...new Set(targets)].map(el).filter((x): x is HTMLElement => !!x);
  const side = (e: HTMLElement) => [...host.querySelectorAll<HTMLElement>(`.s2u.${e.classList.contains('e') ? 'e' : 'p'}:not(.dead)`)];
  const mine = a.classList.contains('p');
  const spec = fxFor(skill, a.classList.contains('boss'));
  if (mine) pxPlay(a.querySelector('.s2spr'), 'atk');
  const signature = mine && signatureSkill(skill, layer, a, ts, side(a), spec, !!o.fast);
  if (signature) {
    await signature;
    if (layer.isConnected) fxImpact(layer, spec, ts, !!o.crit);
    return;
  }
  // 표식과 시간 정지는 피해 로그 없이도 대상 쪽에 표시한다.
  const visualTargets = ts.length || (spec.style !== 'seal' && spec.style !== 'blizzard') ? ts
    : [...host.querySelectorAll<HTMLElement>(`.s2u.${mine ? 'e' : 'p'}:not(.dead)`)].slice(0, 1);
  await stageSkillFx({ host, layer, spr: '.s2spr', side }, skill, a, visualTargets, { ...o, boss: a.classList.contains('boss') });
  if (mine && !o.heal && layer.isConnected) fxImpact(layer, spec, ts, !!o.crit);
}

/** 대표 스킬은 공통 원형 충격파 대신 각자의 움직임을 사용한다. */
function signatureSkill(skill: string, layer: HTMLElement, actor: HTMLElement, targets: HTMLElement[],
  allies: HTMLElement[], spec: ReturnType<typeof fxFor>, fast: boolean): Promise<void> | null {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const duration = (ms: number) => reduced ? 110 : Math.round(ms * (fast ? .72 : 1));
  const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
  const point = (unit: HTMLElement) => {
    // 스프라이트 전체 박스의 중심은 투명 여백을 포함한다. 발 기준으로 타격 높이를 잡는다.
    const p = at(unit);
    return { x: p.x, y: p.y - (unit.classList.contains('boss') ? 18 : 12) };
  };
  const put = (kind: string, x: number, y: number, ms: number, delay = 0) => {
    const node = document.createElement('i');
    node.className = `signature-fx signature-${kind}`;
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    node.style.setProperty('--c1', spec.c1);
    node.style.setProperty('--c2', spec.c2);
    node.style.animationDuration = `${ms}ms`;
    node.style.animationDelay = `${delay}ms`;
    layer.appendChild(node);
    setTimeout(() => node.remove(), ms + delay);
    return node;
  };

  switch (skill) {
    case '회전 베기': {
      const p = point(actor), ms = duration(260);
      put('sweep', p.x, p.y, ms);
      return sleep(ms);
    }
    case '번개': {
      const ms = duration(215);
      for (const target of targets) {
        const p = point(target);
        put('lightning', p.x, p.y, ms);
        if (!reduced) put('thunder-ring', p.x, p.y, duration(290), ms * .35);
      }
      return sleep(targets.length ? ms * .55 : 0);
    }
    case '연사': {
      const target = targets[0];
      if (!target) return Promise.resolve();
      const from = point(actor), to = point(target), ms = duration(140);
      const { width, height } = layer.getBoundingClientRect();
      const dx = (to.x - from.x) * width / 100, dy = (to.y - from.y) * height / 100;
      const spacing = reduced ? 0 : duration(54);
      for (let i = 0; i < (reduced ? 1 : 3); i++) {
        const arrow = put('arrow', reduced ? to.x : from.x, (reduced ? to.y : from.y) + i * .8, ms, i * spacing);
        arrow.style.setProperty('--dx', `${dx}px`);
        arrow.style.setProperty('--dy', `${dy}px`);
        arrow.style.setProperty('--aim', `${Math.atan2(dy, dx)}rad`);
      }
      return sleep(ms + 2 * spacing);
    }
    case '신성 보호막': {
      for (const ally of allies) {
        const p = point(ally);
        put('shield', p.x, p.y + 4, duration(820));
        if (!reduced) put('shield-ring', p.x, p.y + 16, duration(530));
      }
      return Promise.resolve();
    }
    default: return null;
  }
}

/** 화면 전체 번쩍임 대신 맞은 위치에 짧은 픽셀 타격점을 표시한다. */
function fxImpact(layer: HTMLElement, spec: ReturnType<typeof fxFor>, targets: HTMLElement[], crit: boolean) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const heavy = !!spec.big || !!AREA[spec.style] || crit;
  for (const target of targets) {
    if (!target.isConnected || !target.classList.contains('e')) continue;
    const p = at(target);
    const hit = document.createElement('i');
    hit.className = `skill-hit ${heavy ? 'strong' : ''} fx-${spec.style}`;
    hit.style.left = `${p.x}%`;
    hit.style.top = `${p.y - (target.classList.contains('boss') ? 16 : 7)}%`;
    hit.style.setProperty('--c1', spec.c1);
    hit.style.setProperty('--c2', spec.c2);
    layer.appendChild(hit);
    setTimeout(() => hit.remove(), 320);
  }
}
