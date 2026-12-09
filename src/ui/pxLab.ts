// 시즌 2 커마 실험실 (px.html). 게임 빌드에는 들어가지 않는다.
import { ANIM, AnimName, DEFAULT_LOOK, Look, Layer, PX, PX_OPTIONS, composeAnim, motion, setPxUrl } from './pxAvatar';

const W = window as unknown as { __PX_DATA?: Record<string, string> };
if (W.__PX_DATA) setPxUrl((k) => W.__PX_DATA![k] ?? `sprites/px/${k}.png`);
const urlOf = (k: string) => W.__PX_DATA?.[k] ?? `sprites/${k}`;

const LABEL: Record<Layer, string> = {
  body: '체형', face: '얼굴', hair: '앞머리', hairBack: '뒷머리', top: '상의', bottom: '하의',
  shoes: '신발', cape: '망토', head: '모자', weapon: '무기', sub: '보조',
};
const NAME: Record<string, string> = {
  a: 'A', b: 'B', basic: '기본', smile: '웃음', sharp: '날카로움', short: '짧은 머리', bang: '일자', page: '덮은 머리',
  bob: '단발', ponytail: '포니테일', long: '긴 머리', tunic: '튜닉', robe: '로브', pants: '바지', skirt: '치마',
  boots: '부츠', hood: '후드', sword1: '검', staff1: '지팡이', bow1: '활', mace1: '메이스', lantern: '등불', folio: '책',
  shield1: '방패', '': '없음',
};
const SWATCH: Record<keyof Look['dye'], string[]> = {
  skin: ['#f6d2b4', '#e8b890', '#c98d64', '#8d5a3c'],
  hair: ['#6b4a2a', '#2b2430', '#e8e0d0', '#e7c35c', '#c4483e', '#7fc8a0', '#5a6fd0', '#d88ab8'],
  top: ['#3f6fd1', '#8d2f3a', '#4f7a3a', '#e8e0d0', '#5a3a8a', '#2b2430'],
  bottom: ['#4a3a30', '#2b2430', '#3f4f7a', '#8d2f3a', '#e8e0d0'],
  shoes: ['#5a3a28', '#2b2430', '#8d6a3a'],
  cape: ['#8d2f3a', '#3f6fd1', '#2b2430', '#e7c35c', '#4f7a3a'],
  head: ['#4a5a3a', '#2b2430', '#8d2f3a', '#e8e0d0'],
};
const DYE_LABEL: Record<keyof Look['dye'], string> = { skin: '피부', hair: '머리', top: '상의', bottom: '하의', shoes: '신발', cape: '망토', head: '모자' };

const look: Look = JSON.parse(JSON.stringify(DEFAULT_LOOK));
let anim: AnimName = 'idle';
let clean = true;
let scale = 4;
let frames: HTMLCanvasElement[] = [];
let tick = 0;

const app = document.getElementById('app')!;

function controls() {
  const parts = (Object.keys(PX_OPTIONS) as Layer[]).map((l) => `
    <label class="row"><span>${LABEL[l]}</span>
      <select data-part="${l}">${PX_OPTIONS[l].map((v) => `<option value="${v}"${(look[l] ?? '') === v ? ' selected' : ''}>${NAME[v] ?? v}</option>`).join('')}</select>
    </label>`).join('');
  const dyes = (Object.keys(SWATCH) as (keyof Look['dye'])[]).map((k) => `
    <div class="row"><span>${DYE_LABEL[k]}</span><div class="sw">${SWATCH[k].map((c) =>
      `<button type="button" aria-label="${DYE_LABEL[k]} ${c}" data-dye="${k}" data-c="${c}" class="${look.dye[k] === c ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div></div>`).join('');
  return `
    <section class="card"><h2>동작</h2><div class="seg">${(Object.keys(ANIM) as AnimName[]).map((a) =>
      `<button type="button" data-anim="${a}" class="${a === anim ? 'on' : ''}">${{ idle: '서 있기', run: '달리기', atk: '공격', hit: '맞음' }[a]}</button>`).join('')}</div>
      <div class="seg">
        <button type="button" data-clean="1" class="${clean ? 'on' : ''}">머리 정리 후</button>
        <button type="button" data-clean="0" class="${!clean ? 'on' : ''}">정리 전 (원본)</button>
      </div>
      <div class="seg">${[3, 4, 6].map((s) => `<button type="button" data-scale="${s}" class="${s === scale ? 'on' : ''}">${s}배</button>`).join('')}
        <button type="button" data-rand="1">랜덤</button></div>
    </section>
    <section class="card"><h2>부위</h2>${parts}</section>
    <section class="card"><h2>염색</h2>${dyes}</section>`;
}

function render() {
  app.innerHTML = `
    <header><h1>시즌 2 커마 실험실</h1><p>Codex 샘플 조각을 겹치고 염색한 결과야. 동작·머리 정리 전후를 비교해봐.</p></header>
    <div class="stage" id="stage">
      <canvas id="me" width="${PX * scale}" height="${PX * scale}"></canvas>
      <div class="mons">
        <figure><canvas id="m-slime"></canvas><figcaption>새 슬라임</figcaption></figure>
        <figure><canvas id="m-skeleton"></canvas><figcaption>새 해골 병사</figcaption></figure>
        <figure><img id="old" alt="시즌 1 해골 병사" src="${urlOf('mon/skeleton.webp')}"><figcaption>시즌 1 해골</figcaption></figure>
      </div>
    </div>
    ${controls()}`;
  bind();
  rebuild();
}

async function rebuild() {
  frames = await composeAnim(look, anim, { cleanHair: clean });
  tick = 0;
}

function bind() {
  app.querySelectorAll<HTMLSelectElement>('select[data-part]').forEach((s) => s.addEventListener('change', () => {
    const l = s.dataset.part as Layer;
    if (s.value) look[l] = s.value; else delete look[l];
    rebuild();
  }));
  app.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
    const d = b.dataset;
    if (d.dye) look.dye[d.dye as keyof Look['dye']] = d.c!;
    else if (d.anim) anim = d.anim as AnimName;
    else if (d.clean) clean = d.clean === '1';
    else if (d.scale) scale = +d.scale;
    else if (d.rand) {
      (Object.keys(PX_OPTIONS) as Layer[]).forEach((l) => {
        const v = PX_OPTIONS[l][Math.floor(Math.random() * PX_OPTIONS[l].length)];
        if (v) look[l] = v; else delete look[l];
      });
      (Object.keys(SWATCH) as (keyof Look['dye'])[]).forEach((k) => { look.dye[k] = SWATCH[k][Math.floor(Math.random() * SWATCH[k].length)]; });
    }
    render();
  }));
}

// 몬스터 시트 (idle 2 + atk 3 + hit 1)
const monImgs: Record<string, HTMLImageElement> = {};
for (const m of ['slime', 'skeleton']) { const i = new Image(); i.src = W.__PX_DATA?.[`mon/${m}`] ?? `sprites/px/mon/${m}.png`; monImgs[m] = i; }

function loop() {
  const me = document.getElementById('me') as HTMLCanvasElement | null;
  if (me && frames.length) {
    const ms = ANIM[anim].ms;
    const i = Math.floor(tick / ms) % frames.length;
    const { dx, dy } = motion(anim, i);
    const x = me.getContext('2d')!;
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, me.width, me.height);
    x.drawImage(frames[i], dx * scale, dy * scale, PX * scale, PX * scale);
  }
  for (const m of ['slime', 'skeleton']) {
    const c = document.getElementById(`m-${m}`) as HTMLCanvasElement | null, img = monImgs[m];
    if (!c || !img.complete || !img.width) continue;
    c.width = PX * scale; c.height = PX * scale;
    const x = c.getContext('2d')!;
    x.imageSmoothingEnabled = false;
    const f = Math.floor(tick / 480) % 2;
    x.save(); x.translate(c.width, 0); x.scale(-1, 1);
    x.drawImage(img, f * PX, 0, PX, PX, 0, 0, PX * scale, PX * scale);
    x.restore();
  }
  const old = document.getElementById('old') as HTMLImageElement | null;
  if (old) old.style.height = `${PX * scale}px`;
  tick += 16;
  requestAnimationFrame(loop);
}

render();
requestAnimationFrame(loop);
