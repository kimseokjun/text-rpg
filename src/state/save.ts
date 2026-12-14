import { migrate, statePower, topProgress, type GameState } from './game';
import { CLOUD, S2TEST, claimS2Gift, S2_GIFT_FIELDS, initSession, loadCloud, pushRank, saveCloud, session } from '../net/cloud';

/**
 * 저장: 아티팩트 db(계정별 비공개 문서)가 있으면 거기에, 항상 localStorage에도.
 * db 경로: data/users/<id>/saves/main
 */
const S2_SAVE_GENERATION = 2;
const LEGACY_S2_KEY = 'text-rpg-s2-save';
const LS_KEY = S2TEST ? `${LEGACY_S2_KEY}-v${S2_SAVE_GENERATION}` : 'text-rpg-save-v1';
let db: any = null;
let docRef: any = null;
let writing = false;
let pending: GameState | null = null;

export async function initRemote(): Promise<void> {
  if (CLOUD) { try { await initSession(); } catch { /* 오프라인 */ } return; }
  try {
    const c = (window as any).claude;
    if (!c?.use) return;
    const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
    if (!d || !u) return;
    const id = await u.id();
    if (!id) return;
    db = d;
    docRef = db.collection(`data/users/${id}/saves`).doc('main');
  } catch {
    db = null;
  }
}

export const remoteReady = () => (CLOUD ? !!session : !!docRef);

export async function loadGame(): Promise<GameState | null> {
  if (CLOUD) {
    if (!session) return null;
    if (S2TEST) {
      const owner = session.user.id;
      const key = `${LS_KEY}-${owner}`;
      let local: GameState | null = null;
      try {
        localStorage.removeItem(`${LEGACY_S2_KEY}-${owner}`);
        const raw = localStorage.getItem(key);
        if (raw) local = migrate(JSON.parse(raw), S2TEST);
      } catch { /* 로컬 세이브를 읽지 못함 */ }
      try {
        const cloud = await loadCloud();
        if (session?.user.id !== owner) return null;
        if (cloud) {
          const saved = migrate(JSON.parse(cloud.json), S2TEST);
          if (!saved) throw new Error('Invalid season 2 save');
          try { localStorage.setItem(key, JSON.stringify(saved)); } catch { /* 저장소 없음 */ }
          return saved;
        }
        if (local) {
          const imported = await queueCloudSave(local, JSON.stringify(local), owner, true);
          cloudStatus = imported ? 'saved' : 'error';
          if (!imported) {
            const concurrent = await loadCloud();
            if (!concurrent || session?.user.id !== owner) throw new Error('Season 2 save import failed');
            const saved = migrate(JSON.parse(concurrent.json), S2TEST);
            if (!saved) throw new Error('Invalid season 2 save');
            return saved;
          }
        }
      } catch (error) { cloudStatus = 'error'; throw error; }
      return session?.user.id === owner ? local : null;
    }
    let cloud: GameState | null = null;
    try { const c = await loadCloud(); if (c) cloud = migrate(JSON.parse(c.json)); } catch { /* 무시 */ }
    let local: GameState | null = null;
    try { const raw = localStorage.getItem(`${LS_KEY}-${session.user.id}`) ?? (cloud ? null : localStorage.getItem(LS_KEY)); if (raw) local = migrate(JSON.parse(raw), S2TEST); } catch { /* 무시 */ }
    const pick = cloud && local ? (local.day > cloud.day ? local : cloud) : cloud ?? local;
    if (pick && pick !== cloud) saveGame(pick); // 첫 로그인: 기존 기기 세이브를 서버로 옮김
    return pick;
  }
  let remote: GameState | null = null;
  if (docRef) {
    try {
      const snap = await Promise.race([docRef.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
      const data = (snap as any)?.data?.() ?? (snap as any)?.data ?? null;
      if (data?.json) remote = migrate(JSON.parse(data.json));
    } catch { /* 로컬로 진행 */ }
  }
  let local: GameState | null = null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) local = migrate(JSON.parse(raw), S2TEST);
  } catch { /* 저장소 없음 */ }
  if (remote && local) return (local.day > remote.day ? local : remote);
  return remote ?? local;
}

let cloudTimer = 0;
let giftClaimActive = false;
let cloudWrite = Promise.resolve(true);
function queueCloudSave(s: GameState, json: string, owner: string, rank = false) {
  const power = statePower(s);
  const day = s.day;
  // 시즌 2: 가장 높이 올라간 난이도 단계와 그 층도 같이 (지옥이면 0 · 0)
  const top = topProgress(s);
  const scores = { power, tower_best: s.tower?.best ?? 0, raid_best: s.raid?.best ?? 0, raid_week: s.raid?.week ?? 0, max_floor: s.maxFloor, ...(S2TEST ? { tier: top.t, tier_floor: top.t ? top.n : 0 } : {}) };
  cloudWrite = cloudWrite.then(async () => {
    if (session?.user.id !== owner) return false;
    const saved = await saveCloud(JSON.parse(json), day, power);
    if (saved && rank && session?.user.id === owner) void pushRank(scores).catch(() => {});
    return saved;
  }).catch(() => false);
  return cloudWrite;
}
export let cloudStatus: 'idle' | 'saving' | 'saved' | 'error' = 'idle';
export function saveGame(s: GameState) {
  const json = JSON.stringify(s);
  if (CLOUD) {
    if (!session || giftClaimActive) return;
    const owner = session.user.id;
    try { localStorage.setItem(`${LS_KEY}-${owner}`, json); } catch { /* 무시 */ }
    clearTimeout(cloudTimer);
    cloudTimer = window.setTimeout(async () => {
      cloudStatus = 'saving';
      cloudStatus = (await queueCloudSave(s, json, owner, true)) ? 'saved' : 'error';
    }, 1200);
    return;
  }
  try { localStorage.setItem(LS_KEY, json); } catch { /* 무시 */ }
  if (!docRef) return;
  pending = s;
  flush();
}

async function flush() {
  if (writing || !pending) return;
  writing = true;
  const s = pending;
  pending = null;
  try {
    await docRef.set({ json: JSON.stringify(s), day: s.day, savedAt: Date.now() });
  } catch { /* 다음 저장에서 재시도 */ }
  writing = false;
  if (pending) setTimeout(flush, 500);
}

export function exportSave(s: GameState) {
  const data = S2TEST ? { generation: S2_SAVE_GENERATION, state: s } : s;
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
export function importSave(code: string): GameState | null {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!S2TEST) return migrate(data);
    if (data?.generation !== S2_SAVE_GENERATION) return null;
    return migrate(data.state, true);
  } catch { return null; }
}

export async function wipeSave() {
  try { localStorage.removeItem(CLOUD && session ? `${LS_KEY}-${session.user.id}` : LS_KEY); } catch { /* 무시 */ }
  if (docRef) { try { await docRef.delete(); } catch { /* 무시 */ } }
}

/** 바로 서버에 저장 (서버가 세이브를 읽어야 할 때) */
export async function saveGameNow(s: GameState): Promise<boolean> {
  if (!CLOUD || !session || giftClaimActive) return false;
  clearTimeout(cloudTimer);
  const owner = session.user.id;
  const json = JSON.stringify(s);
  try { localStorage.setItem(`${LS_KEY}-${owner}`, json); } catch { /* 무시 */ }
  return queueCloudSave(s, json, owner);
}

/** 수령 RPC의 저장 버전 갱신과 자동 저장이 서로 덮어쓰지 않게 한다. */
export async function receiveS2Gift(s: GameState, id: number): Promise<string | null> {
  if (giftClaimActive || !session) return '잠시 후 다시 시도해 주세요';
  const owner = session.user.id;
  const saved = saveGameNow(s);
  giftClaimActive = true;
  let applied = false;
  try {
    if (!await saved || session?.user.id !== owner) return '저장 상태를 확인할 수 없어요. 새로고침 후 다시 받아 주세요';
    const result = await claimS2Gift(id);
    if (!result.gift) return result.error ?? '받기에 실패했어요';
    const gift = result.gift;
    for (const [key] of S2_GIFT_FIELDS) s[key] = (s[key] ?? 0) + (gift[key] ?? 0);
    applied = true;
    return null;
  } catch {
    return '수령 결과를 확인할 수 없어요. 새로고침해 주세요';
  } finally {
    giftClaimActive = false;
    if (applied && session?.user.id === owner) saveGame(s);
  }
}
