// 시즌 2 픽셀 아바타: 부위 시트(528×48, 11프레임)를 겹치고 염색한다. 규격은 docs/ART_SPEC.md 8장.

export const PX = 48;
export const LAYERS = ['cape', 'body', 'bottom', 'shoes', 'top', 'face', 'hairBack', 'hair', 'head', 'weapon', 'sub'] as const;
export type Layer = (typeof LAYERS)[number];

export const ANIM = {
  idle: { frames: [0, 1], ms: 480 },
  run: { frames: [2, 3, 4, 5], ms: 120 },
  atk: { frames: [6, 7, 8, 9], ms: 90 },
  hit: { frames: [10], ms: 300 },
} as const;
export type AnimName = keyof typeof ANIM;

/** 염색 대상 부위 → 어느 색 슬롯을 쓰는지 */
const DYE_SLOT: Partial<Record<Layer, keyof Dye>> = {
  cape: 'cape', bottom: 'bottom', shoes: 'shoes', top: 'top', hair: 'hair', hairBack: 'hair', head: 'head', body: 'skin',
};

export interface Dye { skin: string; hair: string; top: string; bottom: string; shoes: string; cape: string; head: string }
export type Look = Partial<Record<Layer, string>> & { dye: Dye };

const GRAY = ['#e0e0e0', '#a0a0a0', '#606060'];
const SKIN = ['#f0d0b0', '#d8a880', '#a87858'];

// ── 색 ────────────────────────────────────────────
function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l * 255, l * 255, l * 255].map(Math.round) as [number, number, number];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t: number) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)) as [number, number, number];
}
/** 기본색 하나로 밝음·기본·어둠 3단계를 만든다. 어둠은 색조를 살짝 차갑게 돌린다. */
export function ramp(base: string): [number, number, number][] {
  const [h, s, l] = rgbHsl(...hexRgb(base));
  return [
    hslRgb(h + 0.01, Math.max(0, s - 0.05), Math.min(0.92, l + 0.16)),
    hslRgb(h, s, l),
    hslRgb(h - 0.03, Math.min(1, s + 0.08), Math.max(0.08, l - 0.2)),
  ];
}

// ── 시트 로드 ─────────────────────────────────────
const sheets = new Map<string, Promise<ImageData | null>>();
let urlFor = (key: string) => `sprites/px/${key}.png`;
export function setPxUrl(fn: (key: string) => string) { urlFor = fn; sheets.clear(); }

function loadSheet(key: string): Promise<ImageData | null> {
  let p = sheets.get(key);
  if (!p) {
    p = new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        const x = c.getContext('2d', { willReadFrequently: true })!;
        x.drawImage(img, 0, 0);
        res(x.getImageData(0, 0, c.width, c.height));
      };
      img.onerror = () => res(null);
      img.src = urlFor(key);
    });
    sheets.set(key, p);
  }
  return p;
}

// ── 머리카락 정리 (외톨이 픽셀 제거 + 다수결로 명암 덩어리 만들기) ──
const tone = (d: Uint8ClampedArray, i: number, set: string[]) => {
  if (d[i + 3] === 0) return -1;
  const h = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  return set.indexOf(h);
};
export function cleanSheet(src: ImageData): ImageData {
  const W = src.width, H = src.height;
  let d = new Uint8ClampedArray(src.data);
  const inFrame = (x: number, nx: number) => Math.floor(x / PX) === Math.floor(nx / PX) && nx >= 0 && nx < W;
  for (let pass = 0; pass < 2; pass++) {
    const o = new Uint8ClampedArray(d);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!d[i + 3]) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || !inFrame(x, x + dx) || y + dy < 0 || y + dy >= H) continue;
        if (d[((y + dy) * W + x + dx) * 4 + 3]) n++;
      }
      if (n <= 2) o[i + 3] = 0;
    }
    d = o;
  }
  for (let pass = 0; pass < 4; pass++) {
    const o = new Uint8ClampedArray(d);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, t = tone(d, i, GRAY);
      if (t < 0) continue;
      const cnt = [0, 0, 0];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!inFrame(x, x + dx) || y + dy < 0 || y + dy >= H) continue;
        const u = tone(d, ((y + dy) * W + x + dx) * 4, GRAY);
        if (u >= 0) cnt[u]++;
      }
      const best = cnt.indexOf(Math.max(...cnt));
      if (best !== t && cnt[best] >= 4) {
        const [r, g, b] = hexRgb(GRAY[best]);
        o[i] = r; o[i + 1] = g; o[i + 2] = b;
      }
    }
    d = o;
  }
  return new ImageData(d, W, H);
}

// ── 조합 ──────────────────────────────────────────
export interface ComposeOpts { cleanHair?: boolean }

/** 한 프레임(48×48)을 그린 캔버스를 돌려준다. */
export async function composeFrame(look: Look, frame: number, opts: ComposeOpts = {}): Promise<HTMLCanvasElement> {
  const out = document.createElement('canvas');
  out.width = PX; out.height = PX;
  const ctx = out.getContext('2d')!;
  const img = ctx.createImageData(PX, PX);
  const od = img.data;
  const parts = await Promise.all(LAYERS.map(async (layer) => {
    const id = look[layer];
    if (!id) return null;
    let sh = await loadSheet(`${layer}/${id}`);
    if (sh && opts.cleanHair && (layer === 'hair' || layer === 'hairBack')) sh = cleanSheet(sh);
    return sh ? { layer, sh } : null;
  }));
  for (const p of parts) {
    if (!p) continue;
    const slot = DYE_SLOT[p.layer];
    const src = slot === 'skin' ? SKIN : GRAY;
    const to = slot ? ramp(look.dye[slot]) : null;
    const W = p.sh.width, sd = p.sh.data;
    const fx = Math.min(frame, Math.floor(W / PX) - 1) * PX;
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
      const si = (y * W + fx + x) * 4;
      if (!sd[si + 3]) continue;
      const oi = (y * PX + x) * 4;
      const t = to ? tone(sd, si, src) : -1;
      if (to && t >= 0) { od[oi] = to[t][0]; od[oi + 1] = to[t][1]; od[oi + 2] = to[t][2]; }
      else { od[oi] = sd[si]; od[oi + 1] = sd[si + 1]; od[oi + 2] = sd[si + 2]; }
      od[oi + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

/** 한 동작의 모든 프레임을 미리 만든다. */
export async function composeAnim(look: Look, anim: AnimName, opts: ComposeOpts = {}) {
  return Promise.all(ANIM[anim].frames.map((f) => composeFrame(look, f, opts)));
}

/** 코드로 붙이는 움직임: 동작·프레임 번호 → 위치 오프셋(px, 원본 픽셀 단위) */
export function motion(anim: AnimName, i: number): { dx: number; dy: number } {
  if (anim === 'run') return { dx: 0, dy: [0, -1, 0, -1][i % 4] };
  if (anim === 'atk') return { dx: [0, 1, 3, 1][i % 4], dy: 0 };
  if (anim === 'hit') return { dx: -2, dy: 0 };
  return { dx: 0, dy: 0 };
}

export const DEFAULT_LOOK: Look = {
  body: 'a', face: 'basic', hair: 'short', hairBack: 'bob', top: 'tunic', bottom: 'pants', shoes: 'boots',
  cape: 'basic', weapon: 'sword1', sub: 'shield1',
  dye: { skin: '#e8b890', hair: '#6b4a2a', top: '#3f6fd1', bottom: '#4a3a30', shoes: '#5a3a28', cape: '#8d2f3a', head: '#4a5a3a' },
};

/** 커마에서 고를 수 있는 부위 목록 (없음 = 빈 문자열) */
export const PX_OPTIONS: Record<Layer, string[]> = {
  body: ['a', 'b'],
  face: ['basic', 'smile', 'sharp'],
  hair: ['short', 'bang', 'page'],
  hairBack: ['', 'bob', 'ponytail', 'long'],
  top: ['tunic', 'robe'],
  bottom: ['pants', 'skirt'],
  shoes: ['boots'],
  cape: ['', 'basic'],
  head: ['', 'hood'],
  weapon: ['sword1', 'staff1', 'bow1', 'mace1', 'lantern', 'folio'],
  sub: ['', 'shield1'],
};
