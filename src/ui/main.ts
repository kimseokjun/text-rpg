import './style.css';
import { coopBattleHits } from './coopBattle';
import { skillDamageLabels } from './skillDamage';
import { activeSkillSlots, canAdvance, levelCap, skillSlotLimit, syncSkillSlots, unlockedSkills, MAX_TRANSCEND, TRANSCEND_NEED } from '../core/character';
import { S2_OPEN, screenOpen, contentOf, CONTENT_NAME } from '../data/s2open';
import { LEGEND_DRAW_LIMIT, SKILL_CARD_BY_ID, SKILL_CARD_ODDS, SKILL_GRADES, passiveCardValue } from '../data/skillCards';
import { S2_SKILLS, SKILL_KIND_NAME, SKILL_SLOTS, SKILL_SLOT_LEVELS, cdSec } from '../data/s2skills';
import { GROWTH, GROWTH_MAX, growthBandLimit, growthBuy, growthCost, growthDone, type GrowthKey } from '../data/growth';
import { mitigation, rowOf, SKILL_LV_STEP } from '../core/combat';
import { charPower, floorPower, hasHealer, noHealerFactor, partyPower, powerLevel } from '../core/power';
import type { ExpeditionSettings, FloorResult } from '../core/dungeon';
import { finalStats, expToNext, STAT_KEYS } from '../core/stats';
import { gradeWeights, BOARD_SIZE, enhanceCost, enhanceRate, refreshSlotCost, rosterLimit } from '../core/town';
import { equipStats } from '../core/stats';
import { GRADE_NAME, RARITY_NAME, TARGET_NAME, type Grade, type Row, type TargetPref, type UnitSnap, type BaseJob, type BattleEvent, type JobId, type Character, type Equip, type EquipSlot, type BaseSlot, type Rarity, type StatKey, type Modifier, EQUIP_SLOTS, wornSlots } from '../core/types';
import { raidWeek, MILESTONE_SCALES, RAID_DIFF, RAID_DIFFS, RAID_DIFF_NAME, RAID_LIMIT, RAID_ROUNDS, nextResetText, raidForm, raidMaxHp, type RaidDiff } from '../data/raid';
import { DAILIES, DAILY_BY_ID, DAILY_LIMIT, DAILY_STAGES, type DailyLoot, dailyAvailable, dailyReward, kstDate } from '../data/daily';
import { CRAFT_COST, MYTH_CRAFT_COST, MYTH_SET, RAID_CRAFT_COST, RAID_SET, SETS, SET_BASES, SET_BY_ID, SET_DROP_CHANCE, SET_RARITY } from '../data/sets';
import { RELICS, RELIC_BY_ID, RELIC_MAX_LV, RELIC_ODDS, RELIC_REFUND_GEMS, relicEffectText } from '../data/relics';
import { PET_KINDS, EGG_ODDS, EGG_PRICE, PET_BY_ID, PET_GRADE_NAME, PET_GRADE_PCT, PET_MAX_STARS, PET_EVO_GOLD, petName, petEffectText, petSellPrice, type Pet } from '../data/pets';
import { EQUIP_BASES, EQUIP_BY_ID, MAX_POTIONS, OPTION_SLOTS, POTIONS, REFINE_CHANCE, tierOfFloor, POT_NAME, POT_UP, POT_PITY, POT_POOLS, potSlot, potValue, ENHANCE_MAX, enhancePity, type PotSlot } from '../data/items';
import { ADVANCE_AT, JOBS, advanceOptions, jobAtLevel } from '../data/jobs';
import { MERCENARIES, MERC_BY_ID } from '../data/mercenaries';
import { floorLevel, rewardScale } from '../data/monsters';
import { LADDER_TOP, TIERS, TIER_STAT_FLOOR, TIER_UNLOCK, fromLadder, tierLabel } from '../data/tiers';
import { MAX_FLOOR, MONSTERS, PART1_FLOOR, REGIONS, ZONES, floorName, floorTip, localFloor, regionOf, zoneOf } from '../data/monsters';
import { BLESS_CHANCE, DROP_CHANCE, MAX_REPEAT, STONE_CHANCE, rarityWeights } from '../core/dungeon';
import { SKILLS, describeSkill } from '../data/skills';
import { TRAITS } from '../data/traits';
import { QUESTS, rewardText } from '../data/quests';
import { WB_LIMIT, wbInfo } from '../server/worldboss';
import { slotsFor } from '../server/multi';
import { CARD_DUN_DIFF, CARD_DUN_LIMIT, DEFAULT_SETTINGS, Expedition, RT, cardDunLevel, type CardDunDiff } from '../core/dungeon';
import { Raid4Battle, type R4Contribution, type R4Member, type R4State } from '../core/raid4battle';
import { mountStage, playEvents, setBanner, setPanel, speech, stageMounted, updateStage } from './r4stage';
import * as Bgm from './bgm';
import { mountPlaza, EMOTES, type PlazaRun } from './plaza';
import { computeBalance } from './balanceStats';
import { stageBg, stageShell, unitBox, fxBasic, type BasicFx, fxSkill, statusMp, spriteImg, monsterPixel, playMonsterPixel, monSpriteH, JOB_SPRITE_H, formation, enemyFormation, RT_POS, dailyEnemyFormation, SUMMON_POS, fxCaption, fxLunge, fxNumber, fxBossBar, statusPanel, statusHp, type StageTheme } from './stage2d';
import { COSMETICS, COS_BY_ID, COS_KIND_KO, FREE_HEADS, MERC_KINDS, OUTFIT_COLORS, TRIM_COLORS, type AvatarState, type CosKind } from '../data/cosmetics';
import { supplyRewardText, type SupplyQuestKind } from '../data/questRewards';
import { COOP_DAILY, COOP_HIT_COFFINS, COOP_NAME, COOP_SPRITE, COOP_TIERS, coopTier } from '../data/coopBoss';
import { CHESTS, dRewardText } from '../data/missions';
import { ACHS, ACH_CAT, ACH_MAX_PTS, ACH_MS, ACH_REWARD, TITLES, TITLE_BY_ID, achPoints, achRewardText, achReady, unlockedTitles, type AchCat } from '../data/achievements';
import { R4, R4_BOSSES, R4_DIFFS, ABYSS_DIFFS, R4_MAX, R4_ROUNDS, R4_TURN_SEC, R4_S2_NEED, R4_S2_OFFSET, R4_S2_UNLOCK, r4BossOfWeek, r4NextBoss, r4S2Floor, r4S2Reward, type R4BossId, type R4Diff } from '../data/raid4';
import { startDodge, DODGE_SEC, type DodgeRun } from './dodge';
import { Rng } from '../core/rng';
import { CARDS, CARD_BY_ID, CARD_SETS, DECK_SIZE, MAX_AWAKEN, PACK_ODDS, SET_BY_ID as CARD_SET_BY_ID, cardEffectText, cardMods } from '../data/cards';
import { CARD_IMAGES, cardHtml } from './cardart';
import { TOWER_UNLOCK, isTowerBoss, towerBoss, towerGimmick, towerReward } from '../data/tower';
import * as G from '../state/game';
import { exportSave, importSave, initRemote, loadGame, remoteReady, receiveS2Gift, saveGame, saveGameNow, wipeSave } from '../state/save';
import * as Cloud from '../net/cloud';
import { CLOUD } from '../net/cloud';
import { townScene } from './art';
import { pxPlay, PX_DYE_LABEL, PX_LABEL, PX_LOCKED, PX_NAME, PX_SWATCH, defaultLook, fixLook, pxCanvas, pxLoop, type Look } from './pxHero';
import { PX_OPTIONS, type Layer } from './pxAvatar';
import { charSprite, avatarSprite, AVATAR_HAIRS, AVATAR_PARTS, AVATAR_SKINS, PART_KO } from './pixel';
import { equipKind, equipSprite, itemSprite, monsterSprite, petSprite } from './sprites';

type Screen = 'title' | 'town' | 'smith' | 'refinery' | 'pets' | 'forge' | 'daily' | 'raid' | 'shop' | 'storage' | 'training' | 'gate' | 'dungeon' | 'result' | 'tower' | 'rank' | 'world' | 'weekly' | 'quests' | 'multi' | 'admin' | 'notice' | 'cards' | 'duel' | 'profile' | 'raid4' | 'ach' | 'avatar' | 'plaza' | 'carddun' | 'feedback' | 'more' | 'hero' | 'skills' | 'summon' | 'skillSummon' | 'skillCodex' | 'events' | 'giftMail' | 'coop' | 'relics';

let S: G.GameState | null = null;
let screen: Screen = 'title';
let modal: { kind: 'char'; uid: string } | { kind: 'save' } | { kind: 'idle' } | { kind: 'lamp' } | { kind: 'odds' } | { kind: 'lampAuto' } | { kind: 'result' } | { kind: 'coopBattle' } | { kind: 'huntMap' } | null = null;
let toastMsg: { text: string; bad: boolean; equipment: boolean } | null = null;
let toastTimer = 0;
let lastSave: G.GameState | null = null;
let useBlessing = false;
let sfProtect = false;
let confirmDismiss: string | null = null;
let boardConfirm: { kind: 'one'; i: number } | { kind: 'all' } | null = null;
let summary: G.ExpeditionSummary | null = null;
let gatePotions: string[] = [];
type PartyFilter = 'all' | 'warrior' | 'mage' | 'archer' | 'priest';
let partyFilter: PartyFilter = 'all';
let bulkR = new Set<Rarity>([1]);
let bulkKeepEnh = true;
let dropOpen = window.matchMedia?.('(min-width: 601px)').matches ?? true;
let bulkOpen = window.matchMedia?.('(min-width: 601px)').matches ?? true;

const app = document.getElementById('app')!;
const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
/** 숫자 표시: 10만 이상은 만·억·조·경 단위로 줄인다 (시즌 2 큰 숫자) */
const fmt = (n: number) => {
  const a = Math.abs(n);
  if (a < 1e4) return Math.round(n).toLocaleString('ko-KR');
  const U: [number, string][] = [[1e32, '구'], [1e28, '양'], [1e24, '자'], [1e20, '해'], [1e16, '경'], [1e12, '조'], [1e8, '억'], [1e4, '만']];
  const [v, u] = U.find(([v]) => a >= v)!;
  const x = n / v;
  return `${x >= 100 ? Math.round(x).toLocaleString('ko-KR') : x.toFixed(x >= 10 ? 1 : 2).replace(/\.?0+$/, '')}${u}`;
};
const stars = (g: number) => `<span class="stars g${g}">${'★'.repeat(g)}</span>`;
const pctW = (a: number, b: number) => `${Math.max(0, Math.min(100, (a / Math.max(1, b)) * 100)).toFixed(1)}%`;

/** 시즌 2: 정보·보상 알림은 띄우지 않는다(화면을 가려 터치가 끊김). 실패 알림(bad)과 say()로 띄운 확인 알림만 남긴다 */
function toast(text: string, bad = false, equipment = false) {
  if (Cloud.S2TEST && !bad) return;
  showToast(text, bad, equipment);
}
/** 버튼을 누른 결과를 화면에서 달리 알 수 없을 때만 쓰는 확인 알림 (시즌 2에서도 뜸) */
function say(text: string) { showToast(text, false, false); }
function showToast(text: string, bad: boolean, equipment: boolean) {
  toastMsg = { text, bad, equipment };
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toastMsg = null; renderToast(); }, Math.max(2600, text.length * 70));
  renderToast();
}
function renderToast() {
  document.querySelector('.toast')?.remove();
  if (toastMsg) app.insertAdjacentHTML('beforeend', `<div class="toast ${toastMsg.bad ? 'bad' : ''} ${toastMsg.equipment ? 'equipment-toast' : ''}" role="status">${esc(toastMsg.text)}</div>`);
}
// ───────── 채팅·친구 (서버 버전) ─────────
let chatOpen = false;
let chatTab: 'chat' | 'friends' | 'online' = 'chat';
let chatMsgs: Cloud.ChatMsg[] = [];
let chatUnread = 0;
let chatDraft = '';
let friends: Cloud.Friend[] = [];
let friendDraft = '';
let socialOn = false;
let notices: Cloud.Notice[] = [];
let noticeTab: 'all' | 'patch' | 'plan' | 'notice' = 'all';
let noticeEdit: Partial<Cloud.Notice> | null = null;
const NOTICE_KIND: Record<string, string> = { patch: '패치', plan: '예정', notice: '공지' };
const NOTICE_READ_KEY = Cloud.S2TEST ? 'text-rpg-s2-notice-read' : 'text-rpg-notice-read';
const noticeRead = () => { try { return Number(localStorage.getItem(NOTICE_READ_KEY) ?? 0); } catch { return 0; } };
async function loadNoticesNow() { notices = await Cloud.loadNotices(); if (screen === 'town' || screen === 'notice') render(); }
function noticeStrip() {
  if (!CLOUD || !notices.length) return '';
  const read = noticeRead();
  const unread = notices.filter((n) => n.id > read).length;
  const top = notices.find((n) => n.id > read) ?? notices[0];
  return `<button class="nstrip" data-a="go" data-to="notice"><span class="tag ${top.kind}">${NOTICE_KIND[top.kind]}</span><b>${esc(top.title)}</b>${unread ? `<span class="nbadge">새 소식 ${unread}</span>` : ''}<span class="small mute">공지사항 →</span></button>`;
}
function viewNotice() {
  const maxId = Math.max(0, ...notices.map((n) => n.id));
  if (maxId > noticeRead()) { try { localStorage.setItem(NOTICE_READ_KEY, String(maxId)); } catch { /* 무시 */ } }
  const list = notices.filter((n) => noticeTab === 'all' || n.kind === noticeTab);
  const ed = noticeEdit;
  const form = Cloud.isAdmin ? (ed ? `<form class="panel grid nform" data-form="notice">
      <div class="row" style="gap:8px;flex-wrap:wrap"><select name="kind">${Object.entries(NOTICE_KIND).map(([k, n]) => `<option value="${k}" ${ed.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <label class="chk" style="min-height:0"><input type="checkbox" name="pinned" ${ed.pinned ? 'checked' : ''}> 상단 고정</label></div>
      <input name="title" maxlength="80" placeholder="제목" value="${esc(ed.title ?? '')}" required>
      <textarea name="body" rows="6" maxlength="4000" placeholder="내용 (줄마다 · 로 시작하면 보기 좋아요)">${esc(ed.body ?? '')}</textarea>
      <div class="row" style="gap:8px"><button class="btn sm" type="submit">${ed.id ? '수정' : '올리기'}</button><button class="btn ghost sm" type="button" data-a="noticeCancel">취소</button></div></form>`
    : `<button class="btn sm" data-a="noticeNew" style="margin:8px 0">+ 공지 쓰기</button>`) : '';
  return `<div class="wrap">${backBtn()}
    <h2>${Cloud.S2TEST ? '시즌 2 공지사항' : '공지사항'}</h2>
    <div class="tabs" role="group" aria-label="공지 종류">${([['all', '전체'], ['patch', '패치 노트'], ['plan', '업데이트 예정'], ['notice', '공지']] as const).map(([k, n]) => `<button class="${noticeTab === k ? 'on' : ''}" data-a="noticeTab" data-v="${k}">${n}</button>`).join('')}</div>
    ${form}
    <div class="nlist">${list.map((n) => `<article class="notice nk-${n.kind}"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="tag ${n.kind}">${NOTICE_KIND[n.kind]}</span>${n.pinned ? '<span class="small">📌</span>' : ''}<h3 style="margin:0;flex:1">${esc(n.title)}</h3><span class="small mute">${new Date(Date.parse(n.created_at) + 9 * 3600_000).toISOString().slice(5, 16).replace('T', ' ')}</span></div>
      <div class="nbody">${esc(n.body)}</div>
      ${Cloud.isAdmin ? `<div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost sm" data-a="noticeEditBtn" data-v="${n.id}">수정</button><button class="btn ghost sm" data-a="noticeDel" data-v="${n.id}">삭제</button></div>` : ''}</article>`).join('') || '<p class="mute">공지가 없어요.</p>'}</div>
  </div>`;
}
let touchTimer = 0;
async function startSocial() {
  if (!CLOUD || !Cloud.session || socialOn) return;
  socialOn = true;
  Cloud.touch(true).then(() => { if (screen === 'town') render(); });
  loadNoticesNow();
  Cloud.logEvent('login', navigator.userAgent.includes('Mobile') ? '모바일' : 'PC');
  clearInterval(touchTimer);
  touchTimer = window.setInterval(() => Cloud.touch(false), 180000);
  chatMsgs = await Cloud.loadChat();
  friends = await Cloud.loadFriends();
  if (Cloud.S2TEST) void refreshGiftMail();
  loadMailbox().then(() => { if (mailbox.length) toast(`📮 우편함에 장비 ${mailbox.length}개가 와 있어요 (창고)`); });
  setTimeout(claimLeftovers, 1500);
  Cloud.subscribeChat((m) => {
    if (chatMsgs.some((x) => x.id === m.id)) return;
    chatMsgs.push(m); if (chatMsgs.length > 100) chatMsgs.shift();
    const list = document.querySelector('.chatbox .clist:not(.flist)');
    if (chatOpen && chatTab === 'chat' && list) {
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
      list.querySelector('p.small.mute')?.remove();
      list.insertAdjacentHTML('beforeend', msgHtml(m, chatMsgs[chatMsgs.length - 2]));
      if (atBottom || m.user_id === Cloud.session?.user.id) list.scrollTop = list.scrollHeight;
      return;
    }
    chatUnread++;
    renderChat();
  }, async () => { friends = await Cloud.loadFriends(); if (!(chatOpen && chatTab === 'chat')) renderChat(); });
  Cloud.joinPresence(() => { if (screen === 'multi' && myRoom) refreshRoom(); if (chatOpen && chatTab === 'online') { renderChat(); return; } const el = document.querySelector('.chatbox .onl'); if (el) el.textContent = `● 접속 ${Object.keys(Cloud.online).length}명`; else renderChat(); });
  renderChat();
}
let invitePending: { from: string; room: string; floor: number } | null = null;
function renderInvite() {
  document.querySelector('.invite')?.remove();
  if (!invitePending) return;
  app.insertAdjacentHTML('beforeend', `<div class="invite" role="alertdialog"><b>${esc(invitePending.from)}</b>님이 ${esc(zoneOf(invitePending.floor).name)} 균열에 초대했어요<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-a="mInviteJoin" data-v="${esc(invitePending.room)}">참가</button><button class="btn ghost sm" data-a="mInviteNo">거절</button></div></div>`);
}
Cloud.setInviteHandler((p) => { invitePending = p; renderInvite(); });
let r4Invite: { from: string; code: string; diff: string } | null = null;
function renderR4Invite() {
  document.querySelector('.invite.r4i')?.remove();
  if (!r4Invite) return;
  app.insertAdjacentHTML('beforeend', `<div class="invite r4i" role="alertdialog"><b>${esc(r4Invite.from)}</b>님이 4인 레이드 <b>${esc(R4[r4Invite.diff as R4Diff]?.name ?? '')}</b>에 초대했어요<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-a="r4InviteJoin">참가</button><button class="btn ghost sm" data-a="r4InviteNo">거절</button></div></div>`);
}
Cloud.setR4InviteHandler((p) => { r4Invite = p; renderR4Invite(); });
function stopSocial() { clearInterval(touchTimer); Cloud.leaveRealtime(); socialOn = false; chatOpen = false; chatMsgs = []; friends = []; renderChat(); }
/** 말풍선: 내 말 오른쪽, 남 왼쪽. 같은 사람이 3분 안에 이어 쓰면 이름 생략 */
const msgHtml = (m: Cloud.ChatMsg, prev?: Cloud.ChatMsg) => {
  const mine = m.user_id === Cloud.session?.user.id;
  const cont = !!prev && prev.user_id === m.user_id && new Date(m.created_at).getTime() - new Date(prev.created_at).getTime() < 180000;
  return `<div class="cmsg ${mine ? 'mine' : ''} ${cont ? 'cont' : ''}">${cont || mine ? '' : `<span class="cn">${titleTag(m.title)}${esc(m.username)}</span>`}<div class="cline"><span class="cb">${esc(m.body)}</span><span class="ct">${hhmm(m.created_at)}</span></div></div>`;
};
const hhmm = (t: string) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function renderChat(scrollBottom = false) {
  const box = document.querySelector('.chatbox .clist');
  const atBottom = box ? box.scrollHeight - box.scrollTop - box.clientHeight < 40 : true;
  const oldBox = document.querySelector<HTMLElement>('.chatbox');
  // 채팅을 치는 중이면 입력칸을 지우고 다시 만들지 않는다 (전투력·장비 등으로 화면이 다시 그려져도 포커스 유지)
  const typing = !!oldBox && chatOpen && oldBox.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement
    && !!CLOUD && !!Cloud.session && socialOn && screen !== 'title';
  document.querySelector('.chatfab')?.remove();
  if (!typing) oldBox?.remove();
  if (!CLOUD || !Cloud.session || !socialOn || screen === 'title') return;
  const onlineN = Object.keys(Cloud.online).length;
  const pending = friends.filter((f) => f.status === 'pending' && f.incoming).length;
  if (!chatOpen) {
    // 시즌 2: 탭바 위 한 줄짜리 채팅 띠 (마지막 메시지), 누르면 펼침
    const last = chatMsgs[chatMsgs.length - 1];
    const n = chatUnread + pending;
    app.insertAdjacentHTML('beforeend', `<button class="chatfab chatbar" data-a="chatToggle" aria-label="채팅 열기"><b>채팅</b><span>${last ? `${esc(last.username ?? '?')}: ${esc(last.body)}` : '전체 채팅에 한마디 남겨보세요'}</span>${n ? `<span class="badge">${Math.min(99, n)}</span>` : ''}</button>`);
    return;
  }
  const me2 = Cloud.session.user.id;
  const friendIds = new Set(friends.map((f) => f.other));
  const onlineList = Object.entries(Cloud.online).sort((a, b) => Number(b[0] === me2) - Number(a[0] === me2) || Number(friendIds.has(b[0])) - Number(friendIds.has(a[0])) || a[1].localeCompare(b[1]));
  const body = chatTab === 'online'
    ? `<div class="clist flist">${onlineList.map(([id, name]) => `<div class="frow"><span class="dot on"></span><b>${esc(name || '?')}</b><span class="small mute">${id === me2 ? '나' : friendIds.has(id) ? (friends.find((f) => f.other === id)?.status === 'accepted' ? '친구' : '요청 중') : ''}</span>${id !== me2 && !friendIds.has(id) && name ? `<button class="btn ghost sm" data-a="friendAdd" data-v="${esc(name)}">친구 요청</button>` : ''}</div>`).join('') || '<p class="small mute">접속 정보를 불러오는 중…</p>'}</div>`
    : chatTab === 'chat'
    ? `<div class="clist">${chatMsgs.map((m, i) => msgHtml(m, chatMsgs[i - 1])).join('') || '<p class="small mute">첫 메시지를 남겨보세요.</p>'}</div>
      <form class="cin" data-form="chat"><input id="chatIn" maxlength="200" placeholder="메시지 (200자)" value="${esc(chatDraft)}" autocomplete="off"><button class="btn sm" type="submit">보내기</button></form>`
    : `<div class="clist flist">
        <form class="cin" data-form="friend"><input id="friendIn" maxlength="12" placeholder="친구 아이디" value="${esc(friendDraft)}" autocomplete="off"><button class="btn sm" type="submit">친구 요청</button></form>
        ${friends.filter((f) => f.status === 'pending' && f.incoming).map((f) => `<div class="frow"><b>${esc(f.username)}</b><span class="small mute">친구 요청</span><button class="btn sm" data-a="friendAccept" data-v="${f.id}">수락</button><button class="btn ghost sm" data-a="friendRemove" data-v="${f.id}">거절</button></div>`).join('')}
        ${friends.filter((f) => f.status === 'accepted').sort((a, b) => Number(!!Cloud.online[b.other]) - Number(!!Cloud.online[a.other])).map((f) => `<div class="frow"><span class="dot ${Cloud.online[f.other] ? 'on' : ''}" title="${Cloud.online[f.other] ? '접속 중' : '오프라인'}"></span><b>${esc(f.username)}</b><span class="small mute">전투력 ${fmt(f.power)} · 탑 ${f.tower_best}층</span><button class="btn sm" data-a="profile" data-v="${esc(f.other)}">프로필</button><button class="btn ghost sm" data-a="friendRemove" data-v="${f.id}" aria-label="친구 삭제">✕</button></div>`).join('')}
        ${friends.filter((f) => f.status === 'pending' && !f.incoming).map((f) => `<div class="frow"><b>${esc(f.username)}</b><span class="small mute">수락 대기 중</span><button class="btn ghost sm" data-a="friendRemove" data-v="${f.id}">취소</button></div>`).join('')}
        ${friends.length ? '' : '<p class="small mute">아이디로 친구를 추가해 보세요.</p>'}
      </div>`;
  const boxHtml = `<section class="chatbox" aria-label="채팅" data-tab="${chatTab}">
    <div class="chead"><div class="tabs"><button class="${chatTab === 'chat' ? 'on' : ''}" data-a="chatTab" data-v="chat">전체 채팅</button><button class="${chatTab === 'friends' ? 'on' : ''}" data-a="chatTab" data-v="friends">친구${pending ? ` (${pending})` : ''}</button></div><button class="linkbtn small onl ${chatTab === 'online' ? 'on' : ''}" data-a="chatTab" data-v="online" title="누가 접속 중인지 보기">● 접속 ${onlineN}명</button><button class="btn ghost sm xbtn" data-a="chatToggle" aria-label="채팅 닫기">✕</button></div>
    ${body}</section>`;
  if (typing && oldBox) {
    // 입력칸이 든 부분은 그대로 두고, 나머지(머리·메시지 목록)만 바뀐 경우에 갈아 끼운다
    if (oldBox.dataset.tab !== chatTab) { oldBox.remove(); app.insertAdjacentHTML('beforeend', boxHtml); }
    else {
      const tpl = document.createElement('template'); tpl.innerHTML = boxHtml;
      const next = [...(tpl.content.firstElementChild as HTMLElement).children], cur = [...oldBox.children];
      next.forEach((n, i) => {
        const c = cur[i];
        if (!c) { oldBox.appendChild(n); return; }
        if (c.contains(document.activeElement) || c.outerHTML === n.outerHTML) return;
        const wasList = c.classList.contains('clist');
        c.replaceWith(n);
        if (wasList && chatTab === 'chat' && atBottom) n.scrollTop = n.scrollHeight;
      });
    }
    return;
  }
  app.insertAdjacentHTML('beforeend', boxHtml);
  const nb = document.querySelector('.chatbox .clist');
  if (nb && chatTab === 'chat' && (scrollBottom ? atBottom : true)) nb.scrollTop = nb.scrollHeight;
}
async function submitChat() {
  const v = (document.getElementById('chatIn') as HTMLInputElement)?.value ?? '';
  if (!v.trim()) return;
  chatDraft = '';
  const inp = document.getElementById('chatIn') as HTMLInputElement | null;
  if (inp) inp.value = '';
  const err = await Cloud.sendChat(v);
  if (err) { chatDraft = v; if (inp) inp.value = v; toast(err, true); }
}
async function submitFriend() {
  const v = (document.getElementById('friendIn') as HTMLInputElement)?.value ?? '';
  const err = await Cloud.requestFriend(v);
  if (err) { friendDraft = v; toast(err, true); } else { friendDraft = ''; say('친구 요청을 보냈어요'); friends = await Cloud.loadFriends(); }
  renderChat();
}

/** 활동 로그로 남길 행동 (관리자 대시보드) */
let curAction = '';
let confirmDel = '';
const LOG_ACTIONS = new Set(['cardOpen', 'cardAwaken', 'autoRefresh', 'autoEnh', 'hire', 'upgradeGuild', 'advance', 'enhance', 'buyEquip', 'buyDeal', 'train', 'reroll', 'refine', 'craft', 'buyEgg', 'petSellLow', 'claimQuest', 'dailySweep', 'buyStones', 'buyPack']);
const S2_LOG_ACTIONS = new Set(['advance', 'enhance', 'autoEnh', 'upgrade', 'growBuy', 'skillLv', 'skillLevelAll', 'skillEquip', 'buyEgg', 'petUse', 'petEvolve', 'petSell', 'autoEquip', 'dailySweep', 'supplyClaim', 'idleClaim', 'relicDraw']);
function commit(r?: G.Result) {
  if (CLOUD && r?.ok && (LOG_ACTIONS.has(curAction) || (Cloud.S2TEST && S2_LOG_ACTIONS.has(curAction)))) {
    const detail = Cloud.S2TEST && curAction === 'claimQuest' ? `가이드 ${S?.s2GuideIdx ?? 0}/${S ? G.questProgress(S, true).total : 0} · ${r.msg ?? ''}` : r.msg ?? '';
    Cloud.logEvent(curAction, detail);
  }
  if (r && !r.ok) toast(r.msg, true);
  else if (r?.msg) toast(r.msg);
  if (S) { saveGame(S); achCheck(); }
  // 실시간 사냥 중이면 바뀐 능력치(성장·장비)를 바로 반영
  if (S && EX?.rt) EX.rtRefresh(EX.chars, G.petPartyMods(S));
  render();
}

// ───────── 공통 조각 ─────────
let logoutBusy = false;
function canLogout() {
  return CLOUD && !!Cloud.session && !EX && !r4 && !myRoom;
}
async function logout() {
  if (logoutBusy || !canLogout()) return;
  logoutBusy = true;
  app.inert = true;
  try {
    if (S && !(await saveGameNow(S))) {
      toast('저장에 실패했어요. 잠시 후 로그아웃을 다시 시도하세요.', true);
      return;
    }
    if (!(await Cloud.signOut())) {
      toast('로그아웃에 실패했어요. 잠시 후 다시 시도하세요.', true);
      return;
    }
    stopSocial();
    hourlyHall = null; hourlyHallAt = 0; skillPulls = []; relicPulls = [];
    S = null; lastSave = null; modal = null; screen = 'title';
    entryFailed = false; authMode = 'login'; authErr = '';
    lampAuto = false; lampResume = false; clearTimeout(lampT);
    render();
  } catch {
    toast('연결에 실패했어요. 잠시 후 다시 시도하세요.', true);
  } finally {
    app.inert = false;
    logoutBusy = false;
  }
}

/** 픽셀 UI 아이콘 (public/sprites/ui/ico_*.png) */
const uiIco = (n: string, cls = '') => `<i class="ui-ico ${cls}" style="background-image:url(./sprites/ui/ico_${n}.png)" aria-hidden="true"></i>`;
function topbar() {
  if (!S) return '';
  const me = G.hero(S);
  if (me) return `<header class="top hud" aria-label="영웅과 보유 재화">
    <button class="hme" data-a="go" data-to="hero" aria-label="내 캐릭터">${avatar(me, 34)}<span class="hmt"><b>${esc(me.name)}</b><small>Lv.${me.level} ${esc(JOBS[me.jobId].name)}</small><small class="cp">${uiIco('power', 's')}${fmt(G.statePower(S))}</small><i class="hxp"><i style="width:${pctW(me.exp, expToNext(me.level))}"></i></i></span>${canAdvance(me) ? '<em class="sdot"></em>' : ''}</button>
    <div class="hres"><span class="g" title="골드" aria-label="골드">${uiIco('gold')}<b id="hgold">${fmt(S.gold + liveGold)}</b></span><span title="다이아" aria-label="다이아">${uiIco('stone', 'gemi')}<b>${fmt(S.gems ?? 0)}</b></span></div>
    <button class="hmenu" data-a="go" data-to="${screen === 'more' ? 'town' : 'more'}" aria-label="메뉴" aria-expanded="${screen === 'more'}">${uiIco('menu')}${G.achReadyCount(S) || mailbox.length ? '<em class="sdot"></em>' : ''}</button>
  </header>`;
  return `<header class="top"><div class="wrap">
    <h1>지하묘지의 용병단</h1>
    <div class="res">
      <span>전투력 <b>${fmt(G.statePower(S))}</b></span>
      <span class="g">골드 <b>${fmt(S.gold)}</b></span>
      <span>강화석 <b>${S.stones}</b></span>
      <span>축복 <b>${S.blessings}</b></span>
      <span>${S.day}일차</span>
      ${canLogout() ? '<button class="btn ghost sm" data-a="logout">로그아웃</button>' : ''}
    </div>
  </div></header>`;
}

function charCard(c: Character, opts: { act?: string; inParty?: boolean } = {}) {
  const traits = [...c.traitIds, ...(c.uniqueTraitId ? [c.uniqueTraitId] : [])].map((t) => traitTag(t, false)).join('');
  return `<button class="card ${opts.inParty ? 'inparty' : ''} ${canAdvance(c) ? 'canadv' : ''}" data-a="${opts.act ?? 'openChar'}" data-uid="${esc(c.uid)}">
    ${canAdvance(c) ? '<span class="advbadge" title="전직할 수 있어요">⚡ 전직!</span>' : ''}
    <div class="ico">${avatar(c)}</div>
    <div class="cinfo">
      <div class="cname">${esc(c.name)} ${stars(c.grade)}${awkTag(c)}</div>
      <div class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level} · <span class="cp">전투력 ${fmt(charPower(c))}</span>${c.isHero ? ' · 주인공' : ''}</div>
      ${traits ? `<div class="tags">${traits}</div>` : ''}
    </div>
  </button>`;
}

/** 툴팁: PC는 마우스를 올리면, 폰은 탭하면 설명 표시 */
const tip = (text: string, inner: string, cls = '') => `<span class="tip ${cls}" data-tip="${esc(text)}" tabindex="0" role="button">${inner}</span>`;
const skillTip = (id: string) => tip(describeSkill(SKILLS[id]), esc(SKILLS[id].name), 'sk');

/** 특성 태그: 마우스를 올리거나(탭하면) 설명 표시 */
const traitTag = (id: string, focusable = true) => {
  const t = TRAITS[id];
  const cls = t?.kind === 'legend' ? 'l' : t?.kind === 'hero' ? 'u' : '';
  const kind = t?.kind === 'legend' ? '전설 고유 · ' : t?.kind === 'hero' ? '영웅 고유 · ' : t?.kind === 'mixed' ? '양날 · ' : '';
  return `<span class="tag ${cls}" data-tip="${esc(kind + (t?.desc ?? ''))}"${focusable ? ' tabindex="0" role="button"' : ''}>${esc(id)}</span>`;
};

/** 마을 건물 묶음: 건물 안 탭으로 이동 */
const HUBS: { id: string; name: string; tabs: [string, string][] }[] = [
  { id: 'smith', name: '장비', tabs: [['smith', '칸 강화'], ['refinery', '제련'], ['forge', '제작']] },
  { id: 'adv', name: '모험', tabs: [['gate', '던전'], ['tower', '무한 탑'], ['daily', '일일'], ['carddun', '카드 던전'], ['raid', '레이드']] },
];
if (CLOUD) HUBS[1].tabs.push(...(Cloud.S2TEST ? [['raid4', '4인 레이드']] : [['raid4', '4인 레이드'], ['world', '월드보스'], ['duel', '결투']]) as [Screen, string][]);
const hubOf = (sc: string) => HUBS.find((h) => h.tabs.some(([t]) => t === sc));
const hubTabs = () => {
  const h = hubOf(screen);
  return h ? `<div class="hubtabs" role="tablist" aria-label="${h.name}">${h.tabs.map(([t, n]) => `<button role="tab" class="${t === screen ? 'on' : ''}" aria-selected="${t === screen}" data-a="go" data-to="${t}">${n}</button>`).join('')}</div>${h.id === 'smith' ? matBar() : ''}` : '';
};
/** 대장간 공통: 재료 보유량 */
function matBar() {
  const s = S;
  if (!s) return '';
  // 지금 탭(강화·제련·제작)에 쓰는 재료와 골드만 보여줌
  const it = (icon: string, name: string, v: number, hot = false) => (hot ? `<span class="mat" title="${name}">${icon}<span class="mn">${name}</span><b>${fmt(v)}</b></span>` : '');
  return `<div class="matbar">
    ${it(itemSprite('stone', { size: 22 }), '강화석', s.stones, screen === 'smith')}${it(itemSprite('scroll', { size: 22 }), '축복', s.blessings, screen === 'smith')}
    ${it(itemSprite('refine', { size: 22 }), '제련석', s.refineStones, screen === 'refinery')}${it(equipSprite('ring', 3, { size: 22 }), '고대 룬석', s.runes ?? 0, screen === 'refinery')}
    ${it(equipSprite('accessory', 8, { size: 22, set: 'demon' }), '군단장의 핵', s.cores, screen === 'forge')}${it(monsterSprite('belialFire', { size: 22, tags: ['demon'] }), '벨리알 파편', s.scales, screen === 'forge')}${it(equipSprite('ring', 8, { size: 22, set: 'myth' }), '신화의 정수', s.mythEss ?? 0, screen === 'forge')}
    ${it(itemSprite('gold', { size: 22 }), '골드', s.gold, true)}</div>`;
}
const backBtn = () => `<div class="back xrow"><button class="btn ghost sm xbtn" data-a="go" data-to="town" aria-label="닫기">✕</button></div>${hubTabs()}`;

/** 각성·초월 표시 */
const awkTag = (c: Character) => c.transcend ? `<span class="small trs">초월 ${c.transcend}</span>` : c.awakening ? `<span class="small g5">각성 ${c.awakening}</span>` : '';
/** 도트 아이콘 */
const avatar = (c: Character, size = 44) => c.look ? pxCanvas(c.look, size, { still: true, cls: 'pxa' }) : charSprite(JOBS[c.jobId].base, c.name, JOBS[c.jobId].tier, { size, cape: c.cos?.cape ? COS_BY_ID[c.cos.cape]?.value : undefined });
/** 장비 그림: Codex 그림(sprites/eq, ART_SPEC 10-8)이 있으면 그걸, 없으면 단순 그림 */
const equipIcon = (e: Equip, size = 34) => { const b = EQUIP_BY_ID[e.baseId]; return `<span class="eqi" style="width:${size}px;height:${size}px">${equipSprite(equipKind(b.slot, b.jobs?.[0]), b.tier, { size, set: b.set })}${b.set ? '' : `<img src="./sprites/eq/${b.id}.png" alt="" onload="this.parentNode.classList.add('has')" onerror="this.remove()">`}</span>`; };
const POTION_COLOR: Record<string, string> = { p_str: '#d8443a', p_str2: '#ff3a2a', p_iron: '#8a94a4', p_iron2: '#c8d0dc', p_sage: '#3f7fd8', p_sage2: '#6a5aff', p_wind: '#6fcf97', p_luck: '#e8c84a', p_life: '#ff70a0', p_greed: '#d8a030' };
const potionIcon = (id: string, size = 30) => itemSprite('potion', { size, color: POTION_COLOR[id] ?? '#d8443a' });
/** 승급 별 */
const starStr = (n: number) => (n > 5 ? `★${n}` : '★'.repeat(n));
const starTag = (e: Equip) => (e.star ? `<b class="stars" aria-label="승급 ${e.star}">${starStr(e.star)}</b>` : '');
function equipLine(e: Equip, opts: { pot?: boolean } = {}) {
  const b = EQUIP_BY_ID[e.baseId];
  const pm = S ? G.priceMult(S) : 1, big = new Set(['hp', 'atk', 'mag', 'def', 'res']);
  const st = Object.entries(equipStats(e)).map(([k, v]) => `<span class="nw">${STAT_LABEL[k as StatKey]} +${fmt((v as number) * (big.has(k) ? pm : 1))}${k === 'crit' ? '%p' : ''}</span>`).join(', ');
  const opt = opts.pot === false ? '' : potSummary(e);
  return `<span class="eico r${e.rarity}e ${b.set ? 'setico' : ''}">${equipIcon(e)}</span><span class="iname r${e.rarity}">${esc(b.name)}${e.enhance ? ` +${e.enhance}` : ''}</span>${starTag(e)}${b.set ? ` <span class="settag">${esc(SET_BY_ID[b.set].name)} 세트</span>` : ''} <span class="small mute">${RARITY_NAME[e.rarity]}${b.jobs ? ` · ${b.jobs.map((j) => JOBS[j].name).join('/')}` : ''}</span><div class="istat">${st}${opt ? ` · ${opt}` : ''}</div>`;
}
const STAT_LABEL: Record<StatKey, string> = { hp: 'HP', mp: 'MP', atk: '공격', mag: '마력', def: '방어', res: '마저', agi: '민첩', crit: '치명타 확률' };
const MOD_LABEL: Record<string, string> = { ...STAT_LABEL, goldGain: '골드 획득', expGain: '경험치 획득', itemGain: '아이템 드롭', dmgTaken: '받는 피해', mpCost: 'MP 소모', evade: '회피', healPower: '회복량', skillDmg: '스킬 데미지', physDmg: '물리 피해', normalDmg: '일반 공격', bossDmg: '보스 피해', resPierce: '마저 무시', defPierce: '방어 무시', magTaken: '받는 마법 피해' };
function optText(o: { key: string; kind: string; value: number }) {
  if (o.key === 'critDmg') return `치명타 피해 +${Math.round(o.value * 100)}%p`;
  const unit = o.kind === 'pct' || o.key === 'resPierce' || o.key === 'defPierce' || o.key === 'dmgTaken' ? '%' : o.key === 'crit' || o.key === 'evade' ? '%p' : '';
  return `${MOD_LABEL[o.key] ?? o.key} ${o.value >= 0 ? '+' : ''}${o.value}${unit}`;
}
/** 잠재 줄: 줄 등급 색으로 */
const potLine = (o: Modifier, def: number) => `<span class="pl p${o.g ?? def}">${esc(optText(o))}</span>`;
const potBadge = (g: number, add = false) => `<span class="pb p${g}">${add ? '에디 ' : ''}${POT_NAME[g]}</span>`;
function potSummary(e: Equip) {
  const parts: string[] = [];
  if (e.options.length) parts.push(`<span class="nw">${potBadge(e.pot ?? 1)} ${potLine(e.options[0], e.pot ?? 1)}</span>${e.options.slice(1).map((o) => `, ${potLine(o, e.pot ?? 1)}`).join('')}`);
  if (e.add?.length) parts.push(`<span class="nw">${potBadge(e.addG ?? 1, true)} ${potLine(e.add[0], e.addG ?? 1)}</span>${e.add.slice(1).map((o) => `, ${potLine(o, e.addG ?? 1)}`).join('')}`);
  return parts.join(' · ');
}
const SLOT_NAME: Record<EquipSlot, string> = { weapon: '무기', hat: '모자', armor: '상의', bottom: '하의', accessory: '목걸이', ring1: '반지', ring2: '반지' };
const KIND_NAME_EQ: Record<BaseSlot, string> = { weapon: '무기', hat: '모자', armor: '상의', bottom: '하의', accessory: '목걸이', ring: '반지' };
const BASE_ORDER: Record<BaseSlot, number> = { weapon: 0, hat: 1, armor: 2, bottom: 3, accessory: 4, ring: 5 };

// ───────── 화면들 ─────────
const S2_ENTRY = CLOUD && Cloud.S2TEST;
let entryLoading = S2_ENTRY;
let entryFailed = false;
async function enterAccount() {
  if (!S2_ENTRY) { lastSave = await loadGame(); render(); return; }
  entryLoading = true;
  entryFailed = false;
  render();
  try {
    lastSave = await loadGame();
    if (lastSave) {
      S = lastSave;
      screen = 'town';
    }
  } catch {
    lastSave = null;
    entryFailed = true;
  } finally {
    entryLoading = false;
    render();
  }
}
let authMode: 'login' | 'signup' = 'login';
let authBusy = false;
let authErr = '';
let authIdVal = '';
function authForm() {
  return `<form class="panel grid authf" data-form="auth" autocomplete="on">
    <div class="tabs" role="group" aria-label="로그인 방식"><button type="button" class="${authMode === 'login' ? 'on' : ''}" data-a="authMode" data-v="login">로그인</button><button type="button" class="${authMode === 'signup' ? 'on' : ''}" data-a="authMode" data-v="signup">회원가입</button></div>
    <div class="field"><label for="authId">아이디</label><input id="authId" name="username" autocomplete="username" maxlength="12" placeholder="2~12자 (한글·영문·숫자·_)" value="${esc(authIdVal)}" required></div>
    <div class="field"><label for="authPw">비밀번호</label><input id="authPw" name="password" type="password" autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" minlength="6" placeholder="6자 이상" required></div>
    ${authMode === 'signup' ? '<div class="field"><label for="authPw2">비밀번호 확인</label><input id="authPw2" type="password" autocomplete="new-password" minlength="6" required></div>' : ''}
    ${authErr ? `<p class="small" style="color:var(--bad);margin:0">${esc(authErr)}</p>` : ''}
    <button class="btn" type="submit" ${authBusy ? 'disabled' : ''}>${authBusy ? '잠시만요…' : authMode === 'login' ? '로그인' : '가입하고 시작'}</button>
    ${!S2_ENTRY || authMode === 'signup' ? '<p class="small mute" style="margin:0">비밀번호 찾기는 아직 없으니 잘 기억해 두세요.</p>' : ''}
  </form>`;
}
async function submitAuth() {
  if (authBusy || entryLoading) return;
  const id = (document.getElementById('authId') as HTMLInputElement)?.value ?? '';
  const pw = (document.getElementById('authPw') as HTMLInputElement)?.value ?? '';
  const pw2 = (document.getElementById('authPw2') as HTMLInputElement | null)?.value;
  authIdVal = id;
  if (authMode === 'signup' && pw !== pw2) { authErr = '비밀번호 확인이 달라요'; render(); return; }
  authBusy = true; authErr = ''; render();
  const err = authMode === 'login' ? await Cloud.signIn(id, pw) : await Cloud.signUp(id, pw);
  authBusy = false;
  if (err) { authErr = err; render(); return; }
  await enterAccount();
  startSocial();
  if (authMode === 'signup') Cloud.logEvent('signup', '');
  toast(authMode === 'login' ? `${Cloud.username}님 어서 오세요` : '가입 완료!');
}
let newJob: BaseJob = 'warrior';
function characterForm() {
  return `<div class="panel grid">
        <div class="field"><label for="heroName">주인공 이름</label><input type="text" id="heroName" maxlength="8" placeholder="용사" value="${S2_ENTRY ? '' : '킹'}"></div>
        <div class="field"><span class="small mute">직업 (한 번 고르면 쭉 키워요)</span><div class="jobpick" role="radiogroup" aria-label="직업">${(['warrior', 'mage', 'archer', 'priest'] as BaseJob[]).map((b) => `<button type="button" role="radio" aria-checked="${newJob === b}" class="${newJob === b ? 'on' : ''}" data-a="pickJob" data-v="${b}">${charSprite(b, JOBS[b].name, 1, { size: 40 })}<b>${esc(JOBS[b].name)}</b><span class="small mute">${esc(JOBS[b].desc)}</span></button>`).join('')}</div></div>
        <button class="btn ${lastSave ? 'ghost' : ''}" data-a="newGame">${S2_ENTRY ? '캐릭터 만들기' : '새 게임 시작'}</button>
        ${S2_ENTRY ? '' : '<button class="btn ghost sm" data-a="openSave">세이브 코드로 불러오기</button>'}
      </div>`;
}
function viewTitle() {
  if (S2_ENTRY) {
    const authenticated = !!Cloud.session;
    const heading = entryLoading || entryFailed ? '진행 불러오기' : authenticated ? '캐릭터 만들기' : '지하묘지의 용병단';
    const body = entryLoading ? '<p role="status">계정과 진행 상황을 확인하고 있어요…</p>'
      : entryFailed ? '<p role="alert">저장 데이터를 불러오지 못했어요.</p><button class="btn" data-a="retryEntry">다시 시도</button>'
      : authenticated ? characterForm() : authForm();
    return `<main class="entry-s2"><section class="tbox"><h1>${heading}</h1>${body}
      ${authenticated && !entryLoading ? '<button class="btn ghost sm" data-a="logout">로그아웃</button>' : ''}
    </section></main>`;
  }
  return `<div class="title">
    <div class="scene">${townScene()}</div>
    <div class="tbox">
      <h1>지하묘지의 용병단</h1>
      ${Cloud.S2TEST ? '<p class="s2test">시즌 2 · 진행 상황은 계정에 저장돼요</p>' : ''}
      <p class="mute">마을 지하의 봉인된 묘지에서 마물이 올라오기 시작했다. 홀로 검을 든 모험가가 되어 던전 깊은 곳의 진실을 밝혀내자.</p>
      ${CLOUD && !Cloud.session ? authForm() : `${CLOUD ? `<p class="small">접속 중: <b>${esc(Cloud.username)}</b> <button class="btn ghost sm" data-a="logout">로그아웃</button></p>` : ''}
      ${lastSave ? `<button class="btn" data-a="continue">이어하기 · ${esc(lastSave.heroName)} ${lastSave.day}일차</button>` : ''}
      ${characterForm()}
      <p class="small mute">${remoteReady() ? '진행 상황은 계정에 자동 저장됩니다.' : '진행 상황은 이 브라우저에 자동 저장됩니다.'}</p>`}
    </div>
  </div>`;
}

const SIGN_ICON: Record<string, () => string> = {
  avatar: () => avatarSprite(G.avatarOf(S!).look, { size: 34 }),
  plaza: () => '<span class="trophy" aria-hidden="true">⛲</span>',
  ach: () => '<span class="trophy" aria-hidden="true">🏆</span>',
  feedback: () => '<span class="trophy" aria-hidden="true">📝</span>',
  guild: () => charSprite('warrior', '길드', 2, { size: 34 }),
  rank: () => equipSprite('accessory', 7, { size: 34 }),
  cards: () => cardHtml('c01', { size: 26, awaken: 0 }),
  admin: () => itemSprite('refine', { size: 34 }),
  smith: () => equipSprite('sword', 3, { size: 34 }),
  refinery: () => itemSprite('refine', { size: 34 }),
  quests: () => uiIco('book'),
  pets: () => itemSprite('egg', { size: 34 }),
  forge: () => equipSprite('sword', 8, { size: 34, set: 'demon' }),
  daily: () => itemSprite('gold', { size: 34 }),
  raid: () => monsterSprite(raidForm().monster, { size: 34, tags: ['demon'] }),
  shop: () => potionIcon('p_str', 34),
  storage: () => equipSprite('armor', 2, { size: 34 }),
  training: () => equipSprite('sword', 1, { size: 34 }),
  temple: () => equipSprite('relic', 3, { size: 34 }),
  gate: () => monsterSprite('skeleton', { size: 34, tags: ['undead'] }),
};
function questPanel() {
  const s = S!;
  const q = G.currentQuest(s, Cloud.S2TEST);
  const qp = G.questProgress(s, Cloud.S2TEST);
  if (!q && Cloud.S2TEST) {
    const repeat = G.supplyQuestList(s, 'repeat')[0];
    if (!repeat) return '';
    const ready = repeat.ready || G.supplyQuestList(s, 'daily').some((item) => item.ready) || G.supplyQuestList(s, 'weekly').some((item) => item.ready);
    return `<div class="quest slim s2-guide ${ready ? 'ready' : ''}">
      <span class="small mute">반복</span><b>${esc(repeat.title)} ${repeat.done}/${repeat.need}</b><span class="small mute qrw">${esc(supplyRewardText(repeat.reward))}</span>
      <button class="btn sm guide-action" data-a="go" data-to="quests">${ready ? '퀘스트 보상' : '퀘스트'}</button></div>`;
  }
  if (!q) return `<div class="quest done"><b>🏆 모든 목표 달성!</b> <span class="small mute">이제 무한 탑 기록과 레이드에 도전하세요.</span></div>`;
  const ok = q.done(G.questView(s));
  return `<div class="quest slim ${Cloud.S2TEST ? 's2-guide' : ''} ${ok ? 'ready' : ''}" title="${esc(q.hint ?? '')}"><span class="small mute">목표 ${qp.n}/${qp.total}</span><b>${ok ? '✔ ' : ''}${esc(q.title)}</b><span class="small mute qrw">${esc(rewardText(G.questReward(s, q.reward, Cloud.S2TEST)))}</span>
    ${ok ? `<button class="btn sm guide-action" data-a="claimQuest">보상 받기</button>` : q.route ? `<button class="btn sm ghost guide-action" data-a="guideRoute" data-v="${q.route}">이동</button>` : ''}</div>`;
}
let supplyTab: SupplyQuestKind = 'repeat';

function viewSupplyQuests() {
  const s = S!;
  const gem = s.gems ?? 0;
  if (!G.supplyQuestsUnlocked(s)) {
    const { n, total } = G.questProgress(s, true);
    return `<div class="wrap">${backBtn()}<h2>퀘스트</h2>
      <p class="mute">초반 가이드 ${n}/${total} · 마지막 목표 보상을 받으면 반복·일일·주간 퀘스트가 열려요.</p>
      ${questPanel()}</div>`;
  }
  const daily = G.supplyQuestList(s, 'daily');
  const weekly = G.supplyQuestList(s, 'weekly');
  const repeat = G.supplyQuestList(s, 'repeat');
  const tabs = [['repeat', '반복', repeat], ['daily', '일일', daily], ['weekly', '주간', weekly]] as const;
  const entries = tabs.find(([key]) => key === supplyTab)?.[2] ?? [];
  const body = entries.map((q) => `<article class="panel supply-quest">
      <div><b>${esc(q.title)}</b>
        <div class="supply-progress"><progress max="${q.need}" value="${q.done}" aria-label="${esc(q.title)} 진행도"></progress><span>${q.done}/${q.need}</span></div>
        <div class="small mute">${esc(supplyRewardText(q.reward))}</div></div>
      <button class="btn sm ${q.ready ? '' : 'ghost'}" data-a="supplyClaim" data-v="${supplyTab}" data-id="${q.id}" ${q.ready ? '' : 'disabled'}>${q.claimed ? '받음' : '받기'}</button></article>`).join('');
  return `<div class="wrap supply-board">${backBtn()}<div class="supply-head"><h2>퀘스트</h2><b>다이아 ${fmt(gem)}</b></div>
    <div class="tabs supply-tabs" role="group" aria-label="퀘스트 종류">${tabs.map(([key, name, list]) => `<button class="${supplyTab === key ? 'on' : ''}" data-a="supplyTab" data-v="${key}" aria-pressed="${supplyTab === key}">${name}${list.some((item) => item.ready) ? '<span class="supply-dot" aria-label="받을 보상 있음"></span>' : ''}</button>`).join('')}</div>
    <p class="small mute">${supplyTab === 'repeat' ? '몬스터 잡기 → 스킬 뽑기 → 펫 뽑기 순서로 반복해요. 초과한 횟수는 다음 순환에 이어서 계산해요.'
      : supplyTab === 'daily' ? '매일 오전 4시 초기화 (한국 시간)' : '매주 월요일 오전 4시 초기화 (한국 시간)'}</p>
    <div class="supply-list">${body}</div>
    ${supplyTab === 'repeat' && !repeat[0]?.ready && repeat[0]?.key === 'skillDraw'
      ? '<div class="row supply-links"><button class="btn sm" data-a="go" data-to="skillSummon">스킬 뽑기</button></div>' : ''}
    ${supplyTab === 'repeat' && !repeat[0]?.ready && repeat[0]?.key === 'petDraw'
      ? '<div class="row supply-links"><button class="btn sm" data-a="go" data-to="pets">펫 뽑기</button></div>' : ''}
  </div>`;
}

/** 오늘의 할 일: 파견 보상 + 일일 미션 */
let todoOpen = false;
let autoOpen = false;
function todoPanel() {
  const s = S!;
  const st = G.missionState(s);
  const list = st.list.filter((m) => !m.cloud || CLOUD);
  const maxPts = list.reduce((a, m) => a + m.pts, 0);
  const ready = st.chests.filter((c) => c.ready).length;
  const idle = G.idlePending(s, Date.now(), Cloud.S2TEST), ir = G.idleRate(s);
  const ih = Math.floor(idle.hours), im = Math.floor((idle.hours - ih) * 60);
  const idleOk = idle.hours >= 1 / 6;
  const nReady = ready + (idleOk ? 1 : 0);
  return `<details class="panel todo" ${todoOpen ? 'open' : ''} data-todo><summary><h3>오늘의 할 일</h3><span class="small">${st.pts}/${maxPts}점</span>${nReady ? `<span class="tag up">🎁 받을 보상 ${nReady}</span>` : ''}<span class="small mute tmore">${todoOpen ? '접기' : '펼치기'}</span></summary>
    <div class="idle"><div><b>⏳ 파견 보상</b> <span class="small mute">${ih}시간 ${im}분 쌓임 (최대 ${G.IDLE_CAP_H}시간 · 마왕숲 ${ir.floor}층 기준)</span>
      <div class="small">${fmt(idle.gold)}G · 경험치 ${fmt(idle.exp)} · 강화석 ${idle.stones} <span class="mute">(시간당 ${fmt(ir.gold)}G · ${fmt(ir.exp)} · ${ir.stones})</span></div></div>
      <button class="btn sm ${idleOk ? '' : 'ghost'}" data-a="idleClaim" ${idleOk ? '' : 'disabled'}>받기</button></div>
    <div class="mlist">${list.map((m) => `<div class="mrow ${m.done ? 'done' : ''}"><span>${m.done ? '✔' : '○'} ${esc(m.name)}</span><span class="small mute">${m.have}/${m.need} · ${m.pts}점</span></div>`).join('')}</div>
    <div class="chests"><div class="bar xp"><i style="width:${Math.min(100, (st.pts / Math.max(1, CHESTS[CHESTS.length - 1].pts)) * 100)}%"></i></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="small">오늘 <b>${st.pts}</b>/${maxPts}점</span>${st.chests.map((c) => `<button class="btn sm ${c.ready ? '' : 'ghost'}" data-a="chest" data-v="${c.i}" ${c.ready ? '' : 'disabled'} title="${esc(dRewardText(c.reward))}">${c.claimed ? '✔ ' : '🎁 '}${c.pts}점</button>`).join('')}</div>
      <div class="small mute" style="margin-top:4px">${st.chests.map((c) => `${c.pts}점: ${esc(dRewardText(c.reward))}`).join(' · ')}</div></div>
  </details>`;
}
function viewTown() {
  const s = S!;
  const me = G.hero(s);
  const zone = s.maxFloor ? zoneOf(Math.max(1, Math.min(MAX_FLOOR, s.maxFloor))).name : '미답';
  const raidTxt = s.maxFloor >= 50 ? `탑 ${G.towerState(s).best}층 · 레이드 ${G.raidLeft(s)}/${RAID_LIMIT}` : '';
  const dailyLeft = DAILIES.filter((d) => G.dailyOpen(s, d)).reduce((a, d) => a + G.dailyLeft(s, d.id), 0);
  const signs: [string, string, string, string?][] = [
    ['gate', '모험', `${s.maxFloor ? `최고 ${esc(G.bestName(s))}` : '마왕숲 1층부터'} · 일일 ${dailyLeft}회${raidTxt ? ` · ${raidTxt}` : ''}`, 'gate'],
    ['training', '성장', `골드로 스탯 올리기 · 공격 Lv.${fmt(s.growth?.atk ?? 0)}`],
    ['smith', '대장간', `강화·제련·제작 · 강화석 ${s.stones} · 제련석 ${s.refineStones} · 룬석 ${s.runes ?? 0}`],
    ['cards', '카드 보관함', `신비 카드 ${Object.keys(s.cards ?? {}).length}/${CARDS.length}${s.cardPacks ? ` · 팩 ${s.cardPacks}개` : ''}`],
    ...(Cloud.S2TEST && G.supplyQuestsUnlocked(s) ? [['quests', '퀘스트', '반복 · 일일 · 주간'] as [string,string,string]] : []),
    ['pets', '펫 우리', G.activePet(s) ? `${PET_BY_ID[G.activePet(s)!.kind].name} 동행 · ${s.pets.length}마리` : Cloud.S2TEST ? `펫 소환권 ${fmt(s.petTickets ?? 0)}장` : `펫 알 ${fmt(EGG_PRICE)}G`],
    // 시즌 2: 마을 광장 없음
    ...(!Cloud.S2TEST ? [['avatar', '꾸미기', '내 모습 꾸미기 · 망토·오라·날개'] as [string, string, string]] : []),
    ['ach', '업적', (() => { const n = G.achReadyCount(s); return `점수 ${achPoints(s)}${n ? ` · 🎁 받을 보상 ${n}` : ''}${s.title ? ` · 「${esc(TITLE_BY_ID[s.title]?.name ?? '')}」` : ''}`; })()],
    ['shop', '잡화점', `물약 ${Object.values(s.potions).reduce((a, b) => a + b, 0)}개 보유`],
    ['storage', '창고', `${mailbox.length ? `📮 우편 ${mailbox.length}개 · ` : ''}장비 ${allEquips().length}개 · 재료 보기`],
    ...(CLOUD ? [['rank', '명예의 전당', Cloud.S2TEST ? '전투력 순위 · 매시 정각 갱신' : '무한 탑 · 전투력 · 레이드 순위'] as [string, string, string]] : []),
    ...(CLOUD ? [['feedback', '개선 요청', '버그 · 밸런스 · 불편한 점 보내기'] as [string, string, string]] : []),
    ...(CLOUD && Cloud.isAdmin ? [['admin', '관리자', '회원 · 활동 로그 · 채팅 · 지급'] as [string, string, string]] : []),
  ];
  // 자주 가는 곳 4개는 크게, 나머지는 아이콘 줄로 (화면 간소화)
  const MAIN = ['gate', 'smith', 'shop', 'training'];
  void me; void zone;
  const badge: Record<string, string> = {
    ach: G.achReadyCount(s) ? '<em class="sdot"></em>' : '',
    storage: mailbox.length ? '<em class="sdot"></em>' : '',
    cards: s.cardPacks ? '<em class="sdot"></em>' : '',
  };
  for (let k = signs.length - 1; k >= 0; k--) if (!screenOpen(signs[k][0]) && !(signs[k][0] === 'pets' && Cloud.S2TEST && G.supplyQuestsUnlocked(s))) signs.splice(k, 1);
  // 시즌 2: 퀘스트·업적·펫 우리는 사냥 화면 바로가기에 있으니 메뉴에서 뺀다
  if (Cloud.S2TEST) for (let k = signs.length - 1; k >= 0; k--) if (['quests', 'ach', 'pets'].includes(signs[k][0])) signs.splice(k, 1);
  const mains = signs.filter(([to]) => MAIN.includes(to)).sort((a, b) => MAIN.indexOf(a[0]) - MAIN.indexOf(b[0]));
  const minis = signs.filter(([to]) => !MAIN.includes(to));
  return `<div class="wrap">
    <div class="back xrow"><button class="btn ghost sm xbtn" data-a="go" data-to="town" aria-label="닫기">✕</button></div>
    ${noticeStrip()}
    ${S2_OPEN.dungeon ? todoPanel() : ''}
    <nav class="signs main4" hidden>${mains.map(([to, n, d, c]) => `<button class="sign ${c ?? ''}" data-a="go" data-to="${to}"><span class="sico">${SIGN_ICON[to]?.() ?? ''}</span><b>${n}</b><span>${d}</span>${badge[to] ?? ''}</button>`).join('')}</nav>
    <nav class="minis">${minis.map(([to, n, d]) => `<button class="mini" data-a="go" data-to="${to}" title="${d}"><span class="sico">${SIGN_ICON[to]?.() ?? ''}</span><span>${n}</span>${badge[to] ?? ''}</button>`).join('')}<button class="mini" data-a="openSave" title="저장 관리"><span class="sico">💾</span><span>저장</span></button></nav>
    <details class="panel news"><summary><h3>마을 소식</h3></summary><ul class="news">${s.news.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></details>
  </div>`;
}

/** 전열/후열 + 공격 대상 선택 (파티 편성·던전 입구 공용) */
function tacticsCtl(c: Character) {
  const row = rowOf(c), tg = c.target ?? 'auto';
  return `<div class="tactics">
      <div class="seg mini" role="group" aria-label="열">${(['front', 'back'] as const).map((r) => `<button class="${row === r ? 'on' : ''}" data-a="setRow" data-uid="${esc(c.uid)}" data-v="${r}" aria-pressed="${row === r}">${r === 'front' ? '전열' : '후열'}</button>`).join('')}</div>
      <div class="seg mini" role="group" aria-label="공격 대상">${(['auto', 'boss', 'adds'] as const).map((t) => `<button class="${tg === t ? 'on' : ''}" data-a="setTarget" data-uid="${esc(c.uid)}" data-v="${t}" aria-pressed="${tg === t}">${TARGET_NAME[t]}</button>`).join('')}</div>
    </div>`;
}
// ───────── 친구 용병 빌리기 ─────────
// ───────── 편성 프리셋 ─────────
function allEquips() {
  const s = S!;
  const out: { e: Equip; owner?: Character }[] = [];
  for (const c of s.roster) for (const e of Object.values(c.equipment)) if (e) out.push({ e, owner: c });
  for (const e of s.inventory) out.push({ e });
  return out;
}

type GroupView = 'party' | 'all' | 'bag';
let smithView: GroupView = 'party';

const SLOTS: EquipSlot[] = EQUIP_SLOTS;

/** 제련 칸: 잠재 3줄(제련석) + 에디셔널 3줄(고대 룬석), 고정 토글 */
function potBlock(e: Equip, add: boolean) {
  const s = S!;
  const lines = (add ? e.add : e.options) ?? [];
  const g = (add ? e.addG : e.pot) ?? 1;
  const opened = !add || !!e.addG;
  const pity = (add ? e.addPity : e.potPity) ?? 0;
  const cost = add ? G.addCost(e) : G.refineCost(e);
  const have = add ? (s.runes ?? 0) : s.refineStones;
  const need = add ? (cost as { runes: number }).runes : (cost as { stones: number }).stones;
  const can = have >= need && s.gold >= cost.gold;
  const head = `<div class="row phead" style="justify-content:space-between;gap:6px"><span>${add ? '<b class="small">에디셔널 잠재</b> ' : '<b class="small">잠재능력</b> '}${opened ? potBadge(g) : '<span class="small mute">미개방</span>'}</span>
    <span class="small mute">${opened && g < 4 ? `등급업 ${POT_UP[g]}% · 천장 ${pity}/${POT_PITY[g]}` : opened ? '최고 등급' : ''} <button class="linkb" data-a="potTable" data-e="${esc(e.uid)}" data-v="${add ? 'add' : 'pot'}">옵션 표</button></span></div>`;
  const cells = opened ? Array.from({ length: OPTION_SLOTS }, (_, i) => {
    const o = lines[i];
    if (!o) return `<div class="optcell empty"><span class="small mute">빈 칸</span></div>`;
    return `<div class="optcell"><span class="small">${potLine(o, g)}</span></div>`;
  }).join('') : '';
  return `<div class="refine ${add ? 'addi' : ''}">${head}${cells ? `<div class="opts">${cells}</div>` : ''}
    <div class="row" style="gap:6px;justify-content:space-between"><span class="small mute">${add ? '고대 룬석' : '제련석'} ${need} · ${fmt(cost.gold)}G</span>
    <button class="btn sm ${add ? 'ghost' : ''}" data-a="${add ? 'refineAdd' : 'refine'}" data-e="${esc(e.uid)}" ${can ? '' : 'disabled'}>${add ? (opened ? '에디셔널 재설정' : '에디셔널 개방') : '제련'}</button></div></div>`;
}
function refineCtl(e: Equip) {
  return potBlock(e, false) + potBlock(e, true);
}
/** 강화 정보 한 줄 + 버튼 */
function enhanceCtl(e: Equip) {
  if (e.enhance >= ENHANCE_MAX) return `<div class="ectl"><span class="small mute">최대 강화</span>${upgradeRow(e)}</div>`;
  const cost = enhanceCost(e.enhance + 1);
  const rate = enhanceRate(e, useBlessing);
  return `<div class="ectl"><span class="small mute">+${e.enhance}→+${e.enhance + 1} · 성공 <b class="${rate >= 50 ? 'okt' : rate >= 25 ? 'closet' : 'lowt'}">${rate}%</b> · 강화석 ${cost.stone} · ${fmt(cost.gold)}G${e.failStack ? ` · 천장 +${e.failStack * enhancePity(e.enhance)}%p` : ''}</span>
    <span class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="enhance" data-e="${esc(e.uid)}">강화</button>${[5, 10, 15, 20].filter((t) => e.enhance < t).slice(0, 2).map((t) => `<button class="btn ghost sm" data-a="autoEnh" data-e="${esc(e.uid)}" data-v="${t}" title="성공할 때까지 자동으로 강화 (재료가 떨어지면 멈춤)">+${t}까지</button>`).join('')}</span>${upgradeRow(e)}</div>`;
}
function upgradeRow(e: Equip) {
  const n = G.upgradeTarget(e), c = G.upgradeCost(e, S ?? undefined);
  if (!n || !c || !S) return '';
  if (n.sf) {
    const owner = S.roster.find((x) => Object.values(x.equipment).includes(e));
    const info = G.sfInfo(e, owner);
    if (!owner || !info) return `<span class="small mute" style="display:block;margin-top:4px">스타포스는 끼고 있는 장비에서 할 수 있어요</span>`;
    const ess = S.mythEss ?? 0;
    const guard = sfProtect && info.reset > 0;
    const can = S.refineStones >= c.refine && S.gold >= c.gold && (!guard || ess >= G.SF_PROTECT_ESS);
    const risk = info.chance ? '찬스 타임: 이번엔 무조건 성공' : `${info.drop ? '실패 시 ★1 하락' : '실패해도 유지'}${info.reset ? ` · ${info.reset}% 확률로 ★5 초기화` : ''}`;
    return `<span class="small mute" style="display:block;margin-top:4px">스타포스 ★${info.star - 1}→<b class="stars">★${info.star}</b> · 성공 <b class="${info.rate >= 50 ? 'okt' : info.rate >= 25 ? 'closet' : 'lowt'}">${info.rate}%</b> · 제련석 ${c.refine} (보유 ${fmt(S.refineStones)}) · ${fmt(c.gold)}G<br>${risk} · 능력치 +10% <button class="btn ghost sm" data-a="upgrade" data-e="${esc(e.uid)}" ${can ? '' : 'disabled'}>스타포스</button>${info.reset ? `<label class="chk"><input type="checkbox" data-a="toggleSfProtect" ${sfProtect ? 'checked' : ''} ${ess >= G.SF_PROTECT_ESS ? '' : 'disabled'}> 신화의 정수 ${G.SF_PROTECT_ESS}개로 초기화 막기 (보유 ${fmt(ess)})</label>` : ''}</span>`;
  }
  const can = S.stones >= c.stones && S.gold >= c.gold;
  return `<span class="small mute" style="display:block;margin-top:4px">승급 → <b class="stars">${'★'.repeat(n.star)}</b> 능력치 +${n.star * 20}% · 강화석 ${c.stones} · ${fmt(c.gold)}G <button class="btn ghost sm" data-a="upgrade" data-e="${esc(e.uid)}" ${can ? '' : 'disabled'} title="장비는 그대로, 별이 하나 늘어요">승급</button></span>`;
}

/** 캐릭터 한 명의 장비 3칸 묶음 */
function equipGroup(c: Character, mode: 'smith' | 'storage' | 'refine') {
  const s = S!;
  const cells = SLOTS.map((sl) => {
    const e = c.equipment[sl];
    const bag = s.inventory.filter((x) => wornSlots(EQUIP_BY_ID[x.baseId].slot).includes(sl) && G.canWear(c, x));
    const pick = mode === 'storage' && bag.length
      ? `<select data-a="equipSel" data-uid="${esc(c.uid)}" data-slot="${sl}" aria-label="${esc(c.name)} ${SLOT_NAME[sl]}"><option value="">${e ? '교체…' : '장착…'}</option>${bag.map((x) => `<option value="${esc(x.uid)}">${esc(EQUIP_BY_ID[x.baseId].name)}${x.enhance ? ` +${x.enhance}` : ''} (${RARITY_NAME[x.rarity]})</option>`).join('')}</select>` : '';
    const body = e ? equipLine(e, { pot: mode !== 'refine' }) : '<span class="mute">비어 있음</span>';
    const ctl = mode === 'smith' ? (e ? enhanceCtl(e) : '')
      : mode === 'refine' ? (e ? refineCtl(e) : '')
      : `<div class="row" style="gap:6px">${e ? `<button class="btn ghost sm" data-a="unequip" data-uid="${esc(c.uid)}" data-slot="${sl}">해제</button>` : ''}${pick}</div>`;
    return `<div class="eqcell ${e ? `rb${e.rarity}` : 'none'}"><div class="small mute">${SLOT_NAME[sl]}</div><div>${body}</div>${ctl}</div>`;
  }).join('');
  return `<section class="eqgroup ${s.party.includes(c.uid) ? 'inparty' : ''}">
    <div class="eqhead"><div class="ico">${avatar(c)}</div><div><div class="cname">${esc(c.name)} ${stars(c.grade)}${s.party.includes(c.uid) ? '<span class="tag wear">출전</span>' : ''}</div>
      <div class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level} · <span class="cp">전투력 ${fmt(charPower(c))}</span></div></div></div>
    <div class="eqcells">${cells}</div></section>`;
}

// ───────── 단원 정렬 (길드·파티 편성·대장간 공통, 기기에 기억) ─────────
type RosterSort = 'power' | 'level' | 'grade' | 'job' | 'hired';
const SORTS: [RosterSort, string][] = [['power', '전투력'], ['level', '레벨'], ['grade', '등급'], ['job', '직업'], ['hired', '영입순']];
let rosterSort: RosterSort = (() => { try { const v = localStorage.getItem('rpg-sort'); return SORTS.some(([k]) => k === v) ? v as RosterSort : 'power'; } catch { return 'power'; } })();
const JOB_ORDER: Record<string, number> = { warrior: 0, archer: 1, mage: 2, priest: 3 };
function sortRoster(list: Character[]) {
  const s = S!;
  const idx = (c: Character) => s.roster.indexOf(c);
  const by: Record<RosterSort, (a: Character, b: Character) => number> = {
    power: (a, b) => charPower(b) - charPower(a),
    level: (a, b) => b.level - a.level || charPower(b) - charPower(a),
    grade: (a, b) => b.grade - a.grade || JOBS[b.jobId].tier - JOBS[a.jobId].tier || charPower(b) - charPower(a),
    job: (a, b) => (JOB_ORDER[JOBS[a.jobId].base] ?? 9) - (JOB_ORDER[JOBS[b.jobId].base] ?? 9) || charPower(b) - charPower(a),
    hired: (a, b) => idx(a) - idx(b),
  };
  return [...list].sort(by[rosterSort]);
}
const sortBar = () => `<label class="sortsel small mute">정렬 <select data-change="rosterSort" aria-label="단원 정렬">${SORTS.map(([k, n]) => `<option value="${k}" ${rosterSort === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
const orderedRoster = (s: G.GameState) => [...sortRoster(G.partyChars(s)), ...sortRoster(s.roster.filter((c) => !s.party.includes(c.uid)))];

function bagList(mode: 'smith' | 'storage' | 'refine') {
  const s = S!;
  const list = [...s.inventory].sort((a, b) => BASE_ORDER[EQUIP_BY_ID[a.baseId].slot] - BASE_ORDER[EQUIP_BY_ID[b.baseId].slot] || b.rarity - a.rarity || b.enhance - a.enhance);
  if (!list.length) return '<p class="mute">가방이 비었습니다.</p>';
  return `<div class="items">${list.map((e) => {
    if (mode === 'smith') return `<div class="item"><div>${equipLine(e)}</div><div>${enhanceCtl(e)}</div></div>`;
    if (mode === 'refine') return `<div class="item col"><div>${equipLine(e, { pot: false })}</div>${refineCtl(e)}</div>`;
    const wearers = s.roster.filter((c) => G.canWear(c, e));
    return `<div class="item"><div>${equipLine(e)}</div><div class="row">
      ${wearers.length ? `<select data-a="equipToSel" data-e="${esc(e.uid)}" aria-label="장착할 캐릭터"><option value="">장착하기…</option>${wearers.map((c) => `<option value="${esc(c.uid)}">${esc(c.name)} (${esc(JOBS[c.jobId].name)})</option>`).join('')}</select>` : ''}
      <button class="btn ghost sm" data-a="sell" data-e="${esc(e.uid)}">${fmt(G.sellPrice(e))}G 판매</button><button class="btn ghost sm" data-a="dismantle" data-e="${esc(e.uid)}">분해 +${G.dismantleValue(e)}</button></div></div>`;
  }).join('')}</div>`;
}

function viewSmith() {
  const s = S!;
  // 시즌 2: 강화는 칸에 붙으므로 끼고 있는 장비(칸)만
  const body = G.partyChars(s).map((c) => equipGroup(c, 'smith')).join('');
  return `<div class="wrap">${backBtn()}
    <h2>칸 강화</h2>
    <p class="small mute">강화는 장비가 아니라 칸(무기·모자·상의…)에 붙어요. 뽑기로 더 좋은 장비를 껴도 강화 단계는 그대로예요.</p>
    <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><details class="help"><summary title="도움말">?</summary><p class="small mute">실패해도 단계는 내려가지 않고 재료만 소모됩니다. 실패할 때마다 다음 성공률 +5%p.</p></details>
    <label class="chk"><input type="checkbox" id="bless" data-a="toggleBless" ${useBlessing ? 'checked' : ''} ${s.blessings ? '' : 'disabled'}> 축복 주문서 사용 (성공률 +10%p)</label></div>
    <div class="groups">${body}</div>
  </div>`;
}

/** 착용 중인 세트 효과 */
const setSteps = (d: { twoText: string; threeText: string; fiveText: string; sevenText: string }): [number, string][] => [[2, d.twoText], [3, d.threeText], [5, d.fiveText], [7, d.sevenText]];
function setStatus(c: Character) {
  const cnt: Record<string, number> = {};
  for (const e of Object.values(c.equipment)) { const st = e && EQUIP_BY_ID[e.baseId].set; if (st) cnt[st] = (cnt[st] ?? 0) + 1; }
  const ids = Object.keys(cnt);
  if (!ids.length) return '';
  return `<div class="setbonus">${ids.map((id) => { const d = SET_BY_ID[id], n = cnt[id]; return `<div class="small"><span class="settag">${esc(d.name)} ${n}/7</span> ${setSteps(d).map(([k, t]) => `<span class="${n >= k ? 'on' : 'mute'}">${k}세트: ${esc(t)}</span>`).join(' · ')}</div>`; }).join('')}</div>`;
}
let forgeSet = 'ash';
let forgeJob: BaseJob = 'warrior';
function viewForge() {
  const s = S!;
  const set = SET_BY_ID[forgeSet];
  const bases = SET_BASES.filter((b) => b.set === forgeSet && (b.slot !== 'weapon' || b.jobs?.[0] === forgeJob)).sort((a, b) => BASE_ORDER[a.slot] - BASE_ORDER[b.slot]);
  const raidSet = forgeSet === RAID_SET;
  const card = (b: typeof bases[number]) => {
    const c = CRAFT_COST[b.slot], rc = RAID_CRAFT_COST[b.slot], mc = MYTH_CRAFT_COST[b.slot];
    const myth = forgeSet === MYTH_SET;
    const can = myth ? (s.mythEss ?? 0) >= mc.ess && s.gold >= mc.gold : raidSet ? s.scales >= rc.scales && s.gold >= rc.gold : s.cores >= c.cores && s.gold >= c.gold;
    const st = Object.entries(b.stats).map(([k, v]) => `${STAT_LABEL[k as StatKey]} +${v}${k === 'crit' ? '%p' : ''}`).join(', ');
    return `<div class="icard r5b forgecard"><div class="row" style="gap:10px;align-items:center"><span class="eico r5e setico" style="width:64px;height:64px">${equipSprite(equipKind(b.slot, b.jobs?.[0]), 8, { size: 60, set: b.set })}</span>
      <div><b class="r5">${esc(b.name)}</b><div class="small mute">${KIND_NAME_EQ[b.slot]}${b.jobs ? ` · ${JOBS[b.jobs[0]].name}` : ''} · 기본 ${st}</div></div></div>
      <div class="small">재료: ${myth ? `신화의 정수 ${mc.ess} · ${fmt(mc.gold)}G` : raidSet ? `벨리알의 파편 ${rc.scales} · ${fmt(rc.gold)}G` : `군단장의 핵 ${c.cores} · ${fmt(c.gold)}G`}</div>
      <button class="btn" data-a="craft" data-id="${b.id}" ${can ? '' : 'disabled'}>제작</button></div>`;
  };
  return `<div class="wrap">${backBtn()}
    <h2>제작소</h2>
    <p class="small mute">마왕성 입구에서 모은 재료로 원하는 세트 장비를 만들어요. 만든 장비는 영웅 ${SET_RARITY[4]}% · 전설 ${SET_RARITY[5]}% 등급으로 나오고, 강화·제련도 그대로 할 수 있어요.<br>
    군단장의 핵: 마왕성·마왕방 보스 하루 첫 처치 (보스마다 25~37개) · 일일 던전 '군단의 잔해' · 4인 레이드 · 월드보스 · 일일 미션 / 세트 장비 직접 드롭 — 엘리트 ${SET_DROP_CHANCE.elite}% · 보스 ${SET_DROP_CHANCE.boss}%</p>
    <div class="panel row" style="gap:16px;flex-wrap:wrap">
      <span class="row" style="gap:6px">${equipSprite('accessory', 8, { size: 36, set: 'demon' })}<span>군단장의 핵 <b>${s.cores}</b></span></span>
      <span class="row" style="gap:6px">${monsterSprite('belialFire', { size: 36, tags: ['demon'] })}<span>벨리알의 파편 <b>${s.scales}</b></span></span>
      <span class="row" style="gap:6px">${equipSprite('ring', 8, { size: 36, set: 'myth' })}<span>신화의 정수 <b>${s.mythEss ?? 0}</b></span></span>
      <span>골드 <b>${fmt(s.gold)}</b></span>
    </div>
    <div class="tabs" role="group" aria-label="세트" style="margin-top:12px">${SETS.map((x) => `<button class="${forgeSet === x.id ? 'on' : ''}" data-a="forgeSet" data-v="${x.id}">${x.id === RAID_SET ? '레이드 · ' : ''}${x.id === MYTH_SET ? '✨ ' : ''}${esc(x.name)}</button>`).join('')}</div>
    ${forgeSet === MYTH_SET ? '<p class="small mute">신화 장비는 4인 레이드(주간 보스)에서 얻는 신화의 정수로 만들어요. 항상 전설 등급으로 나와요. 하드·헬 처치 시 낮은 확률로 신화 장비가 바로 나오기도 해요.</p>' : ''}
    ${raidSet ? '<p class="small mute">레이드 장비는 개인 레이드에서 얻는 벨리알의 파편으로 만들어요. 레이드 보스에게만 강해지는 대신 다른 세트 효과를 포기해야 해요.</p>' : ''}
    <div class="panel setinfo"><b class="r5">${esc(set.name)} 세트</b> <span class="small mute">${esc(set.desc)}</span>
      <div class="small" style="margin-top:6px">${setSteps(set).map(([k, t]) => `<b>${k}세트</b> ${esc(t)}`).join(' · ')}</div>
      <div class="small mute" style="margin-top:4px">7부위: 무기 · 모자 · 상의 · 하의 · 목걸이 · 반지 ×2 (같은 세트 반지 2개를 끼면 2부위로 세요)</div></div>
    <div class="tabs" role="group" aria-label="무기 직업">${(['warrior', 'mage', 'archer', 'priest'] as BaseJob[]).map((j) => `<button class="${forgeJob === j ? 'on' : ''}" data-a="forgeJob" data-v="${j}">${JOBS[j].name} 무기</button>`).join('')}</div>
    <div class="petgrid" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr))">${bases.map(card).join('')}</div>
  </div>`;
}

let petSel: string | null = null;
let petOdds = false;
/** 펫 가방 등급 필터 (0 = 전체) */
let petGradeF = 0;
// ───────── 업적 · 칭호 ─────────
let achCat: AchCat | 'all' = 'all';
const achFmt = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}백만` : n >= 1e4 ? `${+(n / 1e4).toFixed(1)}만` : fmt(n));
const titleTag = (id?: string | null) => (id && TITLE_BY_ID[id] ? `<span class="ttl t${TITLE_BY_ID[id].tone}">${esc(TITLE_BY_ID[id].name)}</span>` : '');
function viewAch() {
  const s = S!;
  const pts = achPoints(s), msI = s.achMs ?? 0, ms = ACH_MS[msI];
  const owned = unlockedTitles(s);
  const titleSrc: Record<string, string> = {};
  for (const d of ACHS) for (const [i, t] of Object.entries(d.titles ?? {})) titleSrc[t] = `${d.name} ${achFmt(d.goals[+i])}${d.unit}`;
  ACH_MS.forEach((m) => { if (m.title) titleSrc[m.title] = `업적 점수 ${m.pts}점`; });
  const titles = TITLES.map((tt) => {
    const has = owned.includes(tt.id), on = s.title === tt.id;
    return `<button class="tchip t${tt.tone} ${on ? 'on' : ''} ${has ? '' : 'lock'}" data-a="setTitle" data-v="${has ? tt.id : ''}" ${has ? '' : 'disabled'} aria-pressed="${on}" title="${esc(has ? tt.desc : `잠김 · ${titleSrc[tt.id] ?? ''}`)}"><b>${esc(tt.name)}</b><span>${has ? esc(tt.desc) : `🔒 ${esc(titleSrc[tt.id] ?? '')}`}</span></button>`;
  }).join('');
  const list = ACHS.filter((d) => achCat === 'all' || d.cat === achCat).map((d) => {
    const v = d.get(s), got = s.ach?.[d.id] ?? 0, ready = achReady(s, d, v), done = got >= d.goals.length;
    const goal = d.goals[Math.min(got, d.goals.length - 1)];
    const pct = done ? 100 : Math.min(100, (v / goal) * 100);
    const r = ACH_REWARD[got];
    const tNext = d.titles?.[got];
    const dots = d.goals.map((g, i) => `<i class="${i < got ? 'got' : v >= g ? 'rdy' : ''}" title="${achFmt(g)}${d.unit}${d.titles?.[i] ? ` · 칭호 ${TITLE_BY_ID[d.titles[i]].name}` : ''}"></i>`).join('');
    return `<div class="achrow ${ready ? 'ready' : ''} ${done ? 'done' : ''}">
      <div class="achn"><b>${esc(d.name)}</b> <span class="achdots">${dots}</span>${tNext ? ` <span class="small">${titleTag(tNext)}</span>` : ''}
        <div class="small mute">${done ? '모든 단계 달성!' : `${achFmt(Math.min(v, goal))} / ${achFmt(goal)}${d.unit} · 보상 ${achRewardText(r)} · 다이아 ${G.GEM_GAIN.ach} · ${r.pts}점`}</div>
        <div class="bar xp"><i style="width:${pct}%"></i></div></div>
      ${ready ? `<button class="btn sm" data-a="achClaim" data-v="${d.id}">받기${ready > 1 ? ` ×${ready}` : ''}</button>` : ''}</div>`;
  }).join('');
  const total = G.achReadyCount(s) - (ms && pts >= ms.pts ? 1 : 0);
  return `<div class="wrap">${backBtn()}
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>업적 <span class="small mute">점수 <b class="cp">${pts}</b> / ${ACH_MAX_PTS}</span></h2>
      <button class="btn sm" data-a="achClaim" ${total ? '' : 'disabled'}>모두 받기${total ? ` (${total})` : ''}</button></div>
    <div class="panel">${ms ? `<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="small"><b>점수 보상 ${msI + 1}/${ACH_MS.length}</b> · ${ms.pts}점: ${achRewardText(ms)}${ms.title ? ` · 칭호 ${titleTag(ms.title)}` : ''}</span>
      <button class="btn sm ${pts >= ms.pts ? '' : 'ghost'}" data-a="achMs" ${pts >= ms.pts ? '' : 'disabled'}>${pts >= ms.pts ? '받기' : `${ms.pts - pts}점 남음`}</button></div>
      <div class="bar xp" style="margin-top:6px"><i style="width:${Math.min(100, (pts / ms.pts) * 100)}%"></i></div>` : '<span class="small">점수 보상을 모두 받았어요!</span>'}</div>
    <h3>칭호 <span class="small mute">하나만 달 수 있어요 · 출전 파티 전원에게 효과 · 채팅·프로필에 표시</span></h3>
    <div class="tgrid">${titles}${s.title ? `<button class="tchip" data-a="setTitle" data-v=""><b>칭호 떼기</b><span>효과 없음</span></button>` : ''}</div>
    <div class="seg" role="group" aria-label="분류" style="margin:14px 0 8px;flex-wrap:wrap">${([['all', '전체'], ...ACH_CAT] as [string, string][]).map(([k, n]) => { const c = k === 'all' ? total : ACHS.filter((d) => d.cat === k).reduce((a, d) => a + achReady(s, d), 0); return `<button class="${achCat === k ? 'on' : ''}" data-a="achCat" data-v="${k}" aria-pressed="${achCat === k}">${n}${c ? ` <span class="nb">${c}</span>` : ''}</button>`; }).join('')}</div>
    <div class="achlist">${list}</div>
    <p class="small mute">처치 수·결투 승리·골드 벌이·빌려주기는 이번 업데이트부터 세요. 층·전투력·보유 용병·장비 같은 건 지금 상태로 바로 달성돼요.</p>
  </div>`;
}
/** 새로 받을 수 있게 된 업적 알림 */
let achSeen: number | null = null;
function achCheck() {
  if (!S) return;
  const n = G.achReadyCount(S);
  if (achSeen !== null && n > achSeen) setTimeout(() => toast(`🏆 업적 달성! 업적 화면에서 보상을 받으세요 (${n})`), 600);
  achSeen = n;
}

// ───────── 꾸미기 (용병단장 아바타 · 용병) ─────────
const cosColor = (id?: string | null) => (id ? COS_BY_ID[id]?.value : undefined);
/** 아바타·용병 그림 + 오라 + 이름표 */
function cosFigure(sprite: string, o: { aura?: string | null; plate?: string | null; name?: string; size?: 'lg' | 'sm' }) {
  const plate = o.plate ? COS_BY_ID[o.plate]?.value : null;
  return `<div class="cosfig ${o.size ?? ''}">${o.aura ? `<div class="cosaura" style="--ac:${cosColor(o.aura)}"></div>` : ''}<div class="cosspr">${sprite}</div>${o.name ? `<div class="cosplate ${plate ? `pl-${plate}` : ''}">${esc(o.name)}</div>` : ''}</div>`;
}
function avatarFigure(av: AvatarState | undefined, name: string, size = 120) {
  const px = (av as (AvatarState & { px?: Look }) | undefined)?.px;
  if (px) return cosFigure(pxCanvas(px, Math.round(size * 1.6)), { aura: av?.aura, plate: av?.plate, name, size: size >= 100 ? 'lg' : 'sm' });
  return cosFigure(avatarSprite(av?.look ?? {}, { size }), { aura: av?.aura, plate: av?.plate, name, size: size >= 100 ? 'lg' : 'sm' });
}
let avTab: 'body' | 'head' | 'outfit' | 'weapon' | CosKind = 'body';
let cosConfirm: string | null = null;
const swatch = (col: string, on: boolean, a: string, v: string, label: string) => `<button class="swatch ${on ? 'on' : ''}" style="--sw:${col}" data-a="${a}" data-k="${v.split('=')[0]}" data-v="${esc(v.split('=')[1] ?? '')}" aria-pressed="${on}" aria-label="${esc(label)}" title="${esc(label)}"></button>`;
function cosBuyBtn(id: string) {
  const it = COS_BY_ID[id];
  if (!it.price) return `<span class="small mute">🔒 ${esc(it.desc ?? '')}</span>`;
  return cosConfirm === id ? `<button class="btn sm" data-a="cosBuy" data-v="${id}">${fmt(it.price)}G 결제</button><button class="btn ghost sm" data-a="cosCancel">취소</button>` : `<button class="btn ghost sm" data-a="cosAsk" data-v="${id}">${fmt(it.price)}G</button>`;
}
/** 꾸미기 아이템 목록 (target = 'avatar' 또는 단원 uid) */
function cosList(kind: CosKind, target: string, cur: string | null | undefined, preview: (id: string | null) => string) {
  const s = S!;
  const items = COSMETICS.filter((c) => c.kind === kind);
  const none = `<div class="cositem ${!cur ? 'on' : ''}"><div class="cosprev">${preview(null)}</div><b class="small">없음</b><button class="btn ghost sm" data-a="cosWear" data-t="${esc(target)}" data-k="${kind}" data-v="" ${!cur ? 'disabled' : ''}>${!cur ? '사용 중' : '해제'}</button></div>`;
  return `<div class="cosgrid">${none}${items.map((it) => {
    const own = G.cosOwned(s, it.id), on = cur === it.id;
    return `<div class="cositem ${on ? 'on' : ''} ${own ? '' : 'locked'}"><div class="cosprev">${preview(it.id)}</div><b class="small">${esc(it.name)}</b>${own ? `<button class="btn ${on ? 'ghost' : ''} sm" data-a="cosWear" data-t="${esc(target)}" data-k="${kind}" data-v="${it.id}" ${on ? 'disabled' : ''}>${on ? '사용 중' : '착용'}</button>` : cosBuyBtn(it.id)}</div>`;
  }).join('')}</div>`;
}
function viewAvatar() {
  const s = S!;
  const av = G.avatarOf(s), look = av.look;
  const name = (CLOUD && Cloud.username) || s.roster.find((c) => c.isHero)?.name || '용병단장';
  const L = { ...look };
  const pv = (patch: Record<string, unknown>) => avatarSprite({ ...L, ...patch }, { size: 56 });
  const opt = (k: string, vals: string[], lockOf?: (v: string) => string | null) => `<div class="avopts">${vals.map((v) => {
    const lockId = lockOf?.(v) ?? null; const locked = !!lockId && !G.cosOwned(s, lockId);
    const on = (L as Record<string, unknown>)[k] === v || (!(k in L) && ({ body: 'warrior', hair: 'short', head: 'none', weapon: 'sword', shield: 'none' } as Record<string, string>)[k] === v);
    return `<div class="avopt ${on ? 'on' : ''} ${locked ? 'locked' : ''}"><button class="avpick" data-a="avSet" data-k="${k}" data-v="${v}" ${locked ? 'disabled' : ''} aria-pressed="${on}">${pv({ [k]: v })}<span>${esc(PART_KO[v] ?? v)}</span></button>${locked ? cosBuyBtn(lockId!) : ''}</div>`;
  }).join('')}</div>`;
  const colors = (k: string, list: string[], label: string) => `<div class="avrow"><span class="small mute">${label}</span><div class="swatches">${list.map((c) => swatch(c, (L as Record<string, unknown>)[k] === c, 'avSet', `${k}=${c}`, c)).join('')}</div></div>`;
  const TABS: [typeof avTab, string][] = [['body', '외형'], ['head', '모자'], ['outfit', '옷'], ['weapon', '무기'], ['cape', '망토'], ['wings', '날개'], ['aura', '오라'], ['plate', '이름표'], ['ent', '등장 효과']];
  let body = '';
  if (avTab === 'body') {
    body = `<h4>체형·복장</h4>${opt('body', ['warrior', 'mage', 'archer', 'priest'])}
      <h4>머리 모양</h4>${opt('hair', AVATAR_PARTS.hair)}
      ${colors('hairColor', AVATAR_HAIRS.slice(0, 9), '머리색')}
      <div class="avrow"><span class="small mute">특별 머리색</span>${cosList('hairColor', 'avatar', av.hairId, (id) => avatarSprite({ ...L, hairColor: cosColor(id) ?? L.hairColor }, { size: 48 }))}</div>
      ${colors('skin', AVATAR_SKINS, '피부')}
      <label class="chk"><input type="checkbox" data-av="beard" ${L.beard ? 'checked' : ''}> 수염</label>`;
  } else if (avTab === 'head') body = opt('head', AVATAR_PARTS.head, (v) => (FREE_HEADS.includes(v) ? null : `head:${v}`));
  else if (avTab === 'outfit') body = `${colors('outfit', OUTFIT_COLORS, '옷 색')}${colors('trim', TRIM_COLORS, '장식 색')}`;
  else if (avTab === 'weapon') body = `<h4>무기</h4>${opt('weapon', AVATAR_PARTS.weapon)}<h4>방패</h4>${opt('shield', AVATAR_PARTS.shield)}`;
  else {
    const cur = avTab === 'cape' ? av.capeId : avTab === 'wings' ? av.wingsId : avTab === 'aura' ? av.aura : avTab === 'plate' ? av.plate : avTab === 'ent' ? av.ent : null;
    const prev = (id: string | null) => avTab === 'cape' ? avatarSprite({ ...L, cape: cosColor(id) ?? null }, { size: 56 }) : avTab === 'wings' ? avatarSprite({ ...L, wings: cosColor(id) ?? null }, { size: 56 })
      : avTab === 'aura' ? cosFigure(avatarSprite(L, { size: 48 }), { aura: id }) : avTab === 'plate' ? `<div class="cosplate ${id ? `pl-${COS_BY_ID[id].value}` : ''}">${esc(name)}</div>` : `<span class="entprev ent-${id ? COS_BY_ID[id].value : 'none'}">${avatarSprite(L, { size: 48 })}</span>`;
    body = `${avTab === 'ent' ? '<p class="small mute">4인 레이드·결투 무대에 들어설 때 연출 (용병에게도 달 수 있어요)</p>' : avTab === 'wings' ? '<p class="small mute">날개는 용병단장 전용이에요</p>' : ''}${cosList(avTab as CosKind, 'avatar', cur, prev)}`;
  }
  return `<div class="wrap">${backBtn()}
    <h2>용병단장 꾸미기</h2>
    <p class="small mute">전투에는 나가지 않는 나만의 캐릭터예요. 마을 광장에서 다른 사람들에게 이 모습으로 보여요. 기본 머리·색·무기는 무료, 특별한 건 골드 상점이나 4인 레이드·업적 보상으로 얻어요. 망토·오라·이름표·등장 효과는 각 용병 창의 「꾸미기」 탭에서 용병에게도 달 수 있어요.</p>
    <div class="avwrap">
      <div class="panel avstage">${avatarFigure(av, name, 168)}<div class="small mute" style="margin-top:8px">보유 꾸미기 ${COSMETICS.filter((c) => G.cosOwned(s, c.id)).length}/${COSMETICS.length}</div></div>
      <div class="panel avedit">
        <div class="tabs" role="group" aria-label="꾸미기 분류" style="flex-wrap:wrap">${TABS.map(([k, n]) => `<button class="${avTab === k ? 'on' : ''}" data-a="avTab" data-v="${k}" aria-pressed="${avTab === k}">${n}</button>`).join('')}</div>
        <div class="avbody">${body}</div>
      </div>
    </div>
  </div>`;
}
/** 캐릭터 창 「꾸미기」 탭 (용병: 망토·오라·이름표·등장 효과) */
/** 시즌 2 픽셀 커마: 부위 고르기 + 염색 (무기·보조는 직업이 정함) */
function pxCosPanel(c: Character) {
  const l = c.look!;
  const parts = (Object.keys(PX_OPTIONS) as Layer[]).filter((k) => !PX_LOCKED.includes(k) && PX_OPTIONS[k].length > 1).map((k) => `<div class="pxrow"><span class="pxl">${PX_LABEL[k]}</span><div class="pxopts">${PX_OPTIONS[k].map((v) => `<button class="${(l[k] ?? '') === v ? 'on' : ''}" data-a="pxSet" data-uid="${esc(c.uid)}" data-k="${k}" data-v="${v}">${esc(PX_NAME[v] ?? v)}</button>`).join('')}</div></div>`).join('');
  const dyes = (Object.keys(PX_SWATCH) as (keyof Look['dye'])[]).map((k) => `<div class="pxrow"><span class="pxl">${PX_DYE_LABEL[k]}</span><div class="pxsw">${PX_SWATCH[k].map((col) => `<button class="${l.dye[k] === col ? 'on' : ''}" style="background:${col}" aria-label="${PX_DYE_LABEL[k]} ${col}" data-a="pxDye" data-uid="${esc(c.uid)}" data-k="${k}" data-v="${col}"></button>`).join('')}</div></div>`).join('');
  return `<div class="pxcos"><div class="pxprev">${pxCanvas(l, 192)}</div><div class="sec"><h3>모습</h3>${parts}</div><div class="sec"><h3>염색</h3>${dyes}</div>
    <p class="small mute">무기는 직업에 따라 정해져요. 모습은 언제든 무료로 바꿀 수 있어요.</p></div>`;
}
function mercCosPanel(c: Character) {
  const kinds = MERC_KINDS;
  return `<div class="avwrap">
    <div class="panel avstage">${cosFigure(avatar(c, 120), { aura: c.cos?.aura, plate: c.cos?.plate, name: c.name, size: 'lg' })}</div>
    <div class="avedit">${kinds.map((k) => `<h4>${COS_KIND_KO[k]}</h4>${cosList(k, c.uid, c.cos?.[k as 'cape'], (id) => k === 'cape' ? charSprite(JOBS[c.jobId].base, c.name, JOBS[c.jobId].tier, { size: 56, cape: cosColor(id) }) : k === 'aura' ? cosFigure(avatar(c, 48), { aura: id }) : k === 'plate' ? `<div class="cosplate ${id ? `pl-${COS_BY_ID[id].value}` : ''}">${esc(c.name)}</div>` : `<span class="entprev ent-${id ? COS_BY_ID[id].value : 'none'}">${avatar(c, 48)}</span>`)}`).join('')}
      <p class="small mute">꾸미기는 용병단장 화면의 상점에서 사거나 레이드·업적으로 얻어요. 하나를 여러 용병이 같이 써도 돼요.</p></div>
  </div>`;
}

// ───────── 마을 광장 ─────────
let pz: { ch: Cloud.PlazaChannel; run: PlazaRun | null } | null = null;
let pzCount = 0;
let pzLog: string[] = [];
let pzPick: { id: string; name: string } | null = null;
let pzSayAt = 0;
const pzMe = () => ({ id: myId(), name: Cloud.username || '용병단장', av: { ...G.avatarOf(S!), px: G.hero(S!)?.look }, title: S!.title ? TITLE_BY_ID[S!.title]?.name ?? null : null });
function plazaJoin() {
  if (pz || !CLOUD || !Cloud.session || !S) return;
  const ch = Cloud.joinPlaza((m) => { pzCount = m.length; if (pz?.run) pz.run.sync(m); }, (ev, p) => pz?.run?.msg(ev, p));
  if (!ch) return;
  pz = { ch, run: null };
  const me = pzMe();
  ch.track({ id: me.id, name: me.name, av: me.av, title: me.title, x: 50, y: 52 });
}
function plazaLeave() {
  if (!pz) return;
  pz.run?.stop(); pz.ch.leave(); pz = null; pzPick = null;
}
function plazaMount() {
  const box = document.getElementById('pzbox');
  if (!box || !pz || pz.run) return;
  const me = pzMe();
  pz.run = mountPlaza({
    host: box, me, h: { figure: (av, name, title) => `${title ? `<span class="ttl t4 pzttl">${esc(title)}</span>` : ''}${avatarFigure(av, name, 64)}`, esc },
    send: (ev, p) => pz?.ch.send(ev, p),
    onDoor: (to) => { if (to === 'raid4' && !Cloud.session) return; screen = to as Screen; render(); },
    onPick: (id, name) => { pzPick = { id, name }; render(); },
    onLog: (line) => { pzLog = [...pzLog, line].slice(-6); const side = document.getElementById('pzside'); if (side) side.innerHTML = plazaSide(); },
  });
  pz.run.sync(pz.ch.members());
}
function plazaSide() {
  const fr = pzPick ? friends.find((f) => f.other === pzPick!.id) : null;
  const friend = fr?.status === 'accepted';
  return `${pzPick ? `<div class="panel pzmenu"><div class="row" style="justify-content:space-between"><b>${esc(pzPick.name)}</b><button class="btn ghost sm xbtn" data-a="pzClose" aria-label="닫기">✕</button></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
        ${friend ? `<button class="btn sm" data-a="profile" data-v="${esc(pzPick.id)}">프로필</button><button class="btn sm" data-a="go" data-to="duel">결투하러 가기</button>` : fr ? '<span class="small mute">친구 요청 대기 중</span>' : `<button class="btn sm" data-a="friendAdd" data-v="${esc(pzPick.name)}">친구 신청</button>`}
        ${r4 ? `<button class="btn ghost sm" data-a="r4Invite" data-v="${esc(pzPick.id)}">레이드 초대</button>` : ''}
      </div></div>` : ''}
    <div class="pzlog">${pzLog.map((l) => `<div>${esc(l)}</div>`).join('') || '<div class="small mute">광장에서 한 말이 여기 남아요</div>'}</div>`;
}
function viewPlaza() {
  if (!CLOUD || !Cloud.session) return `<div class="wrap">${backBtn()}<h2>마을 광장</h2><p class="mute">로그인해야 들어갈 수 있어요.</p></div>`;
  plazaJoin();
  return `<div class="wrap">
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px">${backBtn()}<span class="small mute"><b>${pzCount}</b>명 접속 중 · <kbd>↑↓←→</kbd>/<kbd>WASD</kbd> 이동 · 바닥 누르면 걸어가기 · 건물 앞에서 <kbd>E</kbd> · <button class="linkb" data-a="go" data-to="avatar">내 모습 꾸미기</button></span></div>
    <div class="pzbox" id="pzbox"></div>
    <div class="pzbar">
      <form class="row" data-form="pzsay" style="gap:6px;flex:1;min-width:220px"><input id="pzin" maxlength="60" placeholder="광장에 말하기 (Enter)" autocomplete="off" style="flex:1"><button class="btn sm" type="submit">말하기</button></form>
      <div class="row pzemos" role="group" aria-label="감정 표현">${EMOTES.map((e) => `<button class="btn ghost sm" data-a="pzEmo" data-v="${e}" aria-label="감정 표현 ${e}">${e}</button>`).join('')}</div>
    </div>
    <div id="pzside">${plazaSide()}</div>
  </div>`;
}

function viewPets() {
  const s = S!;
  const act = G.activePet(s);
  const bag = s.pets.filter((p) => p.uid !== s.activePet).sort((a, b) => b.grade - a.grade || b.stars - a.stars || a.kind.localeCompare(b.kind));
  const owned = new Set(s.pets.map((p) => `${p.kind}:${p.grade}`));
  const stars = (n: number) => `<span class="stars" aria-label="${n}성">${'★'.repeat(n)}<span class="off">${'☆'.repeat(PET_MAX_STARS - n)}</span></span>`;
  const evoBtn = (p: Pet) => {
    if (p.evo || p.grade < 5 || p.stars < PET_MAX_STARS) return '';
    const food = G.evoFood(s, p);
    return `<button class="btn sm" data-a="petEvolve" data-id="${p.uid}" ${food && s.gold >= PET_EVO_GOLD ? '' : 'disabled'} title="다른 전설 펫 1마리 + ${fmt(PET_EVO_GOLD)}G · 효과 ×1.5 + 추가 효과">✦ 진화 · ${fmt(PET_EVO_GOLD)}G${food ? '' : ' (전설 재료 없음)'}</button>`;
  };
  const hero = act ? `<div class="petband r${act.grade}b" aria-label="동행 중인 펫">
      <span class="petpic sm">${petSprite(act.kind, act.grade, { size: 40 })}</span>
      <div class="pbi"><div><span class="tag">동행</span> <b class="g${act.grade}">${esc(petName(act))}</b> <span class="small g${act.grade}">${PET_GRADE_NAME[act.grade]}</span> ${stars(act.stars)}${act.evo ? ' <span class="small g5">✦ 진화</span>' : ''}</div>
        <div class="small"><b>${esc(petEffectText(act))}</b> <span class="mute">· 출전 파티 전원</span></div></div>
      ${evoBtn(act)}
    </div>` : `<div class="petband empty">${itemSprite('egg', { size: 32 })}<span class="small mute">동행 중인 펫이 없어요. 소환해서 가방에서 골라 주세요.</span></div>`;
  const GRADE_TABS = [0, 5, 4, 3, 2, 1] as const;
  const gradeN = (g: number) => (g ? bag.filter((p) => p.grade === g).length : bag.length);
  const shown = petGradeF ? bag.filter((p) => p.grade === petGradeF) : bag;
  const cmp = (p: Pet) => {
    if (!act) return '';
    const d = PET_GRADE_PCT[p.grade] + p.stars - (PET_GRADE_PCT[act.grade] + act.stars);
    if (act.kind !== p.kind) return ` <span class="small mute">(지금 동행: ${esc(petEffectText(act))})</span>`;
    return ` <span class="small ${d > 0 ? 'up' : d < 0 ? 'down' : 'mute'}">(지금보다 ${d > 0 ? '+' : ''}${d}%p)</span>`;
  };
  const detail = (sel: Pet) => `<div class="petsel r${sel.grade}b"><div class="psi"><b class="g${sel.grade}">${PET_GRADE_NAME[sel.grade]} ${esc(petName(sel))}</b> ${stars(sel.stars)}<div class="small">${esc(petEffectText(sel))}${cmp(sel)}</div><div class="small mute">${esc(PET_BY_ID[sel.kind].desc)}</div></div>
      <div class="row psb" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="petUse" data-id="${sel.uid}">데려가기</button><button class="btn ghost sm" data-a="petSell" data-id="${sel.uid}">보내기 +${fmt(petSellPrice(sel))}G</button>${evoBtn(sel)}</div></div>`;
  const COLS = 4;
  const selIdx = shown.findIndex((p) => p.uid === petSel);
  const rowEnd = selIdx < 0 ? -1 : Math.min(shown.length - 1, Math.floor(selIdx / COLS) * COLS + COLS - 1);
  const tiles = shown.map((p, i) => `<button class="pettile r${p.grade}b ${p.uid === petSel ? 'on' : ''}" data-a="petSel" data-id="${p.uid}" aria-pressed="${p.uid === petSel}" aria-expanded="${p.uid === petSel}">
      ${petSprite(p.kind, p.grade, { size: 48 })}<span class="pn g${p.grade}">${esc(PET_BY_ID[p.kind].name)}</span><span class="small">${stars(p.stars)}</span></button>${i === rowEnd ? detail(shown[selIdx]) : ''}`).join('');
  const lowN = bag.filter((p) => p.grade <= 2).length;
  const recent = G.lastHatch.length ? `<div class="hatch">${G.lastHatch.slice(0, 10).map((h) => `<span class="hx r${h.grade}b" title="${PET_GRADE_NAME[h.grade]} ${esc(PET_BY_ID[h.kind].name)}">${petSprite(h.kind, h.grade, { size: 32 })}</span>`).join('')}</div>` : '';
  return `<div class="wrap">${backBtn()}
    <h2>펫 우리</h2>
    ${Cloud.S2TEST ? '<button class="btn ghost sm" data-a="go" data-to="summon">← 뽑기</button>' : ''}
    ${hero}
    <div class="panel petshop">
      ${Cloud.S2TEST ? `<div class="row petsum">${itemSprite('egg', { size: 28 })}<b>소환권 ${fmt(s.petTickets ?? 0)}장</b>
        <span class="petsum-b">${drawBtns(s, 'pet', (n) => `data-a="buyEgg" data-n="${n}"`, '소환')}</span></div>${gemAskRow(s, 'pet', (n) => `data-a="buyEgg" data-n="${n}"`)}`
      : `<div class="row petsum">${itemSprite('egg', { size: 28 })}<b>펫 알 ${fmt(EGG_PRICE)}G</b>
        <span class="petsum-b"><button class="btn sm" data-a="buyEgg" data-n="1" ${s.gold < EGG_PRICE ? 'disabled' : ''}>1개</button>
        <button class="btn ghost sm" data-a="buyEgg" data-n="10" ${s.gold < EGG_PRICE * 10 ? 'disabled' : ''}>10개 · ${fmt(EGG_PRICE * 10)}G</button></span></div>`}
      ${recent}
      <button class="linkbtn small" data-a="petOdds" aria-expanded="${petOdds}">${petOdds ? '▴ 접기' : '▾ 확률·규칙 보기'}</button>
      ${petOdds ? `${Cloud.S2TEST ? summonLevelMeter(s, 'pet') + legendMeter(LEGEND_DRAW_LIMIT - (s.petLegendMisses ?? 0)) : ''}<p class="small mute" style="margin:4px 0 0">부화 확률: 일반 ${EGG_ODDS[1]}% · 고급 ${EGG_ODDS[2]}% · 희귀 ${EGG_ODDS[3]}% · 영웅 ${EGG_ODDS[4]}% · 전설 ${EGG_ODDS[5]}%<br>등급별 효과 ${Object.values(PET_GRADE_PCT).join('/')}% + ★ 하나당 1%p (최대 ★${PET_MAX_STARS}). 같은 종류·등급이 나오면 자동 합성돼요. 보스 첫 처치·무한 탑·월드보스에서도 알이 나와요.${Cloud.S2TEST ? ' 천장은 소환권 사용 시 누적되고 전설 펫이 나오면 초기화돼요.' : ''}</p>` : ''}
    </div>
    <div class="row pethead"><h3 style="margin:0">펫 가방 <span class="small mute">${bag.length}마리</span></h3>
      <span class="row" style="gap:6px;align-items:center"><span class="small mute">도감 ${owned.size}/${PET_KINDS.length * 5}</span>${lowN ? `<button class="btn ghost sm" data-a="petSellLow">일반·고급 ${lowN}마리 보내기</button>` : ''}</span></div>
    <div class="tabs petgf" role="group" aria-label="등급">${GRADE_TABS.map((g) => `<button class="${petGradeF === g ? 'on' : ''}" data-a="petGrade" data-v="${g}" aria-pressed="${petGradeF === g}">${g ? PET_GRADE_NAME[g] : '전체'} ${gradeN(g)}</button>`).join('')}</div>
    <div class="petbag">${tiles || `<p class="mute">${bag.length ? '이 등급 펫이 없어요.' : '가방이 비어 있어요.'}</p>`}</div>
  </div>`;
}

let refineView: GroupView = 'party';
// ───────── 제련 옵션 표 ─────────
const potTab = { open: false, slot: 'weapon' as PotSlot, tier: 7, add: false, uid: '' };
function potTablePanel() {
  const s = S!;
  if (!potTab.open) return `<button class="btn ghost sm" data-a="potTable" style="margin:4px 0 10px">📜 가능한 옵션 보기</button>`;
  const sel = potTab.uid ? G.findEquip(s, potTab.uid)?.e ?? null : null;
  const cur = sel ? ((potTab.add ? sel.add : sel.options) ?? []) : [];
  const [common, uni, leg] = POT_POOLS[potTab.slot];
  const rows = [...common.map((o) => [o, 1] as const), ...uni.map((o) => [o, 3] as const), ...leg.map((o) => [o, 4] as const)];
  const n = (g: number) => common.length + (g >= 3 ? uni.length : 0) + (g >= 4 ? leg.length : 0);
  const body = rows.map(([o, from]) => {
    const mine = cur.find((c) => c.key === o.key);
    return `<tr class="${mine ? 'mine' : ''}"><th>${esc(o.key === 'critDmg' ? '치명타 피해' : o.key === 'crit' ? '치명타 확률' : MOD_LABEL[o.key] ?? o.key)}${mine ? ' <span class="tag">장착</span>' : ''}</th>${[1, 2, 3, 4].map((g) => g < from ? '<td class="mute">—</td>' : `<td class="p${g}">${esc(optText({ ...o, value: potValue(o, potTab.tier, g, potTab.add) }).replace(/^.*? (?=[+-])/, ''))}</td>`).join('')}</tr>`;
  }).join('');
  const SL: [PotSlot, string][] = [['weapon', '무기'], ['armor', '모자·상의·하의'], ['accessory', '목걸이·반지']];
  return `<div class="panel pottab">
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>가능한 옵션${sel ? ` · <span class="small">${esc(EQUIP_BY_ID[sel.baseId].name)}</span>` : ''}</b><button class="btn ghost sm xbtn" data-a="potTableClose" aria-label="닫기">✕</button></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">
      <div class="tabs" role="group" aria-label="부위">${SL.map(([k, nm]) => `<button class="${potTab.slot === k ? 'on' : ''}" data-a="potSlot" data-v="${k}" aria-pressed="${potTab.slot === k}">${nm}</button>`).join('')}</div>
      <div class="tabs" role="group" aria-label="종류">${([[false, '잠재'], [true, '에디셔널 (수치 ½)']] as const).map(([a, nm]) => `<button class="${potTab.add === a ? 'on' : ''}" data-a="potAdd" data-v="${a ? 1 : 0}" aria-pressed="${potTab.add === a}">${nm}</button>`).join('')}</div>
      <label class="small">티어 <select data-change="potTier">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<option value="${x}" ${potTab.tier === x ? 'selected' : ''}>${x}${x === 9 ? ' (신화)' : x === 8 ? ' (세트)' : ''}</option>`).join('')}</select></label>
    </div>
    <div style="overflow-x:auto"><table class="ptable"><thead><tr><th>옵션</th>${[1, 2, 3, 4].map((g) => `<th>${potBadge(g)}<br><span class="small mute">${n(g)}종</span></th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
    <ul class="small mute pnotes">
      <li>등급 상승: 레어→에픽 ${POT_UP[1]}% (천장 ${POT_PITY[1]}회) · 에픽→유니크 ${POT_UP[2]}% (${POT_PITY[2]}회) · 유니크→레전드리 ${POT_UP[3]}% (${POT_PITY[3]}회)</li>
      <li>첫 줄은 항상 현재 등급, 2·3번째 줄은 40% 확률로 같은 등급 · 아니면 한 등급 아래 (수치도 그 등급 기준)</li>
      <li>한 줄은 그 등급에서 나올 수 있는 옵션 중 균등 확률이고, 같은 옵션은 한 장비에 겹쳐 붙지 않아요</li>
      <li>치명타 확률은 100%가 상한이에요. 넘친 만큼은 효과가 없어요</li>
    </ul></div>`;
}

function viewRefinery() {
  const s = S!;
  const tabs: [GroupView, string][] = [['party', '내 캐릭터'], ['bag', `가방 ${s.inventory.length}`]];
  const body = refineView === 'bag' ? bagList('refine')
    : (refineView === 'party' ? G.partyChars(s) : orderedRoster(s)).map((c) => equipGroup(c, 'refine')).join('');
  return `<div class="wrap">${backBtn()}
    <h2>제련소</h2>
    <p class="small mute"><b>잠재능력</b>은 제련석으로, <b>에디셔널 잠재</b>는 고대 룬석으로 3줄을 새로 새겨요. 새길 때마다 확률로 등급이 올라가고(${potBadge(1)}→${potBadge(2)}→${potBadge(3)}→${potBadge(4)}), 천장에 닿으면 확정이에요. 등급이 높을수록 수치가 크고, 유니크부터 전용 옵션이 붙어요. 무기 · 방어구(모자·상의·하의) · 장신구(목걸이·반지)마다 나오는 옵션이 달라요. 첫 줄은 현재 등급, 2·3번째 줄은 가끔 한 등급 아래로 나와요. 에디셔널 수치는 잠재의 절반이에요.<br>
    제련석: 던전 (일반 ${REFINE_CHANCE.normal}% · 엘리트 ${REFINE_CHANCE.elite}% · 보스 ${REFINE_CHANCE.boss}%) · 보유 <b>${s.refineStones}</b>개<br>
    고대 룬석: 일일 던전 · 무한 탑 첫 돌파 · 월드보스 · 보유 <b>${s.runes ?? 0}</b>개</p>
    ${potTablePanel()}
    <div class="tabs" role="group" aria-label="보기">${tabs.map(([v, n]) => `<button class="${refineView === v ? 'on' : ''}" data-a="refineView" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="groups">${body}</div>
  </div>`;
}

/** 이용권 사용 버튼 (가지고 있을 때만) */
function ticketBtn(id: G.TicketId, label = '') {
  const n = G.ticketCount(S!, id);
  if (!n) return '';
  const tk = G.TICKETS[id];
  return `<button class="btn ghost sm tkuse" data-a="ticketUse" data-v="${id}" title="${esc(tk.desc)}">${tk.icon} ${label || tk.name} 사용 (${n})</button>`;
}
let abyssPick = 0;
/** 4인 레이드 로비: 헬 위의 심연 1~10단계 */
/** 시즌 2에는 심연 단계가 없어요 (레이드 층이 파티원 층을 따라감) */
function abyssCard(_s: G.GameState) { return ''; }
function viewShop() {
  const s = S!;
  const pots = G.potionsAvailable(s).map((p) => `<div class="item"><div><span class="eico">${potionIcon(p.id)}</span><span class="iname">${esc(p.name)}</span> <span class="small mute">보유 ${s.potions[p.id] ?? 0}</span><div class="istat">${MOD_LABEL[p.mod.key] ?? (p.mod.key === 'goldGain' ? '골드 획득' : p.mod.key)} +${p.mod.value}${p.mod.kind === 'pct' ? '%' : '%p'} · 이번 탐험 동안 파티 전체</div></div><div class="row buyn">${[1, 10, 100].map((n) => `<button class="btn sm ${n > 1 ? 'ghost' : ''}" data-a="buyPotion" data-id="${p.id}" data-n="${n}" ${s.gold < p.price * n ? 'disabled' : ''}>${n > 1 ? `+${n} · ` : ''}${fmt(p.price * n)}G</button>`).join('')}</div></div>`).join('');
  const sell = s.inventory.map((e) => `<div class="item"><div>${equipLine(e)}</div><button class="btn ghost sm" data-a="sell" data-e="${esc(e.uid)}">${fmt(G.sellPrice(e))}G 판매</button></div>`).join('');
  G.ensureShopDay(s);
  const deals = s.deals.map((d, i) => `<div class="icard r${d.equip.rarity}b ${d.sold ? 'sold' : ''}"><div class="who"><span class="small mute">${d.equip.rarity === 5 ? '★ 전설 입고' : '오늘의 상품'}</span></div><div>${equipLine(d.equip)}</div><div class="row" style="margin-top:auto">${d.sold ? '<span class="small mute">판매 완료</span>' : `<button class="btn sm" data-a="buyDeal" data-i="${i}" ${s.gold < d.price ? 'disabled' : ''}>${fmt(d.price)}G 구매</button>`}</div></div>`).join('');
  const sp = G.stonePrice(s);
  const pp = G.packPrice(s), pk = G.PACK_DAILY - (s.packBought ?? 0);
  return `<div class="wrap">${backBtn()}
    <h2>잡화점</h2>
    <section class="grid" style="margin-top:12px">
      <div class="row" style="justify-content:space-between"><h3>오늘의 상점 <span class="small mute">매일 오전 4시(한국 시간)에 10칸이 새로 들어와요 · 전설 2~3개 포함</span></h3></div>
      <div class="igrid" style="margin-top:0">${deals}</div>
      <div class="item"><div><span class="iname">🃏 신비 카드 팩</span> <span class="small mute">보유 ${s.cardPacks ?? 0} · 오늘 남은 재고 ${pk}개</span><div class="istat">개당 ${fmt(pp)}G · 카드 보관함에서 개봉</div></div>
        <div class="row">${[1, 3].map((n) => `<button class="btn sm" data-a="buyPack" data-n="${n}" ${pk && s.gold >= pp * Math.min(n, pk) ? '' : 'disabled'}>${n}개 ${fmt(pp * Math.min(n, Math.max(1, pk)))}G</button>`).join('')}</div></div>
      <div class="item"><div><span class="iname">강화석</span> <span class="small mute">보유 ${s.stones} · 오늘 남은 재고 ${s.stoneStock}개</span><div class="istat">개당 ${fmt(sp)}G</div></div>
        <div class="row">${[1, 5, 10].map((n) => `<button class="btn sm" data-a="buyStones" data-n="${n}" ${s.stoneStock ? '' : 'disabled'}>${n}개 ${fmt(sp * Math.min(n, Math.max(1, s.stoneStock)))}G</button>`).join('')}</div></div>
    </section>
    <section class="grid" style="margin-top:16px"><h3>이용권 <span class="small mute">사두고 필요할 때 써요 · 하루 구매 수 제한 (오전 4시 초기화)</span></h3>
      <div class="items">${(Object.keys(G.TICKETS) as G.TicketId[]).map((id) => { const tk = G.TICKETS[id]; const left = tk.perDay - G.ticketBoughtToday(s, id); return `<div class="item"><div><span class="iname">${tk.icon} ${esc(tk.name)}</span> <span class="small mute">보유 ${G.ticketCount(s, id)}${tk.perDay < 99 ? ` · 오늘 ${left}/${tk.perDay}장 남음` : ''}</span><div class="istat">${esc(tk.desc)}</div></div>
        <div class="row"><button class="btn sm" data-a="ticketBuy" data-v="${id}" ${left > 0 && s.gold >= tk.price ? '' : 'disabled'}>${fmt(tk.price)}G</button></div></div>`; }).join('')}</div>
    </section>
    <div class="cols" style="margin-top:16px">
      <section class="grid"><h3>버프 물약</h3><div class="items">${pots}
        <div class="item"><div><span class="iname">축복 주문서</span> <span class="small mute">보유 ${s.blessings}</span><div class="istat">강화 성공률 +10%p</div></div><div class="row buyn">${[1, 10].map((n) => `<button class="btn sm ${n > 1 ? 'ghost' : ''}" data-a="buyBless" data-n="${n}" ${s.gold < G.blessingPrice * n ? 'disabled' : ''}>${n > 1 ? `+${n} · ` : ''}${fmt(G.blessingPrice * n)}G</button>`).join('')}</div></div></div></section>
      <section class="grid"><h3>가방 판매</h3><div class="items">${sell || '<p class="mute">팔 장비가 없습니다.</p>'}</div></section>
    </div>
  </div>`;
}

/** 시즌 2: 아직 열리지 않은 콘텐츠 */
function viewClosed(sc: string) {
  const c = contentOf(sc)!;
  return `<div class="wrap closedv"><div class="back xrow"><button class="btn ghost sm xbtn" data-a="go" data-to="town" aria-label="닫기">✕</button></div>
    <div class="closedbox"><span class="lockico" aria-hidden="true">🔒</span><h2>${CONTENT_NAME[c]} 준비 중</h2>
    <p class="mute">시즌 2는 사냥·성장·스킬·석관부터 시작해요. ${CONTENT_NAME[c]}은(는) 차례로 열릴 예정이에요. 열리면 공지로 알려 드릴게요.</p></div>
  </div>`;
}
/** 시즌 2 골드 성장 (훈련소 자리) */
let growthStep: 1 | 10 | 100 | 0 = 1; // 0 = 최대
/** 성장 스탯 아이콘 (Codex ART_SPEC 10-7, 없으면 글자 배지) */
const GROW_GLYPH: Record<GrowthKey, string> = { atk: '攻', hp: 'HP', def: '防', crit: '會', critDmg: '爆', evade: '避' };
const growIco = (k: GrowthKey) => `<span class="gico g-${k}"><img src="./sprites/ui/st_${k}.png" alt="" onerror="this.remove()"><b>${GROW_GLYPH[k]}</b></span>`;
function viewTraining() {
  const s = S!;
  const want = growthStep || 1e9;
  const pm = G.priceMult(s);
  const bandLimit = growthBandLimit(s.growth);
  const pending = GROWTH.flatMap((g) => {
    const remaining = Math.min(g.max ?? bandLimit, bandLimit) - (s.growth?.[g.key] ?? 0);
    return remaining > 0 ? [`${g.name} +${fmt(remaining)}`] : [];
  });
  const finished = GROWTH.length - pending.length;
  const cards = GROWTH.map((g) => {
    const lv = s.growth?.[g.key] ?? 0;
    const maxed = g.max !== undefined && lv >= g.max;
    const locked = !maxed && lv >= bandLimit;
    const b = growthBuy(g, lv, want, s.gold, bandLimit);
    const next = growthCost(g, lv);
    const flat = g.key === 'atk' || g.key === 'hp' || g.key === 'def';
    const val = (x: number) => { if (!flat) return `${(x * g.per).toFixed(g.per < 0.1 ? 2 : 1)}%`; const v = x * g.per * pm; return v < 100 && v % 1 ? v.toFixed(1) : fmt(v); };
    const step = Math.max(1, b.n);
    return `<div class="gcard ${maxed ? 'max' : b.n ? 'can' : ''}">
      <div class="gtop">${growIco(g.key)}<div class="gname"><b>${esc(g.name)}</b><small>Lv.${fmt(lv)}${g.max ? `/${g.max}` : ''}</small></div></div>
      <div class="gval">+${val(lv)}</div>
      <div class="gnext">${maxed ? '최대 레벨' : locked ? '다음 구간 대기' : `다음 <b>+${val(lv + step)}</b>`}</div>
      <button class="gbuy" data-a="growBuy" data-hold="1" data-v="${g.key}" ${maxed || !b.n ? 'disabled' : ''}>${maxed ? '최대 레벨' : locked ? '구간 한도 도달' : `<span>Lv +${fmt(step)}</span><b>${uiIco('gold', 's')}${fmt(b.n ? b.cost : next)}</b>`}</button>
    </div>`;
  }).join('');
  return `<div class="wrap growwrap">${backBtn()}
    <div class="ghead"><h2>성장</h2><span class="ggold">${uiIco('gold')}<b>${fmt(s.gold)}</b></span></div>
    <div class="gstep" role="group" aria-label="한 번에 올릴 양">${([1, 10, 100, 0] as const).map((n) => `<button class="${growthStep === n ? 'on' : ''}" data-a="growStep" data-v="${n}" aria-pressed="${growthStep === n}">${n ? `×${n}` : '최대'}</button>`).join('')}</div>
    ${growthDone(s.growth) ? `<div class="panel growth-band"><div class="row"><b>성장 완료</b><span>${GROWTH.length}/${GROWTH.length}</span></div>
      <div class="small mute">모든 성장 스탯이 최대 Lv.${GROWTH_MAX}이에요. 이제 유물이 열렸어요.</div><button class="btn sm" data-a="go" data-to="relics">유물 뽑기</button></div>` : `<div class="panel growth-band"><div class="row"><b>Lv.${fmt(bandLimit)} 구간</b><span>${finished}/${GROWTH.length} 달성</span></div>
      <progress max="${GROWTH.length}" value="${finished}" aria-label="성장 구간 달성 스탯 수"></progress>
      <div class="small mute">남은 레벨 · ${pending.join(' · ')} · 최대 Lv.${GROWTH_MAX}</div></div>`}
    <div class="gcards">${cards}</div>
    <p class="small mute gtip">꾹 누르면 계속 올라가요 · 올린 스탯은 영원히 남아요 · 스탯마다 최대 Lv.${GROWTH_MAX}</p>
  </div>`;
}

/** 선택한 층에서 얻을 수 있는 것 (확률 공개) */
function dropInfo(floor: number) {
  const z = zoneOf(floor);
  const boss = z.boss.floor === floor;
  const tier = tierOfFloor(floor);
  const w = rarityWeights(floor);
  const sum = w.reduce((a, b) => a + b, 0);
  const pct = (x: number) => `${(Math.round((x / sum) * 1000) / 10).toString()}%`;
  const items = EQUIP_BASES.filter((b) => b.tier === tier);
  const st = STONE_CHANCE(floor), bl = BLESS_CHANCE(floor);
  const mons = z.pool.map((p) => esc(MONSTERS[p.id].name)).join(', ');
  return `<details class="panel drops" ${dropOpen ? 'open' : ''} data-drops><summary><h3>${localFloor(floor)}층에서 얻을 수 있는 것</h3></summary>
    <div class="dgrid">
      <div><div class="small mute">등장 몬스터</div>
        <p>${boss ? `<b class="g5">보스 ${esc(MONSTERS[z.boss.id].name)}</b> + ${z.boss.adds.map((id) => esc(MONSTERS[id].name)).join(', ')}` : `${mons}<br><span class="small">웨이브마다 10% 확률로 엘리트 <b class="g4">${esc(MONSTERS[z.elite].name)}</b></span>`}</p></div>
      <div><div class="small mute">장비 (T${tier})</div>
        <div class="tags">${items.map((b) => `<span class="tag">${esc(b.name)}</span>`).join('')}</div></div>
      <div><div class="small mute">장비가 나올 확률</div>
        <p class="small">일반 몬스터 ${DROP_CHANCE.normal}% · 엘리트 ${DROP_CHANCE.elite}% · 보스 ${DROP_CHANCE.boss}% (희귀 이상 확정)</p>
        <div class="small mute" style="margin-top:6px">나온 장비의 등급 확률</div>
        <div class="rprob">${(['일반', '고급', '희귀', '영웅', '전설'] as const).map((n, i) => `<span class="r${i + 1}">${n} ${pct(w[i])}</span>`).join('')}</div></div>
      <div><div class="small mute">재료</div>
        <p class="small">강화석: 일반 몬스터 ${Math.round(st.normal * 10) / 10}% (${1 + Math.floor(floor / 15)}개) · 엘리트 ${st.elite}% · ${boss ? `보스 확정 ${st.bossCount}개` : `보스 처치 시 확정`}<br>
        축복 주문서: 엘리트 ${bl.elite}% · ${boss ? `보스 확정 ${bl.bossCount}장` : '보스 처치 시 확정'}<br>
        제련석: 일반 몬스터 ${REFINE_CHANCE.normal}% · 엘리트 ${REFINE_CHANCE.elite}% · 보스 ${REFINE_CHANCE.boss}%${floor > 50 ? `<br>군단장의 핵: 보스만, 보스마다 하루 첫 처치 25~37개<br><b class="r5">세트 장비</b>: 엘리트 ${SET_DROP_CHANCE.elite}% · 보스 ${SET_DROP_CHANCE.boss}% (4세트 중 무작위)` : ''}${boss ? '<br>보스 첫 처치: 희귀 이상 장비 1개 + 보너스 골드' : ''}</p></div>
    </div>
    <p class="small mute" style="margin:8px 0 0">황금손 특성·탐욕의 물약 같은 효과로 골드·장비 획득량이 늘 수 있어요.</p>
  </details>`;
}

let gateRegion: string | null = null;
/** 던전 입구 첫 화면: 지역 고르기 */
function viewRegions() {
  const s = S!;
  const cards = REGIONS.map((r) => {
    if (!r.floors) return `<div class="region locked"><h3>${esc(r.name)}</h3><p class="small mute">${esc(r.desc)}</p><span class="tag">준비 중</span></div>`;
    const [a, b] = r.floors;
    const open = s.maxFloor + 1 >= a;
    const best = Math.max(0, Math.min(s.maxFloor, b) - a + 1);
    const total = b - a + 1;
    const zones = ZONES.filter((z) => z.floors[0] >= a && z.floors[1] <= b).map((z) => z.name.replace(/^마왕(성|방) · /, '')).join(' · ');
    return `<button class="region ${open ? '' : 'locked'}" data-a="pickRegion" data-v="${r.id}" ${open ? '' : 'disabled'}>
      <h3>${esc(r.name)}</h3><p class="small">${esc(r.desc)}</p>
      <div class="small mute">${esc(zones)}</div>
      <div class="bar xp" style="margin-top:8px"><i style="width:${Math.round((best / total) * 100)}%"></i></div>
      <div class="small">${open ? `진행 ${best}/${total}층${best >= total ? ' · 정복!' : ''}` : `${REGIONS[REGIONS.indexOf(r) - 1]?.name ?? ''} 끝까지 클리어하면 열려요`}</div>
    </button>`;
  }).join('');
  return `<div class="wrap">${backBtn()}
    <h2>던전 입구</h2>
    <p class="mute">들어갈 지역을 고르세요. 지역마다 1층부터 시작하고, 5층마다 새 구역과 보스가 있어요.</p>
    <div class="regions">${cards}
    </div>
  </div>`;
}

/** 실행 중 층 표시: 일일 던전이면 "황금 금고 3단계" */
function runLabel(f: number) {
  if (EX?.settings.duel) return `${EX.party.length}:${EX.settings.duel.foes.length} 결투`;
  if (EX?.settings.tower) return `무한 탑 ${f}층`;
  if (EX?.settings.rift) return `카드 던전 ${f}층`;
  const rd = EX?.settings.raid;
  if (rd) return `레이드 · ${RAID_DIFF_NAME[rd.diff]}`;
  const d = EX?.settings.daily;
  return d ? `${DAILY_BY_ID[d.id].name} ${d.stage}단계` : EX?.settings.tier ? tierLabel(EX.settings.tier, f) : `${localFloor(f)}층`;
}
const dailyStage: Record<string, number> = {};
const REWARD_ICON: Record<string, () => string> = {
  gold: () => itemSprite('gold', { size: 40 }), refine: () => itemSprite('refine', { size: 40 }), stone: () => itemSprite('stone', { size: 40 }),
  books: () => uiIco('book'), coffins: () => uiIco('coffin'), relic: () => uiIco('coffin'),
  exp: () => itemSprite('scroll', { size: 40 }), legion: () => equipSprite('accessory', 8, { size: 40, set: 'demon' }),
};
let raidDiff: RaidDiff = 'normal';
function viewRaid() {
  const s = S!;
  const st = G.raidState(s), form = raidForm(st.week);
  if (!G.raidOpen(s, raidDiff)) raidDiff = 'normal';
  const max = raidMaxHp(raidDiff), left = G.raidHpLeft(s, raidDiff), pct = (left / max) * 100;
  const claimed = new Set(st.claimed[raidDiff] ?? []);
  const m = RAID_DIFF[raidDiff].mult;
  const ms: [number, string][] = ([[25, `제련석 ${10 * m}`], [50, `군단장의 핵 ${70 * m}`], [75, `펫 알 (${RAID_DIFF[raidDiff].eggMin === 4 ? '영웅' : '희귀'} 이상)`], [100, `전설 세트 장비 · 핵 ${5 * m} · 골드 ${fmt(100000 * m)}`]] as [number, string][]).map(([p, t]) => [p, `${t} · 벨리알의 파편 ${MILESTONE_SCALES[p] * m}`]);
  gatePotions = gatePotions.filter((id) => (s.potions[id] ?? 0) > 0);
  const owned = POTIONS.filter((p) => (s.potions[p.id] ?? 0) > 0);
  const open = s.maxFloor >= 50;
  return `<div class="wrap">${backBtn()}
    <h2>개인 레이드</h2>
    ${open ? '' : '<p class="panel">마왕숲 50층을 클리어하면 열려요.</p>'}
    <div class="panel raidboss">
      <div class="raidpic">${monsterSprite(form.monster, { size: 128, boss: true, tags: ['demon', 'boss'] })}</div>
      <div style="flex:1;min-width:240px">
        <div class="small mute">이번 주 · ${nextResetText()} 형태가 바뀜</div>
        <h3 style="margin:2px 0">군단장 벨리알 · ${esc(form.name)}</h3>
        <p class="small" style="margin:4px 0"><b class="r5">공략</b> ${esc(form.tip)}</p>
        <div class="tabs" role="group" aria-label="난이도" style="margin:8px 0">${RAID_DIFFS.map((d) => `<button class="${raidDiff === d ? 'on' : ''}" data-a="raidDiff" data-v="${d}" ${G.raidOpen(s, d) ? '' : 'disabled'} title="${G.raidOpen(s, d) ? '' : '이전 난이도를 처치하면 열려요'}">${RAID_DIFF_NAME[d]}${st.everKilled[d] ? ' ✓' : ''}</button>`).join('')}</div>
        <div class="bar hp raidbar" aria-label="남은 HP"><i style="width:${pct.toFixed(1)}%"></i></div>
        <div class="row small" style="justify-content:space-between"><span>남은 HP ${fmt(left)} / ${fmt(max)} (${pct.toFixed(1)}%)</span><span>이번 주 최고 한 방 ${fmt(st.best)}</span></div>
      </div>
    </div>
    <div class="grid2">
      <div class="panel">
        <h3>구간 보상 <span class="small mute">이번 주 · ${RAID_DIFF_NAME[raidDiff]}</span></h3>
        ${ms.map(([p, t]) => `<div class="msrow ${claimed.has(p) ? 'done' : ''}"><b>${p === 100 ? '처치' : `${p}%`}</b><span class="small">${esc(t)}</span><span class="small">${claimed.has(p) ? '받음' : ''}</span></div>`).join('')}
        <p class="small" style="margin:8px 0 0">구간마다 <b>벨리알의 파편</b>도 받아요. 파편으로 제작소에서 <b>군단장 사냥꾼 세트</b>(레이드 보스 피해 최대 +70%)를 만들 수 있어요. 보유 <b>${s.scales}</b>개 <button class="btn ghost sm" data-a="go" data-to="forge">제작소</button></p>
        <p class="small mute" style="margin:6px 0 0">도전할 때마다 가한 피해만큼 골드·제련석·벨리알의 파편도 받아요. 한 번에 ${RAID_ROUNDS}라운드, 파티가 쓰러져도 넣은 피해는 남아요.</p>
      </div>
      <div class="panel">
        <h3>도전 <span class="small mute">오늘 ${G.raidLeft(s)}/${RAID_LIMIT} · 오전 4시 초기화</span> ${G.raidLeft(s) < RAID_LIMIT ? ticketBtn('raid', '+1') : ''}</h3>
        <p class="small">전투력 ${fmt(G.statePower(s))} · 펫 ${G.activePet(s) ? esc(PET_BY_ID[G.activePet(s)!.kind].name) : '없음'}</p>
        <h3 style="margin-top:10px">버프 물약 <span class="small mute">최대 ${MAX_POTIONS}종</span></h3>
        <div class="pots">${owned.map((p) => `<button class="pot ${gatePotions.includes(p.id) ? 'on' : ''}" data-a="pickPotion" data-id="${p.id}"><span class="row" style="gap:4px">${potionIcon(p.id, 24)}${esc(p.name)}</span><span class="small mute">×${s.potions[p.id]}</span></button>`).join('') || '<p class="small mute">물약이 없어요.</p>'}</div>
        <button class="btn" style="margin-top:10px;width:100%" data-a="raidGo" ${open && G.raidLeft(s) > 0 && left > 0 ? '' : 'disabled'}>${left > 0 ? `${RAID_DIFF_NAME[raidDiff]} 도전` : '이번 주 처치 완료'}</button>
      </div>
    </div>
  </div>`;
}
function startRaidRun() {
  const s = S!;
  const ex = G.startRaid(s, raidDiff, gatePotions);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  gatePotions = [];
  saveGame(s);
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  playFloor();
}

const unlockShort = (f: number) => `${regionOf(f).name.includes('성') ? '성' : '숲'} ${localFloor(f)}층`;

let hourlyHall: Awaited<ReturnType<typeof Cloud.fetchHourlyHall>> = null;
let hourlyHallAt = 0;
async function loadHourlyHall(force = false) {
  if (rankLoading || (!force && Date.now() - hourlyHallAt < 30000)) return;
  hourlyHallAt = Date.now();
  rankLoading = true;
  render();
  const owner = Cloud.session?.user.id;
  const result = await Cloud.fetchHourlyHall();
  rankLoading = false;
  if (Cloud.session?.user.id !== owner) return;
  if (result) hourlyHall = result;
  else if (force) toast('랭킹을 불러오지 못했어요', true);
  if (screen === 'rank') render();
}
if (CLOUD && Cloud.S2TEST) {
  window.setInterval(() => {
    if (screen === 'rank' && !document.hidden) void loadHourlyHall();
  }, 30000);
}

function viewHourlyHall() {
  const updated = hourlyHall?.updated_at;
  const time = updated ? new Date(updated).toLocaleTimeString('ko-KR', {
    timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit',
  }) : '';
  const topTen = (hourlyHall?.top ?? []).filter((row) => row.place <= 10);
  const podium = [1, 2, 3].map((place) => {
    const players = topTen.filter((row) => row.place === place);
    return `<li class="hall-medal hall-medal-${place}"><b>${place}위</b>
      ${players.length ? players.map((row) => `<div class="hall-medal-player ${row.is_me ? 'me' : ''}"><b>${esc(row.username)}</b><span>${fmt(row.power)}</span></div>`).join('') : '<span class="mute">기록 없음</span>'}</li>`;
  }).join('');
  const rows = topTen.filter((row) => row.place > 3).map((row) =>
    `<li class="${row.is_me ? 'me' : ''}"><span class="rk">${row.place}</span><b>${esc(row.username)}</b><span class="rv">${fmt(row.power)}</span></li>`
  ).join('');
  return `<div class="wrap">${backBtn()}<h2>명예의 전당</h2>
    <p class="small mute">전투력 순위 · 매시 정각 갱신${time ? ` · 마지막 갱신 ${time}` : ''}
      · 내 순위 <b>${hourlyHall?.mine ? `${hourlyHall.mine}위` : '기록 없음'}</b>
      <button class="btn ghost sm" data-a="rankRefresh" ${rankLoading ? 'disabled' : ''}>${rankLoading ? '불러오는 중…' : '새로고침'}</button></p>
    ${topTen.length ? `<ol class="hall-podium" aria-label="1위부터 3위">${podium}</ol>${rows ? `<ol class="ranklist" aria-label="4위부터 10위">${rows}</ol>` : ''}` : `<p class="mute">${rankLoading ? '불러오는 중…' : hourlyHall ? '아직 기록이 없어요.' : '전투력 순위를 불러오지 못했어요.'}</p>`}
  </div>`;
}
let rankKind: Cloud.RankKind = 'tower_best';
let rankData: { kind: string; top: Cloud.RankRow[]; mine: number | null; at: number } | null = null;
let rankLoading = false;
async function loadRanks(force = false) {
  if (rankLoading) return;
  if (!force && rankData && rankData.kind === rankKind && Date.now() - rankData.at < 30000) return;
  rankLoading = true; render();
  const r = await Cloud.fetchRanks(rankKind, raidWeek());
  rankLoading = false;
  rankData = r ? { kind: rankKind, ...r, at: Date.now() } : { kind: rankKind, top: [], mine: null, at: Date.now() };
  if (!r) toast('랭킹을 불러오지 못했어요', true);
  if (screen === 'rank') render();
}
function viewRank() {
  if (Cloud.S2TEST) return viewHourlyHall();
  const kinds: [Cloud.RankKind, string][] = [['tower_best', '무한 탑'], ['power', '전투력'], ['raid_best', '이번 주 레이드']];
  if (!rankData || rankData.kind !== rankKind) setTimeout(() => loadRanks(), 0);
  const val = (r: Cloud.RankRow) => rankKind === 'tower_best' ? `${r.tower_best}층` : rankKind === 'power' ? fmt(r.power) : fmt(r.raid_best);
  const rows = rankData && rankData.kind === rankKind ? rankData.top.map((r, i) => `<li class="${r.username === Cloud.username ? 'me' : ''}"><span class="rk ${i < 3 ? `top${i + 1}` : ''}">${i + 1}</span><b>${esc(r.username)}</b><span class="rv">${val(r)}</span></li>`).join('') : '';
  const mine = rankData?.kind === rankKind ? rankData.mine : null;
  return `<div class="wrap">${backBtn()}
    <h2>명예의 전당</h2>
    <div class="tabs" role="group" aria-label="랭킹 종류">${kinds.map(([k, n]) => `<button class="${rankKind === k ? 'on' : ''}" data-a="rankKind" data-v="${k}">${n}</button>`).join('')}</div>
    <p class="small mute">${rankKind === 'tower_best' ? '무한 탑 최고 돌파 층' : rankKind === 'power' ? '출전 전투력 (저장할 때 갱신)' : `이번 주(${raidForm().name}) 한 번 도전에서 넣은 최고 피해`} · 내 순위 <b>${mine ? `${mine}위` : '기록 없음'}</b>
      <button class="btn ghost sm" data-a="rankRefresh" ${rankLoading ? 'disabled' : ''}>${rankLoading ? '불러오는 중…' : '새로고침'}</button></p>
    <ol class="ranklist">${rows || `<p class="mute">${rankLoading ? '불러오는 중…' : '아직 기록이 없어요.'}</p>`}</ol>
  </div>`;
}

// ───────── 월드보스 (서버) ─────────
let wb: Awaited<ReturnType<typeof Cloud.wbStatus>> = null;
let wbLoading = false, wbBusy = false, wbAt = 0;
let wbLast: any = null;
async function loadWB(force = false) {
  if (wbLoading || (!force && Date.now() - wbAt < 15000)) return;
  wbLoading = true;
  wb = await Cloud.wbStatus(raidWeek(), kstToday());
  wbLoading = false; wbAt = Date.now();
  Cloud.subscribeWB((b) => { if (wb && b.season === raidWeek()) { wb.boss = b; if (screen === 'world') { const el = document.getElementById('wbhp'); if (el) el.outerHTML = wbHpBar(b); } } });
  if (screen === 'world') render();
}
const kstToday = () => kstDate();
function wbHpBar(b: Cloud.WBBoss | null) {
  if (!b) return `<div id="wbhp" class="small mute">첫 도전이 들어오면 이번 주 보스가 나타나요.</div>`;
  const pct = Math.max(0, (b.hp / b.max_hp) * 100);
  return `<div id="wbhp"><div class="bar e big"><i style="width:${pct}%"></i></div><p class="small" style="margin:4px 0 0">${b.killed_at ? `☠ 처치 완료${b.killer ? ` · 막타 ${esc(b.killer)}` : ''}` : `HP ${fmt(b.hp)} / ${fmt(b.max_hp)} (${pct.toFixed(1)}%)`}</p></div>`;
}
// ───────── 4인 레이드 (방장 화면이 전투 진행, 실시간 채널로 공유) ─────────
interface R4Room {
  code: string; host: boolean; diff: R4Diff; ch: Cloud.R4Channel; members: Cloud.R4Presence[];
  pick: string | null; ready: boolean; chars: Record<string, R4Member>;
  phase: 'lobby' | 'battle' | 'done'; st: R4State | null; log: { c: string; t: string }[];
  choice: { turn: string; owner: string; skills: { skillId: string; name: string; mp: number; ok: boolean; why?: string; interrupt?: number }[]; deadline: number } | null;
  result?: { win: boolean; frac: number; lines: string[]; pending?: boolean; contributions?: R4Contribution[] }; battle?: Raid4Battle; timer?: number; inBattle: string[]; sawHost?: boolean;
  boss: R4BossId;
  /** 시즌 2: 이번 전투의 레이드 층 (방장이 시작할 때 정해 알림) */
  floor?: number;
  /** 시즌 2: AI 동료 (빈자리) */
  ai?: R4Member[];
  /** 빠른 매칭으로 만든 방: 일정 시간 뒤 AI로 채워 자동 출발 */
  quick?: number;
  /** 회피 타임: 진행 중인 미니게임, 방장이 모으는 결과 */
  dodge?: { run?: DodgeRun; res: Record<string, number>; owners: string[]; timer?: number };
}
let r4: R4Room | null = null;
let r4CodeDraft = '';
const myId = () => Cloud.session?.user.id ?? '';
function r4Track() {
  if (!r4) return;
  const c = r4.pick ? G.byUid(S!, r4.pick) : null;
  r4.ch.track({ id: myId(), name: Cloud.username, host: r4.host, ready: r4.ready, diff: r4.host ? r4.diff : undefined, pick: c ? { uid: c.uid, name: c.name, jobId: c.jobId, level: c.level, power: charPower(c, G.petPartyMods(S!)), floor: G.ladderNow(S!) } : undefined });
}
/** 시즌 2: 최고 층 R4_S2_UNLOCK을 깨야 4인 레이드가 열림 */
const r4Locked = () => (S?.maxFloor ?? 0) < R4_S2_UNLOCK;
/** 레이드 층: 파티원 도전 층 중 최고 − 난이도 보정 (아직 캐릭터 정보가 없으면 내 도전 층) */
const r4RoomFloor = (room: R4Room) => (room.phase === 'battle' && room.floor) || r4S2Floor(room.members.map((m) => m.pick?.floor ?? 0).filter((f) => f > 0).concat(room.members.some((m) => m.pick?.floor) ? [] : [G.ladderNow(S!)]), room.diff);
/** 레이드 층 이름: 지옥은 「27층」, 악몽·종말은 「악몽 3층」 */
const r4FloorName = (l: number) => { const p = fromLadder(l); return p.t ? tierLabel(p.t, p.n) : `${p.n}층`; };
/** 내가 받을 보상 (고정값) */
const r4MyReward = (d: R4Diff, frac = 1, win = true) => G.r4RewardText(r4S2Reward(d, frac, win));
function r4Open(code: string, host: boolean, diff: R4Diff = 'normal') {
  if (r4Locked()) { toast(`4인 레이드는 ${R4_S2_UNLOCK}층을 깨면 열려요`, true); return; }
  if (r4) r4Leave();
  const ch = Cloud.joinR4(code, r4Sync, r4Msg);
  if (!ch) { toast('로그인이 필요해요', true); return; }
  r4 = { code, host, diff, ch, members: [], pick: null, ready: false, chars: {}, phase: 'lobby', st: null, log: [], choice: null, inBattle: [], boss: r4BossOfWeek() };
  const best = sortRoster(G.partyChars(S!))[0];
  if (best) r4.pick = best.uid;
  r4Track();
  screen = 'raid4'; render();
}
function r4Leave() {
  if (!r4) return;
  if (r4.host && r4.phase === 'battle') r4.ch.send('abort', { reason: '방장이 나갔어요' });
  clearTimeout(r4.timer); clearTimeout(r4.dodge?.timer); r4.dodge?.run?.stop();
  r4.ch.leave();
  r4 = null;
  lobby?.track(null);
}
// ── 시즌 2 빠른 매칭 · AI 동료 ──
let lobby: Cloud.LobbyChannel | null = null;
const QUICK_WAIT = 25;
function lobbyAdvertise() {
  if (!r4?.host || r4.phase !== 'lobby') { lobby?.track(null); return; }
  const n = r4.members.length + (r4.ai?.length ?? 0);
  if (!lobby) lobby = Cloud.joinLobby(() => {});
  lobby?.track(n < 4 ? { id: myId(), code: r4.code, diff: r4.diff, n, at: Date.now() } : null);
}
async function quickMatch(diff: R4Diff) {
  if (!lobby) lobby = Cloud.joinLobby(() => {});
  if (!lobby) { toast('로그인이 필요해요', true); return; }
  toast('빈자리 있는 방을 찾는 중…');
  await sleep(1500);
  const open = lobby.rooms().filter((r) => r.diff === diff && r.n < 4 && r.id !== myId()).sort((a, b) => a.at - b.at)[0];
  if (open) { r4Open(open.code, false); return; }
  const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  r4Open(code, true, diff);
  if (r4) { r4.quick = Date.now() + QUICK_WAIT * 1000; lobbyAdvertise(); const room = r4; setTimeout(() => { if (r4 === room && room.phase === 'lobby' && room.quick) { r4FillAi(); r4Start(); } }, QUICK_WAIT * 1000); }
}
/** 빈자리를 AI 동료로 채운다 (방에 없는 직업부터) */
function r4FillAi() {
  if (!r4?.host) return;
  const me = r4.pick ? G.byUid(S!, r4.pick) : null;
  if (!me) return;
  const have = new Set(r4.members.map((m) => m.pick ? JOBS[m.pick.jobId as JobId]?.base : null).filter(Boolean));
  const order = (['warrior', 'mage', 'archer', 'priest'] as BaseJob[]).sort((a, b) => Number(have.has(a)) - Number(have.has(b)));
  const need = 4 - r4.members.length;
  r4.ai = order.slice(0, Math.max(0, need)).map((b, i) => ({ owner: `ai:${i}`, ownerName: 'AI 동료', char: { ...G.aiCompanion(me, b, i), look: defaultLook(b) }, mods: G.petPartyMods(S!) }));
  lobbyAdvertise(); render();
}
function r4Sync(m: Cloud.R4Presence[]) {
  if (!r4) return;
  r4.members = m;
  const host = m.find((x) => x.host);
  if (!r4.host && host?.diff && R4[host.diff as R4Diff]) r4.diff = host.diff as R4Diff;
  if (host) r4.sawHost = true;
  if (!r4.host && !host && r4.sawHost) { toast('방장이 나가서 방이 닫혔어요', true); r4Leave(); if (screen === 'raid4') render(); return; }
  if (r4.host && r4.phase === 'battle') r4.members = m; // 나간 사람 차례는 자동으로
  if (r4.host && r4.phase === 'lobby') lobbyAdvertise();
  if (screen === 'raid4') render();
}
function r4SendChar() {
  if (!r4 || !r4.pick) return;
  const c = G.byUid(S!, r4.pick);
  if (!c) return;
  const mem: R4Member = { owner: myId(), ownerName: Cloud.username, char: JSON.parse(JSON.stringify(c)), mods: G.petPartyMods(S!) };
  if (r4.host) r4.chars[myId()] = mem; else r4.ch.send('char', mem);
}
const r4Line = (e: BattleEvent): { c: string; t: string } | null => {
  switch (e.t) {
    case 'skill': return { c: 'sk', t: `${e.actor}의 [${e.skill}]` };
    case 'attack': return { c: 'dm', t: `${e.actor}의 공격` };
    case 'damage': return { c: e.crit ? 'cr' : 'dm', t: `  ${e.from} → ${e.to} ${fmt(e.amount)}${e.crit ? ' 치명타!' : ''}` };
    case 'heal': return { c: 'hl', t: `  ${e.to} +${fmt(e.amount)} 회복` };
    case 'evade': return { c: 'st', t: `  ${e.to}이(가) 피했다` };
    case 'status': return { c: 'st', t: `  ${e.to}: ${e.label}` };
    case 'dot': return { c: 'st', t: `  ${e.to} ${e.status === 'poison' ? '독' : '화상'} ${fmt(e.amount)}` };
    case 'stunned': return { c: 'st', t: `  ${e.who} 기절` };
    case 'death': return { c: 'de', t: `  ${e.who} 쓰러짐` };
    case 'special': return { c: 'sp', t: `  ✦ ${e.who}: ${e.text}` };
    case 'round': return { c: 'w', t: `── ${e.n}라운드 ──` };
    case 'result': return { c: 'res', t: e.win ? `승리! (${e.rounds}라운드)` : '패배…' };
    case 'raid': return { c: e.kind === 'break' ? 'hl' : e.kind === 'wipe' || e.kind === 'cast' || e.kind === 'markHit' ? 'de' : 'sp', t: `  ${e.kind === 'cast' || e.kind === 'wipe' ? '☠' : e.kind === 'break' ? '💫' : '✦'} ${e.text}` };
    default: return null;
  }
};
/** 받은 기록 연출 → 끝나면 상태·선택 창 반영 */
async function r4Apply(events: BattleEvent[], st: R4State, choice: R4Room['choice']) {
  const room = r4;
  if (!room) return;
  if (!room.host && room.dodge && !st.dodge) room.dodge = undefined;
  for (const e of events) { const l = r4Line(e); if (l) room.log.push(l); }
  if (room.log.length > 200) room.log = room.log.slice(-200);
  r4LogRender();
  if (screen === 'raid4' && room.phase === 'battle' && stageMounted()) {
    room.choice = null; r4UpdateUI();
    await playEvents(events);
    if (r4 !== room) return;
    room.st = st; room.choice = choice;
    updateStage(st); r4UpdateUI();
  } else {
    room.st = st; room.choice = choice;
    if (screen === 'raid4') render();
  }
}
function r4LogRender() {
  const lg = document.getElementById('r4log');
  if (!lg || !r4) return;
  lg.innerHTML = r4.log.slice(-60).map((l) => `<div class="${l.c}">${esc(l.t)}</div>`).join('');
  lg.scrollTop = lg.scrollHeight;
}
/** 무대 위 배너(나의 턴)와 스킬 창 */
function r4UpdateUI() {
  const room = r4;
  if (!room?.st || !stageMounted()) return;
  const st = room.st;
  const turnU = st.units.find((u) => u.id === st.turn);
  const c = room.choice;
  const mine = !!c && c.owner === myId() && c.deadline > 0;
  const left = c ? Math.max(0, Math.ceil((c.deadline - Date.now()) / 1000)) : 0;
  setBanner(mine ? `나의 턴 <b id="r4cd">${left}</b>` : turnU ? (turnU.boss ? `${esc(R4_BOSSES[st.boss?.id ?? 'abaddon'].short)}의 턴` : c ? `${esc(turnU.ownerName ?? '')}의 턴 <b id="r4cd">${left}</b>` : `${esc(turnU.name)}`) : '', mine);
  setPanel(mine ? `<div class="r4ph"><b>${esc(turnU?.name ?? '')}</b><span class="small mute">MP ${turnU?.mp ?? 0}/${turnU?.maxMp ?? 0}</span></div>
    ${st.boss?.cast ? `<div class="r4cuthint">☠ 시전 중! <b>끊기</b> 스킬로 무력화 게이지(${st.boss.cast.gauge})를 깎으세요</div>` : ''}
    <div class="r4skills">${[...c!.skills].sort((a, b) => (st.boss?.cast ? (b.interrupt ?? 0) - (a.interrupt ?? 0) : 0)).map((k) => `<button class="r4skb ${k.interrupt ? 'cutsk' : ''} ${k.interrupt && st.boss?.cast && k.ok ? 'cut' : ''}" data-a="r4Skill" data-v="${esc(k.skillId)}" ${k.ok ? '' : 'disabled'} title="${esc(k.why ?? (SKILLS[k.skillId] ? describeSkill(SKILLS[k.skillId]) : ''))}"><b>${esc(k.name)}</b><span>MP ${k.mp}${k.interrupt ? ` · 끊기 ${k.interrupt}` : ''}${k.ok ? '' : ` · ${esc(k.why ?? '')}`}</span></button>`).join('')}
      <button class="r4skb atk" data-a="r4Skill" data-v="attack"><b>일반 공격</b><span>MP 0</span></button><button class="r4skb auto" data-a="r4Skill" data-v=""><b>자동</b><span>알아서</span></button></div>` : '');
}
/** 4인 레이드 빠른 채팅 */
const R4_QC_ALL = ['힘내요!', '나이스!', '조금만 더!', '고마워요 🙏', '죄송해요 😅', '한 판 더?'];
const R4_QC_BOSS: Record<R4BossId, string[]> = { abaddon: [], frost: [], blood: [] };
const R4_QC = [...new Set([...Object.values(R4_QC_BOSS).flat(), ...R4_QC_ALL])];
const r4QcList = (b: R4BossId) => [...new Set([...R4_QC_BOSS[b], ...R4_QC_ALL])];
let r4QcAt = 0;
function r4Qc(i: number) {
  const text = R4_QC[i];
  if (!r4 || !text || Date.now() - r4QcAt < 1200) return;
  r4QcAt = Date.now();
  const p = { from: myId(), name: Cloud.username ?? '나', text };
  r4.ch.send('qc', p);
  r4ShowQc(p);
}
function r4ShowQc(p: { from: string; name: string; text: string }) {
  if (!r4) return;
  r4.log.push({ c: 'qc', t: `💬 ${p.name}: ${p.text}` });
  r4LogRender();
  if (stageMounted()) speech(p.from, p.text);
}
function r4Msg(ev: string, p: any) {
  if (!r4) return;
  if (ev === 'qc') { if (typeof p?.text === 'string' && R4_QC.includes(p.text)) r4ShowQc({ from: String(p.from ?? ''), name: String(p.name ?? '').slice(0, 20), text: p.text }); return; }
  if (ev === 'char' && r4.host) { r4.chars[p.owner] = p as R4Member; if (screen === 'raid4') render(); }
  else if (ev === 'diff' && !r4.host && R4[p.diff]) { r4.diff = p.diff; if (screen === 'raid4') render(); }
  else if (ev === 'begin') { r4.phase = 'battle'; r4.log = []; r4.result = undefined; r4.inBattle = p.members; r4.diff = p.diff; if (R4_BOSSES[p.boss as R4BossId]) r4.boss = p.boss; r4.floor = Number.isFinite(p.floor) ? Math.max(1, Math.min(LADDER_TOP, Math.round(p.floor))) : undefined; screen = 'raid4'; render(); }
  else if (ev === 'dodge') r4RunDodge(p);
  else if (ev === 'dpos') r4.dodge?.run?.ghost(String(p.from), p);
  else if (ev === 'dres' && r4.host) r4DodgeResult(String(p.from), Number(p.hits));
  else if (ev === 'tick') r4Apply(p.events, p.st, p.choice);
  else if (ev === 'choose' && r4.host) r4Take(p.turn, p.skill, p.from);
  else if (ev === 'end') { r4Apply(p.events, p.st, null); r4Finish(p.win, p.frac, p.contributions); }
  else if (ev === 'abort') { toast(p.reason ?? '레이드가 중단됐어요', true); r4.phase = 'lobby'; r4.ready = false; r4Track(); if (screen === 'raid4') render(); }
}
/** 방장: 전투 시작 */
function r4Start() {
  if (!r4?.host) return;
  const ids = r4.members.map((m) => m.id);
  if (!r4.pick) { toast('캐릭터를 불러오지 못했어요', true); return; }
  const notReady = r4.members.filter((m) => !m.host && !m.ready);
  if (notReady.length) { toast(`${notReady.map((m) => m.name).join(', ')} 준비 안 됨`, true); return; }
  if (!r4.ready) { r4.ready = true; r4Track(); }
  r4SendChar();
  const missing = ids.filter((id) => !r4!.chars[id]);
  if (missing.length) { toast('파티원 정보를 받는 중이에요. 잠시 후 다시 눌러주세요', true); return; }
  // 빈자리는 AI 동료로 (보스가 4명 기준이라 혼자·둘이서도 4명으로 싸움)
  if (ids.length + (r4.ai?.length ?? 0) < 4) r4FillAi();
  const humans = ids.map((id) => r4!.chars[id]);
  const mems = [...humans, ...(r4.ai ?? []).slice(0, Math.max(0, 4 - ids.length))];
  r4.quick = undefined; lobby?.track(null);
  r4.boss = r4BossOfWeek();
  // 레이드 층 = 사람 파티원 도전 층 중 최고 − 난이도 보정 (AI 동료는 방장과 같음). 몬스터 배율도 가장 센 파티원 기준
  r4.floor = r4RoomFloor({ ...r4, phase: 'lobby' });
  const infF = Math.max(1, Math.max(1, ...humans.map((m) => m.char.inf ?? 1)) - (R4_S2_OFFSET[r4.diff] ?? 0));
  r4.battle = new Raid4Battle(mems, r4.diff, (Date.now() % 1e9) | 0, undefined, r4.boss, r4.floor, infF);
  r4.phase = 'battle'; r4.log = []; r4.result = undefined; r4.inBattle = ids;
  r4.ch.send('begin', { diff: r4.diff, members: ids, boss: r4.boss, floor: r4.floor });
  Cloud.logEvent('raid4', `${R4[r4.diff].name} 시작 · ${r4.members.map((m) => m.name).join(', ')}`);
  r4Pump();
}
function r4Pump() {
  const room = r4;
  if (!room?.host || !room.battle) return;
  const b = room.battle;
  clearTimeout(room.timer);
  if (b.over) {
    const st = b.state(), frac = st.dealt / st.maxHp;
    const events = b.drain();
    const contributions = b.contributions();
    room.ch.send('end', { events, st, win: b.win, frac, contributions });
    r4Apply(events, st, null);
    r4Finish(b.win, frac, contributions);
    return;
  }
  const cur = b.current!;
  if (b.needsChoice) {
    const owner = b.ownerOf(cur)!;
    const here = owner === myId() || room.members.some((m) => m.id === owner);
    if (owner.startsWith('ai:')) { const events = b.drain(), st = b.state(); room.ch.send('tick', { events, st, choice: null }); r4Apply(events, st, null).then(() => { if (r4 === room) room.timer = window.setTimeout(() => r4Take(cur.id, undefined, owner), 400); }); return; }
    const choice = { turn: cur.id, owner, skills: b.skillsOf(cur), deadline: Date.now() + (here ? R4_TURN_SEC : 1.5) * 1000 };
    const events = b.drain(), st = b.state();
    room.ch.send('tick', { events, st, choice });
    // 연출이 끝난 뒤부터 제한 시간이 흐르도록 여유를 줌
    r4Apply(events, st, choice).then(() => { if (r4 !== room || room.choice?.turn !== cur.id) return; room.choice = { ...room.choice, deadline: Date.now() + (here ? R4_TURN_SEC : 1.5) * 1000 }; room.ch.send('tick', { events: [], st, choice: room.choice }); r4UpdateUI(); clearTimeout(room.timer); room.timer = window.setTimeout(() => r4Take(cur.id, undefined, owner), (here ? R4_TURN_SEC : 1.5) * 1000); });
    room.timer = window.setTimeout(() => r4Take(cur.id, undefined, owner), (here ? R4_TURN_SEC + 8 : 9) * 1000);
  } else {
    const events = b.drain(), st = b.state();
    room.ch.send('tick', { events, st, choice: null });
    r4Apply(events, st, null).then(() => { if (r4 !== room) return; if (b.dodge) { r4HostDodge(); return; } room.timer = window.setTimeout(() => { if (r4 === room && !b.over) { b.step(); r4Pump(); } }, 350); });
  }
}
// ── 회피 타임 (절대영도) ──
/** 방장: 회피 타임 시작 → 모두에게 시드 방송, 결과를 모아 판정 */
function r4HostDodge() {
  const room = r4, b = room?.battle;
  if (!room?.host || !b?.dodge || room.dodge) return;
  const d = b.dodge;
  // 나간 사람은 바로 자리 비움 처리
  const here = d.owners.filter((o) => o === myId() || room.members.some((m) => m.id === o));
  room.dodge = { res: {}, owners: here };
  const p = { seed: d.seed, level: d.level, owners: d.owners };
  room.ch.send('dodge', p);
  r4RunDodge(p);
  room.dodge.timer = window.setTimeout(r4FinishDodge, (3 + DODGE_SEC + 5) * 1000);
}
/** 각자: 미니게임 실행 */
function r4RunDodge(p: { seed: number; level: number; owners: string[] }) {
  const room = r4;
  const box = document.getElementById('r4box');
  if (!room || !box || !room.st) return;
  room.dodge ??= { res: {}, owners: p.owners };
  room.dodge.run?.stop();
  const players = room.st.units.filter((u) => u.owner && u.alive && p.owners.includes(u.owner)).map((u) => ({ owner: u.owner!, name: u.ownerName ?? u.name, icon: unitIcon(u, 64) }));
  room.dodge.run = startDodge({
    host: box, seed: p.seed, level: p.level, me: myId(), players,
    onPos: (q) => room.ch.send('dpos', { from: myId(), ...q }),
    onEnd: (hits) => { if (room.host) r4DodgeResult(myId(), hits); else room.ch.send('dres', { from: myId(), hits }); },
  });
}
function r4DodgeResult(from: string, hits: number) {
  const room = r4;
  if (!room?.host || !room.dodge || !Number.isFinite(hits)) return;
  room.dodge.res[from] = Math.max(0, Math.min(10, Math.round(hits)));
  if (room.dodge.owners.every((o) => room.dodge!.res[o] !== undefined)) setTimeout(r4FinishDodge, 1500);
}
function r4FinishDodge() {
  const room = r4, b = room?.battle;
  if (!room?.host || !b?.dodge || !room.dodge) return;
  clearTimeout(room.dodge.timer);
  const res = room.dodge.res;
  room.dodge = undefined;
  b.resolveDodge(res);
  r4Pump();
}
/** 방장: 차례 적용 (from = 고른 사람) */
function r4Take(turn: string, skill: string | undefined, from: string) {
  const room = r4;
  if (!room?.host || !room.battle || !room.choice || room.choice.turn !== turn || room.choice.owner !== from) return;
  clearTimeout(room.timer);
  room.choice = null;
  room.battle.step(skill);
  r4Pump();
}
function r4Choose(skill: string) {
  if (!r4?.choice || r4.choice.owner !== myId()) return;
  const turn = r4.choice.turn;
  if (r4.host) r4Take(turn, skill, myId());
  else { r4.ch.send('choose', { turn, skill, from: myId() }); r4.choice = { ...r4.choice, deadline: 0 }; render(); }
}
function r4Finish(win: boolean, frac: number, contributions?: R4Contribution[]) {
  if (!r4) return;
  r4.phase = 'done'; r4.ready = false;
  const mine = r4.inBattle.includes(myId());
  // 실패했고 오늘 보상이 남아 있으면 받을지 물어봄 (안 받으면 기회 유지)
  const ask = mine && !win && !G.r4Claimed(S!, r4.diff);
  r4.result = { win, frac, contributions, pending: ask, lines: !mine ? ['이번 전투에 참가하지 않았어요'] : ask ? [] : G.claimR4(S!, r4.diff, frac, win, r4.boss) };
  if (mine) Cloud.logEvent('raid4', `${R4[r4.diff].name} ${win ? '처치' : `실패 (${Math.round(frac * 100)}%)`}`);
  r4Track();
  commit();
}
function r4ContributionTable(rows?: R4Contribution[]) {
  if (!Array.isArray(rows) || !rows.length) return '';
  const values = (n: number) => Number.isFinite(n) && n >= 0 ? fmt(n) : '0';
  return `<section class="r4-contributions"><h3>전투 기여도</h3>
    <table aria-label="참가자별 피해량·보호막·회복량">
      <thead><tr><th scope="col">참가자</th><th scope="col">피해량</th><th scope="col">보호막</th><th scope="col">회복량</th></tr></thead>
      <tbody>${rows.slice(0, 4).map((row) => `<tr class="${row.owner === myId() ? 'me' : ''}"><th scope="row">${esc(String(row.name))}${row.owner === myId() ? ' <small>나</small>' : ''}</th>
        <td>${values(row.damage)}</td><td>${values(row.absorbed)}</td><td>${values(row.healed)}</td></tr>`).join('')}</tbody>
    </table><p class="small mute">보호막은 실제로 막은 피해, 회복량은 실제로 채운 HP예요.</p>
  </section>`;
}
/** 4인 레이드 무대 아이콘: 그림이 있으면 그림(파티는 오른쪽을 보게 뒤집음), 없으면 도트. size = 예전 도트 크기 */
const unitIcon = (u: { jobId?: string; name: string; boss?: boolean; mid?: string; owner?: string; cos?: Character['cos']; look?: Character['look'] }, size: number) => {
  if (u.look) return pxCanvas(u.look, Math.round(size * 2.1));
  // 순서 막대 같은 작은 아이콘(36px 이하)은 기존 도트가 더 잘 보임
  const face = (img: string | null, flip: boolean) => (img && size > 36 ? `<span class="r4face ${flip ? 'flip' : ''}">${img}</span>` : null);
  if (u.boss) return face(spriteImg(`mon/${u.mid ?? 'abyssKing'}`, Math.round(size * 1.45)), false) ?? monsterSprite(u.mid ?? 'abyssKing', { size, boss: true, tags: ['demon'] });
  if (u.jobId) {
    const j = u.jobId as JobId, h = Math.round(size * 1.7);
    return face(spriteImg(`job/${j}`, h) ?? spriteImg(`job/${JOBS[j].base}`, h), true) ?? charSprite(JOBS[j].base, u.name.replace(/\(.+\)$/, ''), JOBS[j].tier, { size, cape: u.cos?.cape ? COS_BY_ID[u.cos.cape]?.value : undefined });
  }
  return face(spriteImg(`mon/${u.mid ?? 'voidWraith'}`, Math.round(size * 1.8)), false) ?? monsterSprite(u.mid ?? 'voidWraith', { size, tags: ['demon'] });
};
/** 난이도 세기: 레이드 층 표준 캐릭터 대비 */
const r4NeedText = (d: R4Diff) => `${(R4_S2_OFFSET[d] ?? 0) ? `최고 도전 층보다 <b>${R4_S2_OFFSET[d]}층 낮게</b>` : '<b>최고 도전 층 그대로</b>'} · ${(R4_S2_NEED[d] ?? 1) === 1 ? '그 층 표준 캐릭터 4명이면 잡는 세기' : `그 층 표준 캐릭터보다 <b>${R4_S2_NEED[d]}배</b> 센 4명이 필요한 세기`}`;
function viewRaid4() {
  const s = S!;
  if (!CLOUD || !Cloud.session) return `<div class="wrap">${backBtn()}<h2>4인 레이드</h2><p class="mute">로그인해야 할 수 있어요.</p></div>`;
  if (!r4) {
    const boss = R4_BOSSES[r4BossOfWeek()];
    if (r4Locked()) return `<div class="wrap">${backBtn()}<h2>4인 레이드 · ${esc(boss.name)}</h2><div class="panel"><p>🔒 <b>${R4_S2_UNLOCK}층</b>을 깨면 열려요. 지금 최고 ${s.maxFloor}층이에요.</p><p class="small mute">최대 4명이 함께 싸우는 보스예요. 빈자리는 AI 동료가 채워서 혼자서도 할 수 있어요.</p></div></div>`;
    const myFloor = G.ladderNow(s);
    return `<div class="wrap">${backBtn()}
      <h2>4인 레이드 · ${esc(boss.name)}</h2>
      <p class="small mute">이번 주 보스예요 (매주 월요일 오전 4시 교체 · 다음 주: <b>${esc(R4_BOSSES[r4NextBoss()].name)}</b>). 최대 4명이 함께 싸우고, 빈자리는 AI 동료가 채워서 <b>혼자서도</b> 할 수 있어요. 전투는 <b>전원 자동</b>이에요 (각자 쿨타임마다 스킬). ${R4_ROUNDS}라운드 안에 쓰러뜨려야 해요. 방장 화면이 전투를 진행하니 방장은 끝까지 창을 켜 두세요.</p>
      <div class="panel small">보스 세기는 <b>레이드 층</b>을 따라가요. 레이드 층 = 파티원 도전 층(최고 층+1) 중 <b>가장 높은 층</b>에서 난이도만큼 내려가요 · 내 도전 층 <b>${esc(r4FloorName(myFloor))}</b></div>
      <div class="r4diffs">${R4_DIFFS.map((d) => `<div class="panel r4d ${d}"><h3 style="margin:0">${R4[d].name}</h3><div class="small">${r4NeedText(d)}</div>
        <div class="small mute">처치: ${esc(r4MyReward(d))}</div>
        <div class="small ${G.r4Claimed(s, d) ? 'mute' : ''}">${G.r4Claimed(s, d) ? '오늘 보상 받음' : '오늘 보상 가능'}</div>
        <button class="btn sm" data-a="r4Quick" data-v="${d}">⚡ 빠른 매칭</button><button class="btn ghost sm" data-a="r4Create" data-v="${d}">${R4[d].name} 방 만들기</button></div>`).join('')}</div>
      <p class="small mute">보상은 난이도마다 하루 1번 (오전 4시 초기화). 보상은 모두 같은 고정값이에요. 실패해도 준 피해만큼 일부(최대 40%)를 받을 수 있어요.</p>
      <form class="panel row" data-form="r4join" style="gap:8px;flex-wrap:wrap"><b>코드로 참가</b><input id="r4code" maxlength="6" placeholder="방 코드 6자리" value="${esc(r4CodeDraft)}" autocomplete="off" style="width:140px;text-transform:uppercase"><button class="btn sm" type="submit">참가</button></form>
    </div>`;
  }
  const room = r4;
  if (room.phase !== 'battle' || !room.st) {
    const slots = Array.from({ length: R4_MAX }, (_, i) => room.members[i]).map((m) => m ? `<div class="r4slot ${m.ready ? 'ready' : ''}">${m.pick ? `<span class="ico">${charSprite(JOBS[m.pick.jobId as JobId].base, m.pick.name, JOBS[m.pick.jobId as JobId].tier, { size: 44 })}</span>` : '<span class="ico mute">?</span>'}
      <div><b>${esc(m.name)}</b>${m.host ? ' <span class="tag">방장</span>' : ''}<div class="small mute">${m.pick ? `${esc(m.pick.name)} · ${esc(JOBS[m.pick.jobId as JobId].name)} · <span class="cp">${fmt(m.pick.power)}</span>` : '캐릭터 불러오는 중'}</div></div>
      <span class="small ${m.ready ? 'okt' : 'mute'}">${m.ready ? '준비 완료' : '대기'}${room.host && m.ready && !room.chars[m.id] && m.id !== myId() ? ' · 정보 받는 중' : ''}</span></div>` : '<div class="r4slot empty2"><span class="small mute">빈 자리</span></div>').join('');
    const picks = sortRoster(s.roster).map((c) => `<button class="dpick ${room.pick === c.uid ? 'on' : ''}" data-a="r4Pick" data-uid="${esc(c.uid)}" ${room.ready ? 'disabled' : ''}><span class="ico">${avatar(c, 30)}</span><span><b class="small">${esc(c.name)}</b><span class="small mute"> ${esc(JOBS[c.jobId].name)} · <span class="cp">${fmt(charPower(c, G.petPartyMods(s)))}</span></span></span></button>`).join('');
    const fr = friends.filter((f) => f.status === 'accepted' && Cloud.online[f.other] && !room.members.some((m) => m.id === f.other));
    const allReady = !!room.pick && room.members.every((m) => m.host || m.ready);
    return `<div class="wrap">${backBtn()}
      <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0">4인 레이드 · ${esc(R4_BOSSES[room.boss].short)} · ${R4[room.diff].name}</h2><span class="row" style="gap:8px"><span>방 코드 <b class="r4code">${esc(room.code)}</b></span><button class="btn ghost sm" data-a="r4Leave">나가기</button></span></div>
      ${room.result ? `<div class="panel dres ${room.result.win ? 'w' : 'l'}"><b>${room.result.win ? `🏆 ${esc(R4_BOSSES[room.boss].short)} 처치!` : `💀 실패 · ${Math.round(room.result.frac * 100)}% 피해`}</b>${room.result.lines.map((l) => `<div class="small">${esc(l)}</div>`).join('')}${r4ContributionTable(room.result.contributions)}${room.result.pending ? (() => { return `<div class="r4ask" role="alertdialog" aria-label="보상 받기 확인"><div class="small">이번 결과로 받을 수 있는 보상: <b>${esc(r4MyReward(room.diff, room.result!.frac, false))}</b> <span class="mute">(실패라 처치 보상의 ${Math.round(Math.min(1, room.result!.frac) * 40)}%)</span></div>
        <div class="small mute">받으면 오늘 ${esc(R4[room.diff].name)} 기회를 써요. 안 받으면 기회가 남아서 다시 도전할 수 있어요.</div>
        <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><button class="btn sm" data-a="r4ClaimNow">보상 받기 (오늘 기회 사용)</button><button class="btn ghost sm" data-a="r4ClaimSkip">안 받고 다시 도전</button></div></div>`; })() : ''}</div>` : ''}
      ${room.host ? `<div class="tabs" role="group" aria-label="난이도" style="margin:10px 0">${R4_DIFFS.map((d) => `<button class="${room.diff === d ? 'on' : ''}" data-a="r4Diff" data-v="${d}">${R4[d].name}${(R4_S2_NEED[d] ?? 1) > 1 ? ` · 표준 ×${R4_S2_NEED[d]}` : ''}</button>`).join('')}</div>` : `<p class="small mute">난이도는 방장이 정해요</p>`}
      <p class="small">레이드 층 <b>${esc(r4FloorName(r4RoomFloor(room)))}</b> · ${r4NeedText(room.diff)} <span class="mute">(가장 높은 파티원 도전 층 기준 · 처치하면 ${esc(r4MyReward(room.diff))})</span></p>
      <div class="r4slots">${slots}</div>
      ${room.ai?.length ? `<div class="r4ai small">🤖 AI 동료: ${room.ai.map((a) => esc(a.char.name)).join(', ')}</div>` : ''}
      ${room.host && room.phase === 'lobby' ? `<div class="row small" style="gap:8px;margin-top:6px;align-items:center;flex-wrap:wrap"><button class="btn ghost sm" data-a="r4Ai" ${room.members.length >= 4 ? 'disabled' : ''}>🤖 빈자리 AI로 채우기</button>${room.quick ? `<span class="mute">빠른 매칭 중 · ${Math.max(0, Math.ceil((room.quick - Date.now()) / 1000))}초 뒤 안 차면 AI로 채워 출발</span>` : ''}</div>` : ''}
        <div class="row" style="gap:8px;margin-top:10px"><button class="btn ${room.ready ? 'ghost' : ''}" data-a="r4Ready" ${room.pick ? '' : 'disabled'}>${room.ready ? '준비 취소' : '준비'}</button>${room.host ? `<button class="btn" data-a="r4Start" ${allReady ? '' : 'disabled'}>${room.members.length < 2 ? '혼자 시작' : `전투 시작 (${room.members.length}명)`}</button>` : ''}</div></div>
      <div class="panel"><h3 style="margin-top:0">친구 초대 <span class="small mute">접속 중인 친구</span></h3>${fr.map((f) => `<div class="item"><div><b>${esc(f.username)}</b> <span class="small mute">전투력 ${fmt(f.power)}</span></div><button class="btn sm" data-a="r4Invite" data-v="${esc(f.other)}">초대</button></div>`).join('') || '<p class="small mute">접속 중인 친구가 없어요. 방 코드를 알려줘도 돼요.</p>'}</div>
    </div>`;
  }
  // ── 전투 화면 (무대는 그린 뒤 mountStage로 채움) ──
  return `<div class="wrap r4wrap">
    <div class="row" style="justify-content:space-between;margin-bottom:6px"><b>4인 레이드 · ${esc(R4_BOSSES[room.boss].name)} · ${R4[room.diff].name}</b><span class="small mute">${R4_ROUNDS}라운드 안에 처치 · 방 ${esc(room.code)}</span></div>
    <div class="r4stage2" id="r4box"></div>
    ${room.inBattle.includes(myId()) || room.members.some((m) => m.id === myId()) ? `<div class="r4qc" role="group" aria-label="빠른 채팅">${r4QcList(room.boss).map((q) => `<button class="btn ghost sm" data-a="r4qc" data-v="${R4_QC.indexOf(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
    <div class="log r4log" id="r4log"></div>
  </div>`;
}
function r4Mount() {
  const box = document.getElementById('r4box');
  if (!box || !r4?.st) return;
  mountStage(box, r4.st, { icon: (u, size) => unitIcon(u, size), esc, fmt, me: myId() });
  r4LogRender(); r4UpdateUI();
}
setInterval(() => { if (screen !== 'raid4' || !r4?.choice) return; const el = document.getElementById('r4cd'); if (el) el.textContent = String(Math.max(0, Math.ceil((r4.choice.deadline - Date.now()) / 1000))); }, 500);

// ───────── 친구 결투 ─────────
let duelSize = 1; // 시즌 2: 1:1
let duelPick: string[] = [];
let duelLog: Cloud.DuelRow[] = [];
let duelBusy = false;
let duelLast: { win: boolean; foe: string; size: number; hp: [number, number] } | null = null;
let duelFoe: { id: string; name: string } | null = null;
const topBy = (cs: Character[]) => [...cs].sort((a, b) => charPower(b) - charPower(a));
function duelDefault() {
  const s = S!;
  const party = topBy(G.partyChars(s));
  const rest = topBy(s.roster.filter((c) => !s.party.includes(c.uid)));
  duelPick = [...party, ...rest].slice(0, duelSize).map((c) => c.uid);
}
async function loadDuelLog() { duelLog = await Cloud.loadDuels(); if (screen === 'duel') render(); }
function viewDuel() {
  const s = S!;
  if (!duelPick.length || duelPick.some((u) => !s.roster.some((c) => c.uid === u))) duelDefault();
  const me = Cloud.session?.user.id;
  const fr = friends.filter((f) => f.status === 'accepted');
  const list = sortRoster(s.roster);
  const pick = list.map((c) => { const on = duelPick.includes(c.uid); return `<button class="dpick ${on ? 'on' : ''}" data-a="duelPick" data-uid="${esc(c.uid)}" aria-pressed="${on}"><span class="ico">${avatar(c, 30)}</span><span><b class="small">${esc(c.name)}</b><span class="small mute"> ${esc(JOBS[c.jobId].name)} · ${fmt(charPower(c))}</span></span></button>`; }).join('');
  const rec = duelLog.map((d) => { const atk = d.attacker === me; const won = atk ? d.win : !d.win; return `<div class="drec ${won ? 'w' : 'l'}"><b>${won ? '승' : '패'}</b> <span>${atk ? `→ ${esc(d.defender_name)}에게 도전` : `← ${esc(d.attacker_name)}의 도전`}</span> <span class="small mute">${d.size}:${d.size} · ${hhmm(d.created_at)}</span></div>`; }).join('');
  const wins = duelLog.filter((d) => (d.attacker === me ? d.win : !d.win)).length;
  return `<div class="wrap">${backBtn()}
    <h2>친구 결투 ⚔️</h2>
    <p class="small mute">내 캐릭터와 친구 캐릭터가 1:1로 맞붙어요. 펫·카드 효과 포함, 친구가 접속해 있지 않아도 돼요. 결투에선 피해 60% · 회복 50%, 60라운드가 지나면 남은 HP가 많은 쪽이 이겨요. 보상 없이 전적만 남아요.</p>
    ${duelLast ? `<div class="panel dres ${duelLast.win ? 'w' : 'l'}"><b>${duelLast.win ? '🏆 승리!' : '💀 패배…'}</b> vs ${esc(duelLast.foe)} · ${duelLast.size}:${duelLast.size} · 남은 HP ${duelLast.hp[0]}% 대 ${duelLast.hp[1]}%</div>` : ''}
    
    <div class="panel"><h3 style="margin-top:0">도전할 친구</h3>
      ${fr.length ? fr.map((f) => `<div class="item"><div><b>${esc(f.username)}</b> <span class="small mute">${Cloud.online[f.other] ? '● 접속 중 · ' : ''}전투력 ${fmt(f.power)}</span></div><span class="row" style="gap:6px"><button class="btn ghost sm" data-a="profile" data-v="${esc(f.other)}">프로필</button><button class="btn sm" data-a="duelGo" data-v="${esc(f.other)}" data-n="${esc(f.username)}" ${duelBusy || duelPick.length !== duelSize ? 'disabled' : ''}>${duelSize}:${duelSize} 결투</button></span></div>`).join('') : '<p class="small mute">아직 친구가 없어요. 오른쪽 아래 채팅 → 친구 탭에서 추가해 보세요.</p>'}</div>
    <div class="panel"><h3 style="margin-top:0">전적 <span class="small mute">최근 ${duelLog.length}판 · ${wins}승 ${duelLog.length - wins}패</span></h3><div class="drecs">${rec || '<p class="small mute">아직 결투 기록이 없어요.</p>'}</div></div>
  </div>`;
}
async function startDuel(id: string, name: string) {
  const s = S!;
  if (duelPick.length !== duelSize) { toast('캐릭터를 불러오지 못했어요', true); return; }
  duelBusy = true; render();
  const t = await Cloud.duelTarget(id);
  duelBusy = false;
  if (typeof t === 'string') { toast(t, true); render(); return; }
  const roster = (t.roster ?? []) as Character[];
  for (const c of roster) syncSkillSlots(c);
  const party = topBy(roster.filter((c) => (t.party ?? []).includes(c.uid)));
  const rest = topBy(roster.filter((c) => !(t.party ?? []).includes(c.uid)));
  const foeHero = roster.find((c) => c.isHero);
  const foes = (foeHero ? [foeHero] : [...party, ...rest]).slice(0, duelSize).map((c) => structuredClone(c));
  if (!foes.length) { toast('친구 캐릭터를 불러오지 못했어요', true); render(); return; }
  const foeState = { pets: t.pets ?? [], activePet: t.activePet ?? null, cards: t.cards ?? {}, deck: t.deck ?? [], title: t.title ?? undefined } as unknown as G.GameState;
  const mine = duelPick.map((u) => s.roster.find((c) => c.uid === u)!).filter(Boolean);
  duelFoe = { id, name: t.username || name };
  setEX(new Expedition(mine, { ...DEFAULT_SETTINGS, insured: true, auto: true, potions: [], petMods: G.petPartyMods(s), duel: { foes, foeMods: G.petPartyMods(foeState), foeName: duelFoe.name } }, new Rng(Date.now() % 1e9)));
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  logLine('sp', `결투 시작! ${mine.map((c) => c.name).join(', ')} vs ${foes.map((c) => c.name).join(', ')}`);
  playFloor();
}
function finishDuel() {
  const ex = EX!;
  playToken++;
  const d = ex.settings.duel!;
  duelLast = { win: ex.duelWin, foe: d.foeName, size: ex.party.length, hp: ex.duelHp };
  if (duelFoe) Cloud.recordDuel(duelFoe.id, ex.party.length, ex.duelWin).then(loadDuelLog);
  G.bump(S!, 'duel'); if (ex.duelWin) G.bump(S!, 'duelWin'); commit();
  Cloud.logEvent('duel', `${d.foeName}와 ${ex.party.length}:${ex.party.length} 결투 ${ex.duelWin ? '승리' : '패배'}`);
  EX = null;
  screen = 'duel';
  render();
}

// ───────── 친구 프로필 ─────────
let prof: { id: string; t: Cloud.DuelTarget } | null = null;
let profBack: Screen = 'town';
let profOpen: string | null = null;
async function openProfile(id: string) {
  profBack = screen === 'profile' ? profBack : screen;
  const t = await Cloud.duelTarget(id);
  if (typeof t === 'string') { toast(t, true); return; }
  for (const c of (t.roster ?? []) as Character[]) syncSkillSlots(c);
  prof = { id, t }; profOpen = null;
  chatOpen = false; renderChat();
  screen = 'profile'; render(); window.scrollTo(0, 0);
}
function viewProfile() {
  if (!prof) return '<div class="wrap"><p class="mute">불러오는 중…</p></div>';
  const t = prof.t;
  const roster = (t.roster ?? []) as Character[];
  const partyIds = (t.party ?? []) as string[];
  const party = partyIds.map((u) => roster.find((c) => c.uid === u)).filter(Boolean) as Character[];
  const pstate = { pets: t.pets ?? [], activePet: t.activePet ?? null, cards: t.cards ?? {}, deck: t.deck ?? [], title: t.title ?? undefined } as unknown as G.GameState;
  const mods = G.petPartyMods(pstate);
  const power = partyPower(party, mods);
  const pet = G.activePet(pstate);
  const owned = (t.cards ?? {}) as Record<string, { count: number; awaken: number }>;
  const deck = ((t.deck ?? []) as string[]).filter((id) => CARD_BY_ID[id] && owned[id]);
  const setLines = cardMods(owned, deck).lines.filter((l) => l.on && l.kind === 'set');
  const rows = party.map((c) => {
    const on = profOpen === c.uid;
    const eq = SLOTS.map((sl) => { const e = c.equipment[sl]; return `<div class="eqcell ${e ? `rb${e.rarity}` : 'none'}"><div class="small mute">${SLOT_NAME[sl]}</div><div>${e ? equipLine(e) : '<span class="small mute">없음</span>'}</div></div>`; }).join('');
    return `<div class="pcard ${on ? 'inparty' : ''}" style="flex-wrap:wrap"><button class="profrow" data-a="profOpen" data-v="${esc(c.uid)}" aria-expanded="${on}"><span class="ico">${avatar(c)}</span>
      <span class="cinfo"><span class="cname">${esc(c.name)} ${stars(c.grade)}</span><span class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level} · ${rowOf(c) === 'front' ? '전열' : '후열'} · <span class="cp">전투력 ${fmt(charPower(c, mods))}</span></span></span><span class="chev">${on ? '▴' : '▾'}</span></button>
      ${on ? `<div class="profeq">${eq}<p class="small mute" style="margin:4px 0 0">특성: ${c.traitIds.map(esc).join(', ') || '없음'} · 스킬: ${activeSkillSlots(c).map((x) => esc(SKILLS[x.skillId]?.name ?? '')).filter(Boolean).join(', ')}</p></div>` : ''}</div>`;
  }).join('');
  return `<div class="wrap"><div class="back"><button class="btn ghost sm" data-a="go" data-to="${profBack}">← 돌아가기</button></div>
    ${t.avatar ? `<div class="profav">${avatarFigure(t.avatar, t.username, 96)}</div>` : ''}<h2>${titleTag(t.title)}${esc(t.username)}의 용병단</h2>
    <div class="sum" style="margin:10px 0">
      <div><span class="small mute">전투력</span><b class="cp">${fmt(power)}</b></div>
      <div><span class="small mute">최고 층</span><b class="sm">${t.maxFloor ? esc(floorName(t.maxFloor)) : '-'}</b></div>
      <div><span class="small mute">무한 탑</span><b>${t.tower?.best ?? 0}층</b></div>
      <div><span class="small mute">업적 점수</span><b>${achPoints({ ach: t.ach ?? {} } as never)}</b></div>
    </div>
    <div class="row" style="gap:6px;margin-bottom:10px">${CLOUD && prof.id !== Cloud.session?.user.id ? `<button class="btn sm" data-a="profDuel">⚔️ 결투 걸기</button>` : ''}</div>
    <h3>출전 파티 <span class="small mute">눌러서 장비 보기</span></h3>
    <div class="bench top">${rows || '<p class="mute">출전 파티가 비어 있어요.</p>'}</div>
    <div class="cols prof2" style="margin-top:12px">
      <section class="panel"><h3 style="margin-top:0">동행 펫</h3>${pet ? `<div class="row" style="gap:10px;align-items:center"><span>${petSprite(pet.kind, pet.grade, { size: 64 })}</span><div><b class="g${pet.grade}">${esc(PET_BY_ID[pet.kind].name)}</b> <span class="small mute">${PET_GRADE_NAME[pet.grade]} · ★${pet.stars}</span><div class="small">${esc(petEffectText(pet))}</div></div></div>` : '<p class="small mute">동행 중인 펫이 없어요.</p>'}</section>
      <section class="panel"><h3 style="margin-top:0">카드 덱 <span class="small mute">${deck.length}/${DECK_SIZE} · 보유 ${Object.keys(owned).length}종</span></h3>
        <div class="cdeck fit">${deck.map((id) => `<button class="cslot" data-a="profCard" data-v="${id}">${cardHtml(id, { awaken: owned[id].awaken, size: 104 })}</button>`).join('') || '<p class="small mute">장착한 카드가 없어요.</p>'}</div>
        ${setLines.length ? `<ul class="csets">${setLines.map((l) => `<li class="on"><span>✔</span>${esc(l.text)}</li>`).join('')}</ul>` : ''}</section>
    </div>
    ${cardZoom && owned[cardZoom] ? zoomHtml(owned) : ''}
  </div>`;
}

let weeklyBusy = false;
async function loadWeekly() {
  const s = S, owner = Cloud.session?.user.id;
  if (weeklyBusy || !s || !owner) return;
  weeklyBusy = true;
  try {
    // 기존 공동 보스에서 이미 획득한 보상만 받아온다.
    const result = await Cloud.weeklyBoss(false);
    if (!result.boss || S !== s || Cloud.session?.user.id !== owner) return;
    const added = G.receiveWeeklyCoffins(s, result.boss.earned);
    if (added) { saveGame(s); toast(`이전 주간 보스 보상 · 석관 ${added}개`); }
  } catch { /* 개인 도전은 기존 공동 보스 조회 결과에 의존하지 않는다. */ }
  finally { weeklyBusy = false; }
}

function startPersonalWeeklyRun() {
  if (!S) return;
  const ex = G.startPersonalWeekly(S);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  void playFloor();
}

function viewWeekly() {
  const st = G.personalWeeklyState(S!);
  const used = st.usedDay === kstDate();
  return `<div class="wrap"><div class="dungeon-hub-head"><button class="btn ghost sm" data-a="go" data-to="daily">← 던전 목록</button></div>
    <h2>일일 보스</h2><div class="panel raidboss">
      <div class="raidpic">${spriteImg('mon/skeletonKnight', 84) ?? monsterSprite('skeletonKnight', { size: 64 })}</div>
      <div class="weekly-info"><h3>납골당의 수호자</h3>
      <progress max="${st.maxHp}" value="${st.hp}" aria-label="내 일일 보스 남은 체력"></progress>
      <p class="small">${st.hp ? `남은 체력 ${fmt(st.hp)} / ${fmt(st.maxHp)}` : '이번 주 처치 완료'}</p>
      <button class="btn sm" data-a="weeklyStrike" ${!st.hp || used ? 'disabled' : ''}>${!st.hp ? '처치 완료' : used ? '오늘 도전 완료' : '도전 · 하루 1회'}</button></div>
    </div>
    ${st.last ? `<div class="panel raidres"><b>${st.last.killed ? '수호자 처치!' : '지난 도전'}</b><p class="small">피해 ${fmt(st.last.damage)} · 석관 +${st.last.coffins}개</p></div>` : ''}
    <p class="small mute">하루 한 번 자동 전투에 도전해요. 남은 보스 체력은 다음 도전으로 이어져요. 도전하면 석관 1개, 처치하면 3개를 더 받아요.</p>
    <p class="small mute">도전 횟수는 매일 오전 4시, 보스는 매주 월요일 오전 4시 초기화 (한국 시간)</p>
  </div>`;
}

function viewWorld() {
  const s = S!;
  if (!wb && !wbLoading) setTimeout(() => loadWB(true), 0);
  else if (Date.now() - wbAt > 15000) setTimeout(() => loadWB(), 0);
  const info = wbInfo(raidWeek());
  const b = wb?.boss ?? null;
  const left = Math.max(0, WB_LIMIT - (wb?.used ?? 0));
  const top = (wb?.top ?? []).map((r, i) => `<li class="${r.user_id === Cloud.session?.user.id ? 'me' : ''}"><span class="rk ${i < 3 ? `top${i + 1}` : ''}">${i + 1}</span><b>${esc(r.username)}</b><span class="small mute">${r.hits}회</span><span class="rv">${fmt(r.total)}</span></li>`).join('');
  const last = wbLast ? `<div class="panel raidres"><div><b>이번 도전 피해 ${fmt(wbLast.dealt)}</b>${wbLast.killedNow ? ' · ☠ 막타! 월드보스를 쓰러뜨렸다!' : ''}${wbLast.wiped ? ' · 파티 전멸' : ''}</div><div class="small mute">남은 도전 ${wbLast.attemptsLeft}회</div></div>${wbLast.report ? reportPanel({ report: wbLast.report, lost: false, diag: [] } as unknown as G.ExpeditionSummary) : ''}` : '';
  return `<div class="wrap">${backBtn()}
    <h2>월드보스</h2>
    <p class="mute">모든 모험가가 <b>피통 하나를 함께 깎는</b> 주간 보스예요. 하루 ${WB_LIMIT}번 도전할 수 있고, 피해는 <b>서버가 직접 계산</b>해요. 쓰러뜨리면 기여 순위에 따라 보상을 받아요. 매주 월요일에 새 형태로 돌아와요.</p>
    ${!G.towerOpen(s) ? '<p class="small" style="color:var(--gold)">마왕숲 50층 이전 파티는 거의 피해를 못 넣어요. 그래도 참여하면 참여 보상은 받을 수 있어요.</p>' : ''}
    ${(wb?.claimable ?? []).map((sn) => `<div class="quest ready"><div class="row" style="justify-content:space-between;gap:10px;align-items:center"><b>✔ ${sn === raidWeek() ? '이번 주' : '지난'} 월드보스 처치 보상</b><button class="btn sm" data-a="wbClaim" data-v="${sn}">보상 받기</button></div></div>`).join('')}
    <div class="panel raidboss"><div class="raidpic">${monsterSprite(info.monster, { size: 128, boss: true, tags: ['demon'] })}</div>
      <div style="flex:1;min-width:0"><h3 style="margin:0">${esc(info.name)}</h3><p class="small mute" style="margin:2px 0 8px">${esc(info.form)} · ${esc(info.tip)}</p>
      ${wbHpBar(b)}
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-a="wbAttack" ${left && !wbBusy && !b?.killed_at ? '' : 'disabled'}>${wbBusy ? '전투 중…' : `도전 (오늘 ${left}/${WB_LIMIT})`}</button><button class="btn ghost sm" data-a="wbRefresh">새로고침</button>${(wb?.used ?? 0) > 0 ? ticketBtn('wb', '+1') : ''}</div>
      <p class="small mute" style="margin:6px 0 0">지금 출전 파티·장비·펫으로 싸워요 (도전할 때 서버에 저장 후 계산).</p></div></div>
    ${last}
    <div class="panel"><h3 style="margin-top:0">기여 순위 <span class="small mute">내 기여 ${wb?.mine ? `${fmt(wb.mine.total)} · ${wb.myRank}위` : '없음'}</span></h3>
      <ol class="ranklist">${top || `<p class="mute">${wbLoading ? '불러오는 중…' : '아직 아무도 도전하지 않았어요.'}</p>`}</ol>
      <p class="small mute">보상: 1위 핵 900·정수 40·전설 알 / 상위 10% 핵 600·정수 30·영웅 알 / 30% 핵 420·정수 20 / 60% 핵 270·정수 15 / 참여 핵 150·정수 10 (+제련석·룬석·골드)</p></div>
  </div>`;
}
async function wbTicket() {
  if (!S || G.ticketCount(S, 'wb') <= 0) return;
  const e = await Cloud.wbUseTicket();
  if (e) { toast(e, true); return; }
  G.spendWbTicket(S);
  commit({ ok: true, msg: '🐉 월드보스 도전권 사용! 도전 +1' });
  loadWB(true);
}
// ───────── 시즌 2 협동 월드보스 ─────────
let coop: Cloud.CoopBoss | null = null, coopBusy = false, coopAt = 0, coopErr = '';
let coopLast: { dealt: number; killedNow: boolean } | null = null;
let coopGot: { week: string; label: string; text: string } | null = null;
interface CoopBattleScene {
  boss: Cloud.CoopBoss;
  hero: Character;
  hits: number[];
  moves: string[];
  step: number;
  total: number;
  phase: 'ready' | 'strike' | 'counter' | 'done';
}
let coopScene: CoopBattleScene | null = null;

function viewCoopBattle(scene: CoopBattleScene) {
  const { boss, hero, phase, step, total } = scene;
  const hp = boss.hp + boss.dealt - total;
  const done = phase === 'done';
  const move = phase === 'strike' ? scene.moves[step - 1] : '';
  return `<div class="modal coop-modal">
    <div class="mbox coop-fight" role="dialog" aria-modal="true" aria-labelledby="coop-fight-title">
      <div class="coop-fight-head"><h2 id="coop-fight-title">협동 월드보스</h2>
        <button class="btn ghost sm" data-a="${done ? 'coopBattleClose' : 'coopBattleSkip'}">${done ? '닫기' : '연출 건너뛰기'}</button></div>
      <div class="coop-arena" data-phase="${phase}">
        ${stageBg('raid')}
        <div class="coop-arena-hp"><strong>${COOP_NAME}</strong>
          <progress max="${boss.maxHp}" value="${hp}" aria-label="월드보스 남은 체력"></progress>
          <small>${fmt(hp)} / ${fmt(boss.maxHp)}</small>
        </div>
        <div class="coop-fighter coop-player">
          <div class="coop-fighter-art">${hero.look ? pxCanvas(hero.look, 128, { stage: true }) : avatar(hero, 84)}</div>
          <b>${esc(hero.name)}</b>
        </div>
        <div class="coop-fighter coop-enemy ${hp === 0 && done ? 'defeated' : ''}">
          <div class="coop-fighter-art">${spriteImg(`mon/${COOP_SPRITE}`, 144) ?? monsterSprite(COOP_SPRITE, { size: 112, boss: true, tags: ['demon'] })}</div>
          ${phase === 'strike' ? `<i class="coop-impact" aria-hidden="true"></i><span class="coop-hit-number">−${fmt(scene.hits[step - 1])}</span>` : ''}
        </div>
        <div class="coop-fight-caption" aria-live="off">${phase === 'ready' ? '심연의 왕이 모습을 드러냈어요' : phase === 'counter' ? '심연의 왕의 반격' : move ? esc(move) : ''}</div>
      </div>
      <div class="coop-fight-summary" role="status">${done
        ? `<strong>${boss.killedNow ? '막타! 월드보스 처치' : '도전 완료'}</strong><span>총 피해 <b>${fmt(boss.dealt)}</b> · 석관 +${COOP_HIT_COFFINS}개 · 남은 도전 ${Math.max(0, boss.limit - boss.used)}회</span>`
        : `<span>누적 피해 <b>${fmt(total)}</b></span>`}</div>
    </div>
  </div>`;
}

function finishCoopBattle(scene: CoopBattleScene) {
  if (coopScene !== scene || modal?.kind !== 'coopBattle') return;
  scene.phase = 'done';
  scene.total = scene.boss.dealt;
  renderModal();
}

async function playCoopBattle(hero: Character, boss: Cloud.CoopBoss) {
  const hits = coopBattleHits(boss.dealt);
  const skills = activeSkillSlots(hero).map(({ skillId }) => SKILLS[skillId])
    .filter((skill) => skill?.effects.some((effect) => effect.type === 'damage'));
  const moves = hits.map((_, i) => i && skills.length ? skills[(i - 1) % skills.length].name : '기본 공격');
  const scene: CoopBattleScene = { hero, boss, hits, moves, step: 0, total: 0, phase: 'ready' };
  coopScene = scene;
  modal = { kind: 'coopBattle' };
  render();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { finishCoopBattle(scene); return; }
  const playing = () => coopScene === scene && modal?.kind === 'coopBattle' && scene.phase !== 'done';
  await wait(520);
  for (const [index, hit] of hits.entries()) {
    if (!playing()) return;
    scene.step = index + 1;
    scene.total += hit;
    scene.phase = 'strike';
    renderModal();
    pxPlay(document.querySelector('.coop-player .coop-fighter-art'), 'atk');
    await wait(720);
    if (!playing()) return;
    if (index === 1 && index < hits.length - 1) {
      scene.phase = 'counter';
      renderModal();
      pxPlay(document.querySelector('.coop-player .coop-fighter-art'), 'hit');
      await wait(520);
    }
  }
  finishCoopBattle(scene);
}
async function loadCoop() {
  if (coopBusy) return;
  coopBusy = true;
  const r = await Cloud.coopBoss('status');
  coopBusy = false; coopAt = Date.now();
  coopErr = r.error ?? '';
  if (r.boss) coop = r.boss;
  if (screen === 'coop') render();
}
async function coopStrike() {
  const s = S;
  if (!s || coopBusy || modal?.kind === 'coopBattle') return;
  const hero = G.hero(s);
  if (!hero) return;
  coopBusy = true; render();
  // 서버가 저장된 전투력으로 피해를 계산하므로 먼저 저장
  if (!(await saveGameNow(s))) { coopBusy = false; toast('서버 저장에 실패했어요. 잠시 후 다시 시도하세요', true); render(); return; }
  const r = await Cloud.coopBoss('strike');
  coopBusy = false; coopAt = Date.now();
  if (r.error || !r.boss) { toast(r.error ?? '도전하지 못했어요', true); await loadCoop(); return; }
  coop = r.boss; coopLast = { dealt: r.boss.dealt, killedNow: r.boss.killedNow };
  s.lamp = (s.lamp ?? 0) + COOP_HIT_COFFINS;
  saveGame(s);
  Cloud.logEvent('coopBoss', `피해 ${r.boss.dealt}${r.boss.killedNow ? ' · 막타' : ''} · 남은 체력 ${r.boss.hp}`);
  if (S === s && screen === 'coop') void playCoopBattle(hero, r.boss);
  else render();
}
async function coopClaim(week: string) {
  const s = S;
  if (!s || coopBusy) return;
  coopBusy = true; render();
  const r = await Cloud.coopBoss('claim', week);
  coopBusy = false;
  if (r.error || !r.claim) { toast(r.error ?? '보상을 받지 못했어요', true); await loadCoop(); return; }
  const tier = coopTier(r.claim.rank, r.claim.myDamage, r.claim.total);
  G.receiveCoopReward(s, tier.reward);
  await saveGameNow(s);
  coopGot = { week, label: tier.label, text: supplyRewardText(tier.reward) };
  Cloud.logEvent('coopBoss', `보상 ${week} · ${tier.label}`);
  await loadCoop();
}
function viewCoop() {
  if (!coop && !coopBusy && !coopErr) setTimeout(() => loadCoop(), 0);
  else if (Date.now() - coopAt > 15000 && !coopBusy) setTimeout(() => loadCoop(), 0);
  const b = coop;
  const left = b ? Math.max(0, b.limit - b.used) : 0;
  const dead = !!b && b.hp <= 0;
  const share = b && b.total ? Math.round((b.myDamage / b.total) * 1000) / 10 : 0;
  const leaders = (b?.leaders ?? []).map((r, i) => `<li class="${r.is_me ? 'me' : ''}"><span class="rk ${i < 3 ? `top${i + 1}` : ''}">${i + 1}</span><b>${esc(r.name)}</b><span class="small mute">${r.hits}회</span><span class="rv">${fmt(r.damage)}</span></li>`).join('');
  const claims = (b?.claimable ?? []).map((w) => `<div class="quest ready"><div class="row" style="justify-content:space-between;gap:10px;align-items:center"><b>${w === b!.week ? '이번 주' : '지난주'} 월드보스 처치 보상</b><button class="btn sm" data-a="coopClaim" data-v="${esc(w)}" ${coopBusy ? 'disabled' : ''}>보상 받기</button></div></div>`).join('');
  const tiers = COOP_TIERS.map((t) => `<li><b>${esc(t.label)}</b> <span class="small mute">${esc(supplyRewardText(t.reward))}</span></li>`).join('');
  return `<div class="wrap">${backBtn()}<h2>협동 월드보스</h2>
    ${claims}
    ${coopGot ? `<div class="panel raidres"><b>보상을 받았어요 · ${esc(coopGot.label)}</b><p class="small">${esc(coopGot.text)}</p></div>` : ''}
    <div class="panel raidboss"><div class="raidpic">${spriteImg(`mon/${COOP_SPRITE}`, 96) ?? monsterSprite(COOP_SPRITE, { size: 72, boss: true, tags: ['demon'] })}</div>
      <div class="weekly-info"><h3>${COOP_NAME}</h3>
      ${b ? `<progress max="${b.maxHp}" value="${b.hp}" aria-label="월드보스 남은 체력"></progress>
      <p class="small">${dead ? '이번 주 처치 완료!' : `남은 체력 ${fmt(b.hp)} / ${fmt(b.maxHp)}`}</p>` : `<p class="small mute">${coopErr ? esc(coopErr) : '불러오는 중…'}</p>`}
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-a="coopStrike" ${b && left && !dead && !coopBusy ? '' : 'disabled'}>${coopBusy ? '잠시만요…' : dead ? '처치 완료' : `도전 (오늘 ${left}/${b?.limit ?? COOP_DAILY})`}</button><button class="btn ghost sm" data-a="coopRefresh" ${coopBusy ? 'disabled' : ''}>새로고침</button></div></div>
    </div>
    ${coopLast ? `<div class="panel raidres"><b>${coopLast.killedNow ? '막타! 월드보스를 쓰러뜨렸어요' : '도전 완료'}</b><p class="small">피해 ${fmt(coopLast.dealt)} · 석관 +${COOP_HIT_COFFINS}개</p></div>` : ''}
    <div class="panel"><h3 style="margin-top:0">기여 순위 <span class="small mute">내 기여 ${b?.myDamage ? `${fmt(b.myDamage)} · ${share}%` : '없음'}</span></h3>
      <ol class="ranklist">${leaders || '<p class="mute">아직 아무도 도전하지 않았어요.</p>'}</ol></div>
    <div class="panel"><h3 style="margin-top:0">처치 보상 <span class="small mute">기여 비율 기준</span></h3><ul class="small" style="margin:0;padding-left:18px">${tiers}</ul></div>
    <p class="small mute">모든 모험가가 체력 하나를 같이 깎아요. 하루 ${COOP_DAILY}번 도전할 수 있고, 피해는 서버에 저장된 전투력으로 계산해요. 도전할 때마다 석관 ${COOP_HIT_COFFINS}개, 보스가 쓰러지면 참여한 모두가 기여 비율에 따라 보상을 받아요.</p>
    <p class="small mute">도전 횟수는 매일 오전 4시, 보스는 매주 월요일 오전 4시 초기화 (한국 시간)</p>
  </div>`;
}
async function wbAttack() {
  if (wbBusy) return;
  wbBusy = true; render();
  if (S && !(await saveGameNow(S))) { wbBusy = false; toast('서버 저장에 실패했어요. 잠시 후 다시 시도하세요', true); render(); return; }
  const r = await Cloud.wbCall({ action: 'attack' });
  wbBusy = false;
  if (r?.error) { toast(r.error, true); await loadWB(true); render(); return; }
  wbLast = r;
  Cloud.logEvent('worldboss', `피해 ${r.dealt}${r.killedNow ? ' · 막타!' : ''}`);
  toast(`월드보스에게 ${fmt(r.dealt)} 피해!`);
  await loadWB(true);
  render();
}
async function wbClaim(season: number) {
  const r = await Cloud.wbCall({ action: 'claim', season });
  if (r?.error) { toast(r.error, true); return; }
  const extra = G.grantReward(S!, r.reward);
  saveGame(S!);
  toast(`${r.rank}위 / ${r.total}명 (${r.reward.label}) 보상: 핵 ${r.reward.cores}${r.reward.mythEss ? ` · 신화의 정수 ${r.reward.mythEss}` : ''} · 제련석 ${r.reward.refineStones}${r.reward.runes ? ` · 룬석 ${r.reward.runes}` : ''} · ${fmt(r.reward.gold)}G${extra}`);
  await loadWB(true); render();
}

// ───────── 멀티 던전 (서버) ─────────
let myRoom: string | null = null;
let roomSt: { room: Cloud.Room; members: Cloud.RoomMember[] } | null = null;
let roomList: (Cloud.Room & { n: number })[] = [];
let roomListAt = 0;
let mFloor = 0, mMax = 2;
let mPick: string[] = [];
let mBusy = false;
let replayRoom: string | null = null;
let roomLog: { sys?: boolean; name?: string; text: string; at: string; mine?: boolean }[] = [];
let roomDraft = '';
const pickUid = (c: string | Cloud.PickedChar) => (typeof c === 'string' ? c : c.uid);
function roomDiff(prev: Cloud.RoomMember[] | undefined, next: Cloud.RoomMember[]) {
  if (!prev) return;
  const now = new Date().toISOString();
  const pm = Object.fromEntries(prev.map((m) => [m.user_id, m]));
  const nm = Object.fromEntries(next.map((m) => [m.user_id, m]));
  for (const m of next) {
    const o = pm[m.user_id];
    if (!o) roomLog.push({ sys: true, text: `${m.username || '누군가'}님이 들어왔어요`, at: now });
    else {
      if (!o.ready && m.ready) roomLog.push({ sys: true, text: `${m.username}님 준비 완료`, at: now });
      if (o.ready && !m.ready) roomLog.push({ sys: true, text: `${m.username}님 준비 취소`, at: now });
      const a = o.chars.map(pickUid).join(), b = m.chars.map(pickUid).join();
      if (a !== b && m.chars.length) roomLog.push({ sys: true, text: `${m.username}님이 ${m.chars.map((c) => (typeof c === 'string' ? '?' : c.name)).join(', ')} 선택`, at: now });
    }
  }
  for (const o of prev) if (!nm[o.user_id]) roomLog.push({ sys: true, text: `${o.username || '누군가'}님이 나갔어요`, at: now });
}
function renderRoomLog() {
  const el = document.getElementById('roomlog');
  if (!el) return;
  el.innerHTML = roomLogHtml();
  el.scrollTop = el.scrollHeight;
}
const roomLogHtml = () => roomLog.slice(-80).map((l) => l.sys ? `<div class="rl sys">· ${esc(l.text)} <span class="ct">${hhmm(l.at)}</span></div>` : `<div class="rl"><b class="${l.mine ? 'me' : ''}">${esc(l.name ?? '')}</b> ${esc(l.text)} <span class="ct">${hhmm(l.at)}</span></div>`).join('') || '<p class="small mute" style="margin:0">아직 조용해요. 인사해 보세요!</p>';
Cloud.setDuelHandler((d) => { toast(`⚔️ ${d.attacker_name}님이 ${d.size}:${d.size} 결투를 걸어와 ${d.win ? '내가 졌어요' : '내가 이겼어요'}!`); if (screen === 'duel') loadDuelLog(); });
Cloud.setRoomChatHandler((m) => {
  if (!myRoom || (m as Cloud.ChatMsg2).channel !== `room:${myRoom}`) return;
  roomLog.push({ name: m.username, text: m.body, at: m.created_at, mine: m.user_id === Cloud.session?.user.id });
  renderRoomLog();
});
window.addEventListener('pagehide', () => { if (myRoom && roomSt?.room.status === 'open') Cloud.leaveRoom(myRoom, roomSt.room.host === Cloud.session?.user.id); });
async function refreshRooms() { roomList = await Cloud.listRooms(); roomListAt = Date.now(); if (screen === 'multi') render(); }
async function refreshRoom() {
  if (!myRoom) return;
  const st = await Cloud.roomState(myRoom);
  if (!st || (!st.members.some((m) => m.user_id === Cloud.session?.user.id) && st.room.status === 'open')) {
    if (roomSt && !st) toast('방이 닫혔어요');
    else if (roomSt) toast('방에서 나왔어요');
    myRoom = null; roomSt = null; Cloud.watchRoom(null, () => {}); if (screen === 'multi') render(); return;
  }
  roomDiff(roomSt?.members, st.members);
  roomSt = st;
  if (st.room.status === 'done' && st.room.result && replayRoom !== st.room.id && st.members.some((m) => m.user_id === Cloud.session?.user.id)) {
    replayRoom = st.room.id;
    startMultiReplay(st.room);
    return;
  }
  if (screen === 'multi') { const log = document.getElementById('roomlog'); const keep = (document.getElementById('roomIn') as HTMLInputElement | null) === document.activeElement; render(); renderRoomLog(); if (keep) (document.getElementById('roomIn') as HTMLInputElement | null)?.focus(); void log; }
}
async function enterRoom(id: string) {
  myRoom = id; mPick = []; roomSt = null;
  roomLog = (await Cloud.loadRoomChat(id)).map((m) => ({ name: m.username, text: m.body, at: m.created_at, mine: m.user_id === Cloud.session?.user.id }));
  roomLog.push({ sys: true, text: '방에 들어왔어요', at: new Date().toISOString() });
  Cloud.watchRoom(id, () => refreshRoom());
  clearInterval(roomPoll);
  roomPoll = window.setInterval(() => { if (myRoom) refreshRoom(); else clearInterval(roomPoll); }, 8000);
  await refreshRoom();
  renderRoomLog();
}
let roomPoll = 0;
function viewMulti() {
  const s = S!;
  const me = Cloud.session?.user.id;
  if (!myRoom) {
    if (Date.now() - roomListAt > 10000) setTimeout(refreshRooms, 0);
    const riftOpts = ZONES.filter((z) => z.floors[1] <= 70).map((z) => ({ z, f: z.floors[0] + 2 })).filter((o) => (s.maxFloor || 0) >= o.f || o.z.floors[0] === 1);
    if (!riftOpts.some((o) => o.f === mFloor)) mFloor = riftOpts[riftOpts.length - 1].f;
    return `<div class="wrap">${backBtn()}
      <h2>멀티 던전</h2>
      <p class="mute">멀티 전용 던전 <b>균열</b>을 친구와 함께 돌아요. 각자 단원을 모아 <b>4인 파티</b>로 <b>10층</b>(5층 정예 · 10층 보스, 3층부터 기믹)을 진행하고, 5층을 넘으면 전원 회복해요. 전투는 서버가 계산하고 모두의 화면에서 같은 속도로 재생돼요.<br>보상은 협동 보너스 +20%. 단, <b>내가 아직 못 깬 구역</b>의 균열이면 보상은 내 최고층 수준으로 받아요.</p>
      <div class="panel grid"><h3 style="margin:0">방 만들기</h3>
        <div class="field"><label for="mFloor">균열 구역 (내가 지나온 구역까지)</label><select id="mFloor" data-m="floor">${[...riftOpts].reverse().map((o) => `<option value="${o.f}" ${o.f === mFloor ? 'selected' : ''}>${esc(o.z.name)} 균열 · 권장 ${fmt(floorPower(o.f))}</option>`).join('')}</select></div>
        <div class="seg mini" role="group" aria-label="인원">${[2, 3, 4].map((n) => `<button class="${mMax === n ? 'on' : ''}" data-a="mMax" data-v="${n}">${n}인</button>`).join('')}</div>
        <p class="small mute" style="margin:0">2인: 각자 2명 · 3인: 방장 2명, 나머지 1명 · 4인: 각자 1명</p>
        <button class="btn" data-a="mCreate" ${mBusy ? 'disabled' : ''}>방 만들기</button></div>
      <div class="panel"><div class="row" style="justify-content:space-between"><h3 style="margin:0">열린 방</h3><button class="btn ghost sm" data-a="mRooms">새로고침</button></div>
        <div class="tlist">${roomList.map((r) => `<div class="trow"><b class="tf">${r.n}/${r.max_players}</b><div class="tg"><span><b>${esc(r.host_name)}</b>의 방 · ${esc(zoneOf(r.floor).name)} 균열</span><span class="small mute">${hhmm(r.created_at)} 개설</span></div><div class="row" style="grid-column:2;gap:6px">${r.host === Cloud.session?.user.id ? `<button class="btn sm" data-a="mJoin" data-v="${r.id}">들어가기</button><button class="btn ghost sm" data-a="mDelete" data-v="${r.id}">삭제</button>` : `<button class="btn sm" data-a="mJoin" data-v="${r.id}" ${r.n >= r.max_players ? 'disabled' : ''}>${r.n >= r.max_players ? '꽉 참' : '참가'}</button>`}</div></div>`).join('') || '<p class="small mute">열린 방이 없어요. 방을 만들고 친구를 초대해 보세요.</p>'}</div></div>
    </div>`;
  }
  const st = roomSt;
  if (!st) return `<div class="wrap">${backBtn()}<h2>멀티 던전</h2><p class="mute">방 정보를 불러오는 중…</p></div>`;
  const { room, members } = st;
  const isHost = room.host === me;
  const meM = members.find((m) => m.user_id === me);
  const n = members.length;
  const slots = slotsFor(Math.max(n, 1), isHost);
  if (mPick.length > slots) mPick = mPick.slice(0, slots);
  if (meM && !mPick.length && meM.chars.length) mPick = meM.chars.map(pickUid).filter((u) => G.byUid(s, u));
  const card = (m: Cloud.RoomMember) => {
    const on = !!Cloud.online[m.user_id];
    const picks = m.chars.map((c) => typeof c === 'string' ? '<li class="small mute">단원</li>' : `<li class="small"><b>${esc(c.name)}</b> <span class="mute">${esc(JOBS[c.jobId as JobId]?.name ?? '')} · Lv.${c.level} · ${fmt(c.power)}</span></li>`).join('');
    return `<div class="mmem ${m.ready || m.user_id === room.host ? 'ready' : ''}"><div class="row" style="justify-content:space-between;gap:6px"><span class="row" style="gap:6px"><span class="dot ${on ? 'on' : ''}" title="${on ? '접속 중' : '자리 비움'}"></span><b>${esc(m.username || '(이름 없음)')}${m.user_id === room.host ? ' 👑' : ''}</b></span><span class="small ${m.ready || m.user_id === room.host ? '' : 'mute'}">${m.user_id === room.host ? '방장' : m.ready ? '✔ 준비' : '준비 중'}</span></div>
      <ul class="mpick">${picks || '<li class="small mute">아직 단원을 안 골랐어요</li>'}</ul>
      <div class="row" style="justify-content:space-between"><span class="small mute">${m.chars.length}/${slotsFor(Math.max(n, 1), m.user_id === room.host)}명${on ? '' : ' · 자리 비움'}</span>${isHost && m.user_id !== me ? `<button class="btn ghost sm" data-a="mKick" data-v="${m.user_id}">내보내기</button>` : ''}</div></div>`;
  };
  const friendsOn = friends.filter((f) => f.status === 'accepted' && Cloud.online[f.other] && !members.some((m) => m.user_id === f.other));
  return `<div class="wrap">${backBtn()}
    <h2>균열 · ${esc(zoneOf(room.floor).name)}</h2>
    <p class="small mute">${esc(room.host_name)}의 방 · ${n}/${room.max_players}명 · 10층 진행 · 권장 전투력 ${fmt(floorPower(room.floor))}${(s.maxFloor || 0) < room.floor ? ` · <span style="color:var(--gold)">아직 못 깬 구역이라 보상은 내 최고층 수준</span>` : ''}</p>
    <div class="row" style="gap:8px;align-items:center;margin:6px 0"><span class="small">전투 배속</span>${isHost ? `<div class="seg mini" role="group" aria-label="배속">${([1, 2] as const).map((v) => `<button class="${(room.speed ?? 1) === v ? 'on' : ''}" data-a="mSpeed" data-v="${v}">${v}배</button>`).join('')}</div>` : `<b>${(room.speed ?? 1) ? `${room.speed ?? 1}배` : '스킵'}</b> <span class="small mute">(방장이 정함)</span>`}</div>
    <div class="mgrid">${members.map(card).join('')}${Array.from({ length: room.max_players - n }, () => '<div class="mmem empty"><span class="small mute">빈 자리</span></div>').join('')}</div>
    <div class="panel"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h3 style="margin:0">내가 데려갈 단원 <span class="small mute">${mPick.length}/${slots}명 선택</span></h3>${sortBar()}</div>
      <div class="cards" style="margin-top:8px">${sortRoster(s.roster).map((c) => `<button class="card ${mPick.includes(c.uid) ? 'inparty' : ''}" data-a="mPick" data-uid="${esc(c.uid)}"><div class="ico">${avatar(c)}</div><div><b>${esc(c.name)}</b><div class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level} · 전투력 ${fmt(charPower(c))}</div></div></button>`).join('')}</div>
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
        ${isHost ? `<button class="btn" data-a="mStart" ${mBusy ? 'disabled' : ''}>${mBusy ? '서버 계산 중…' : n < 2 ? '혼자 출발 (단원 4명)' : `출발! (${n}명)`}</button>` : `<button class="btn ${meM?.ready ? 'ghost' : ''}" data-a="mReady">${meM?.ready ? '준비 취소' : '준비 완료'}</button>`}
        <button class="btn ghost" data-a="mLeave">${isHost ? '방 삭제' : '나가기'}</button></div></div>
    <div class="panel"><h3 style="margin-top:0">방 채팅 · 기록</h3><div id="roomlog" class="roomlog">${roomLogHtml()}</div>
      <form class="cin" data-form="room" style="display:flex;gap:6px;margin-top:8px"><input id="roomIn" maxlength="200" placeholder="방 사람들에게 한마디" value="${esc(roomDraft)}" autocomplete="off" style="flex:1;min-width:0"><button class="btn sm" type="submit">보내기</button></form></div>
    ${friendsOn.length ? `<div class="panel"><h3 style="margin-top:0">접속 중인 친구 초대</h3>${friendsOn.map((f) => `<div class="frow"><span class="dot on"></span><b>${esc(f.username)}</b><span class="small mute">전투력 ${fmt(f.power)}</span><button class="btn sm" data-a="mInvite" data-v="${f.other}">초대</button></div>`).join('')}</div>` : '<p class="small mute">친구가 접속하면 여기서 초대할 수 있어요. 열린 방 목록에서 직접 참가할 수도 있어요.</p>'}
  </div>`;
}
async function mSync(ready?: boolean) {
  if (!myRoom || !roomSt) return;
  const meM = roomSt.members.find((m) => m.user_id === Cloud.session?.user.id);
  const picked = mPick.map((u) => G.byUid(S!, u)).filter(Boolean).map((c) => ({ uid: c!.uid, name: c!.name, jobId: c!.jobId, level: c!.level, power: charPower(c!) }));
  const err = await Cloud.setMember(myRoom, picked, ready ?? meM?.ready ?? false);
  if (err) toast(err, true);
}
let mySpeed: 1 | 2 | 0 = 1;
/** 멀티: 캐릭터 uid → 주인 아이디 */
let mOwners: Record<string, string> = {};
function startMultiReplay(room: Cloud.Room) {
  const res = room.result;
  const nameOf = Object.fromEntries((roomSt?.members ?? []).map((m) => [m.user_id, m.username]));
  mOwners = Object.fromEntries((res.chars as Character[]).map((c) => [c.uid, nameOf[res.owner?.[c.uid]] ?? '']));
  mySpeed = speed;
  speed = (room.speed ?? 1) as 1 | 2 | 0;
  setEX(new Expedition(res.chars, res.settings, new Rng(res.seed)));
  multiRoom = room;
  units = {};
  screen = 'dungeon';
  render();
  renderRoomLog();
  drawParty();
  logLine('sp', `멀티 던전 출발! ${res.chars.map((c: Character) => c.name).join(', ')}`);
  playFloor();
}
let multiRoom: Cloud.Room | null = null;
async function finishMulti() {
  const ex = EX!, room = multiRoom!;
  playToken++;
  EX = null;
  const r = await Cloud.multiCall({ action: 'claim', room: room.id });
  const s = S!;
  let ups: { name: string; to: number }[] = [], equips: Equip[] = [], autoLine: string | undefined;
  const rw = room.result.reward;
  if (r?.error) toast(r.error, true);
  else {
    const prefix = `${Cloud.session!.user.id.slice(0, 8)}_`;
    const res = G.applyMultiReward(s, r.reward, (r.myChars as string[]).map((u) => u.replace(prefix, '')), r.totalChars);
    ups = res.ups; equips = res.equips; autoLine = res.autoLine;
  }
  const lost = ex.stopReason === 'wipe' || ex.stopReason === 'timeout';
  const myRw = r?.error ? null : r.reward;
  summary = { reason: lost ? `균열 ${ex.floor}층에서 ${ex.stopReason === 'timeout' ? '시간 초과로 후퇴' : '전멸'}` : `균열 ${room.result.cleared}층 완주!`, daily: `${room.host_name}의 방 · 협동 보너스 +20%${myRw?.level && myRw.level < room.floor ? ` · 보상은 내 최고층(${floorName(myRw.level)}) 기준` : ''}`, report: ex.report, lost, diag: [], insured: true, floor: ex.floor, repeat: false, runs: ex.floorsCleared,
    gold: myRw?.gold ?? 0, exp: myRw?.exp ?? 0, stones: myRw?.stones ?? 0, blessings: myRw?.blessings ?? 0, refineStones: myRw?.refineStones ?? 0, shards: 0, cores: myRw?.cores ?? 0, cardPacks: myRw?.cardPacks ?? 0, equips, autoLine, levelUps: ups, bosses: [], newMaxFloor: false } as unknown as G.ExpeditionSummary;
  Cloud.logEvent('multi', `${(summary as G.ExpeditionSummary).reason} · ${room.host_name}의 방`);
  myRoom = null; roomSt = null; multiRoom = null; mOwners = {}; Cloud.watchRoom(null, () => {});
  speed = mySpeed;
  lootOpen = false; screen = 'result';
  commit();
}

let codexGrade: Grade | 0 = 0;
// ───────── 개선 요청 ─────────
const FB_CAT: [Cloud.FeedbackCat, string][] = [['ui', '화면·불편'], ['balance', '밸런스'], ['bug', '버그'], ['idea', '아이디어'], ['etc', '기타']];
const FB_STATUS: Record<Cloud.FeedbackStatus, string> = { new: '접수', seen: '확인', done: '반영', rejected: '보류' };
let fbList: Cloud.Feedback[] = [], adFb: Cloud.Feedback[] = [], fbLoaded = 0, fbBusy = false, fbCat: Cloud.FeedbackCat | '' = '';
async function fbLoad(all = false) { fbList = await Cloud.loadFeedback(all); fbLoaded = Date.now(); if (screen === 'feedback' || screen === 'admin') render(); }
const fbRow = (f: Cloud.Feedback, admin: boolean) => `<div class="fbrow"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
    <span class="tag">${FB_CAT.find(([k]) => k === f.category)?.[1] ?? f.category}</span><span class="tag fb-${f.status}">${FB_STATUS[f.status]}</span>
    ${admin ? `<b class="small">${esc(f.username)}</b>` : ''}<span class="small mute">${ymd(f.created_at)}</span>
    ${admin ? `<select data-change="fbStatus" data-id="${f.id}" style="margin-left:auto">${(Object.keys(FB_STATUS) as Cloud.FeedbackStatus[]).map((k) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${FB_STATUS[k]}</option>`).join('')}</select>` : ''}</div>
    <b class="fbtitle">${esc(f.title ?? '')}</b><p class="fbbody">${esc(f.body)}</p>${f.reply ? `<p class="small fbreply">↳ ${esc(f.reply)}</p>` : ''}</div>`;
function viewFeedback() {
  if (!CLOUD || !Cloud.session) return `<div class="wrap">${backBtn()}<h2>개선 요청</h2><p class="mute">로그인하면 보낼 수 있어요.</p></div>`;
  if (!fbLoaded) setTimeout(() => fbLoad(false), 0);
  return `<div class="wrap">${backBtn()}
    <h2>개선 요청</h2>
    <p class="small mute">버그, 밸런스, 불편한 점, 아이디어를 보내주세요. 모아서 확인하고 반영할게요. (하루 5건)</p>
    <form class="panel fbform" data-form="feedback">
      <span class="small"><b>종류</b> <span class="mute">(필수)</span></span>
      <div class="seg mini" role="group" aria-label="종류">${FB_CAT.map(([k, n]) => `<button type="button" class="${fbCat === k ? 'on' : ''}" data-a="fbCat" data-v="${k}" aria-pressed="${fbCat === k}">${n}</button>`).join('')}</div>
      <input name="title" maxlength="60" required minlength="2" placeholder="제목 (예: 파티 편성에서 드롭다운이 안 열려요)">
      <textarea name="body" maxlength="1000" rows="5" required minlength="2" placeholder="내용: 어디서 무엇이 어떻게 됐는지, 어떻게 바뀌면 좋을지 적어주세요"></textarea>
      <div class="row" style="justify-content:flex-end"><button class="btn" type="submit" ${fbBusy ? 'disabled' : ''}>${fbBusy ? '보내는 중…' : '보내기'}</button></div>
    </form>
    <h3>내가 보낸 요청</h3>
    <div class="fblist">${fbList.map((f) => fbRow(f, false)).join('') || '<p class="small mute">아직 보낸 요청이 없어요.</p>'}</div>
  </div>`;
}
async function submitFeedback(f: HTMLFormElement) {
  const fd = new FormData(f);
  const title = String(fd.get('title') ?? '').trim(), body = String(fd.get('body') ?? '').trim();
  if (!fbCat) { toast('종류를 골라주세요 (화면·불편 / 밸런스 / 버그 …)', true); return; }
  if (title.length < 2 || body.length < 2) { toast('제목과 내용을 두 글자 이상 적어주세요', true); return; }
  fbBusy = true; render();
  const err = await Cloud.sendFeedback(fbCat, title, body);
  fbBusy = false;
  if (err) { toast(err, true); render(); return; }
  fbCat = '';
  say('개선 요청을 보냈어요. 고마워요!');
  await fbLoad(false);
}
/** 관리자: 새 요청을 글로 복사 (Claude에게 붙여넣어 처리) */
function fbCopyText(list: Cloud.Feedback[]) {
  const cat = (k: string) => FB_CAT.find(([c]) => c === k)?.[1] ?? k;
  return list.map((f) => `#${f.id} [${cat(f.category)}] ${f.title}\n${f.body}`).join('\n\n---\n\n');
}

// ───────── 관리자 대시보드 ─────────
const KIND_NAME: Record<string, string> = { huntProgress: '사냥 층 돌파', huntFarm: '반복 사냥', huntLevel: '캐릭터 레벨업', huntStart: '사냥 시작', huntBoss: '층 보스 도전', weeklyBoss: '일일 보스 결과', characterCreated: '캐릭터 생성', giftClaim: '운영자 선물 수령', petEvolve: '펫 진화', petSell: '펫 정리', idleClaim: '방치 보상', supplyExchange: '다이아 교환', coffinOpen: '석관 개봉', gearEquip: '장비 장착', autoEquip: '자동 장착', growBuy: '골드 성장', skillDraw: '스킬 소환', skillLv: '스킬 강화', skillLevelAll: '일괄 스킬 강화', skillEquip: '스킬 장착', petUse: '펫 동행', supplyClaim: '보급 퀘스트 보상', coopBoss: '협동 월드보스', upgrade: '장비 승급', mail: '우편 보내기', raid4: '4인 레이드', cardOpen: '카드 팩', cardAwaken: '카드 각성', autoRefresh: '자동 교체', autoEnh: '자동 강화', login: '접속', signup: '회원가입', run: '던전', tower: '무한 탑', raid: '레이드', daily: '일일 던전', worldboss: '월드보스', multi: '멀티 던전', hire: '용병 고용', upgradeGuild: '길드 강화', advance: '전직', enhance: '강화', buyEquip: '장비 구매', buyDeal: '상점 구매', train: '훈련', reroll: '특성 재설정', refine: '제련', craft: '세트 제작', buyEgg: '펫 알', petSellLow: '펫 정리', claimQuest: '목표 보상', dailySweep: '소탕', buyStones: '강화석 구매', buyPack: '카드 팩 구매', admin_gift: '관리자 지급', duel: '친구 결투' };
let adTab: 'over' | 'users' | 'log' | 'chat' | 'fb' | 'bal' = 'over';
let adBal: ReturnType<typeof computeBalance> | null = null;
const BAL_DAYS = 14;
let adStats: any = null, adUsers: Cloud.AdminUser[] = [], adEvents: Cloud.EventRow[] = [], adChats: (Cloud.ChatMsg & { channel: string })[] = [];
let adSel: string | null = null, adSave: any = null, adSelEvents: Cloud.EventRow[] = [];
let adSort: 'seen' | 'joined' | 'power' | 'floor' = 'seen', adQ = '', adKind = '';
let adLoading = false, adAt: Record<string, number> = {}, adErr = '';
const ago = (t?: string | null) => { if (!t) return '-'; const m = Math.floor((Date.now() - Date.parse(t)) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : `${Math.floor(m / 1440)}일 전`; };
const ymd = (t?: string | null) => (t ? new Date(Date.parse(t) + 9 * 3600_000).toISOString().slice(0, 16).replace('T', ' ') : '-');
async function adLoad(tab = adTab, force = false) {
  if (adLoading || (!force && Date.now() - (adAt[tab] ?? 0) < 20000)) return;
  adLoading = true; render();
  try {
    if (tab === 'over') adStats = await Cloud.adminStats();
    if (tab === 'users' || tab === 'over') adUsers = await Cloud.adminUsers();
    if (tab === 'log') adEvents = await Cloud.adminEvents({ kind: adKind || undefined, limit: 300 });
    if (tab === 'chat') adChats = await Cloud.adminChats(200);
    if (tab === 'fb') adFb = await Cloud.loadFeedback(true, 300);
    if (tab === 'bal') {
      const since = new Date(Date.now() - BAL_DAYS * 864e5).toISOString();
      const [saves, events] = await Promise.all([Cloud.adminAllSaves(BAL_DAYS), Cloud.adminEventsSince(['run', 'tower', 'daily', 'raid4', 'worldboss', 'enhance', 'refine', 'hire'], since)]);
      adBal = computeBalance({ saves, events, days: BAL_DAYS });
    }
  } catch (e) { adErr = `불러오기 실패: ${(e as Error).message}`; toast(adErr, true); adLoading = false; if (screen === 'admin') render(); return; }
  adErr = ''; adAt[tab] = Date.now(); adLoading = false;
  if (screen === 'admin') render();
}
async function adOpenUser(id: string) {
  adSel = id; adUTab = 'sum'; adSave = null; adSelEvents = []; render();
  try {
    const [sv, ev] = await Promise.all([Cloud.adminUserSave(id), Cloud.adminEvents({ user: id, limit: 60 })]);
    adSave = sv; adSelEvents = ev;
  } catch (e) { toast(`불러오기 실패: ${(e as Error).message}`, true); }
  render();
}
const bars = (rows: { d: string; n: number }[]) => {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return `<div class="adbars">${rows.map((r) => `<div class="ab" title="${r.d}: ${r.n}"><i style="height:${(r.n / max) * 100}%"></i><span>${r.d.slice(5)}</span><b>${r.n}</b></div>`).join('') || '<p class="small mute">데이터 없음</p>'}</div>`;
};
let adUTab: 'sum' | 'chars' | 'bag' | 'pets' | 'log' | 'manage' = 'sum';
let adGs: { raw: unknown; gs: G.GameState | null } = { raw: null, gs: null };
function viewAdminGift() {
  return `<form class="adgift" data-form="s2gift">
    <b class="small" style="flex-basis:100%">시즌 2 우편 선물</b>
    <label class="small" style="flex-basis:100%">메시지 <input name="note" value="운영자 선물" required maxlength="120"></label>
    ${Cloud.S2_GIFT_FIELDS.map(([key, label]) => `<label class="small">${label}<input type="number" min="0" max="999999999" step="1" name="${key}" value="0" inputmode="numeric"></label>`).join('')}
    <button class="btn sm" type="submit">우편 보내기</button></form>`;
}
function adProfile(sel: Cloud.AdminUser) {
  if (adSave !== adGs.raw) { adGs = { raw: adSave, gs: adSave ? G.migrate(JSON.parse(JSON.stringify(adSave))) : null }; }
  const gs = adGs.gs;
  const on = !!Cloud.online[sel.id];
  const party = gs ? G.partyChars(gs) : [];
  const lead = party[0] ?? gs?.roster[0];
  const tiles = (rows: [string, string | number][]) => `<div class="adtiles">${rows.map(([k, v]) => `<div><span>${k}</span><b>${typeof v === 'number' ? fmt(v) : esc(String(v))}</b></div>`).join('')}</div>`;
  const head = `<div class="adhead">
      <div class="adava">${lead ? avatar(lead, 64) : ''}</div>
      <div style="flex:1;min-width:0"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="dot ${on ? 'on' : ''}"></span><h3 style="margin:0">${esc(sel.username)}</h3>${sel.is_admin ? '<span class="tag">관리자</span>' : ''}${sel.muted ? '<span class="tag mute">채팅 금지</span>' : ''}</div>
        <div class="small mute">${on ? '접속 중' : `마지막 접속 ${ago(sel.last_seen)}`} · 가입 ${ymd(sel.created_at).slice(0, 10)} · 접속 ${sel.login_count}회</div>
        <div class="small">${gs ? `${esc(gs.heroName)} · ${gs.day}일차 · ${esc(G.bestName(gs))} · 전투력 <b class="cp">${fmt(G.statePower(gs))}</b>` : '세이브 불러오는 중…'}</div></div>
      <button class="btn ghost sm xbtn" data-a="adClose" aria-label="닫기">✕</button></div>`;
  const utabs: [typeof adUTab, string][] = [['sum', '요약'], ['chars', `단원 ${gs?.roster.length ?? ''}`], ['bag', `가방 ${gs?.inventory.length ?? ''}`], ['pets', `펫 ${gs?.pets.length ?? ''}`], ['log', '활동'], ['manage', '관리']];
  let body = '';
  if (!gs && adUTab !== 'log' && adUTab !== 'manage') body = '<p class="mute">세이브를 불러오는 중이거나 서버 세이브가 없어요.</p>';
  else if (adUTab === 'sum') {
    body = `${tiles([['골드', gs!.gold], ['강화석', gs!.stones], ['축복', gs!.blessings], ['제련석', gs!.refineStones], ['군단장의 핵', gs!.cores], ['벨리알 파편', gs!.scales], ['고대 룬석', gs!.runes ?? 0], ['신화의 정수', gs!.mythEss ?? 0], ['카드 팩', gs!.cardPacks ?? 0], ['물약', Object.values(gs!.potions).reduce((x, y) => x + y, 0)], ['길드', `Lv.${gs!.guildLevel}`]])}
      <h4>진행</h4>${tiles([['최고 층', G.bestName(gs!)], ['무한 탑', `${gs!.tower?.best ?? 0}층`], ['이번 주 레이드 최고', gs!.raid?.best ?? 0], ['보스 처치', gs!.bossesKilled.length], ['가이드 목표', `${gs!.questIdx ?? 0}/${QUESTS.length}`], ['용병 도감', `${(gs!.codex ?? []).length}/${MERCENARIES.length}`], ['전직 가능', G.advanceable(gs!).length], ['일차', gs!.day]])}
      <h4>출전 파티</h4><div class="cards">${party.map((c) => charCard(c, { act: 'noop', inParty: true })).join('') || '<p class="small mute">없음</p>'}</div>`;
  } else if (adUTab === 'chars') {
    const order = [...gs!.roster].sort((x, y) => Number(gs!.party.includes(y.uid)) - Number(gs!.party.includes(x.uid)) || charPower(y) - charPower(x));
    body = `<div class="adchars">${order.map((c) => {
      const merc = c.mercId ? MERC_BY_ID[c.mercId] : null;
      const traits = [...c.traitIds, ...(c.uniqueTraitId ? [c.uniqueTraitId] : [])].map((t) => traitTag(t, false)).join('');
      const eq = EQUIP_SLOTS.map((sl) => { const e = c.equipment[sl]; return `<div class="adeq"><span class="small mute">${SLOT_NAME[sl]}</span>${e ? `<div>${equipLine(e)}</div>` : '<span class="small mute">비어 있음</span>'}</div>`; }).join('');
      const skills = c.skillSlots.map((sl) => SKILLS[sl.skillId]?.name ?? sl.skillId).join(' → ');
      return `<div class="adchar ${gs!.party.includes(c.uid) ? 'inparty' : ''}"><div class="row" style="gap:10px;align-items:center"><div class="ico">${avatar(c, 48)}</div>
        <div style="flex:1;min-width:0"><b>${esc(c.name)}</b> ${stars(c.grade)} ${awkTag(c)}${gs!.party.includes(c.uid) ? ' <span class="tag">출전</span>' : ''}
          <div class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level} · <span class="cp">전투력 ${fmt(charPower(c))}</span>${c.isHero ? ' · 주인공' : merc ? ` · ${GRADE_NAME[merc.grade]} 용병` : ''} · ${rowOf(c) === 'front' ? '전열' : '후열'} · ${TARGET_NAME[c.target ?? 'auto']}</div></div></div>
        ${traits ? `<div class="tags" style="margin-top:6px">${traits}</div>` : ''}
        <div class="adeqs">${eq}</div>
        <div class="small mute" style="margin-top:6px">스킬 순서: ${esc(skills || '-')}</div></div>`;
    }).join('')}</div>`;
  } else if (adUTab === 'bag') {
    const inv = [...gs!.inventory].sort((x, y) => y.rarity - x.rarity || y.enhance - x.enhance);
    const pots = POTIONS.filter((pp) => (gs!.potions[pp.id] ?? 0) > 0).map((pp) => `<span class="tag">${esc(pp.name)} ×${gs!.potions[pp.id]}</span>`).join('');
    body = `${pots ? `<div class="tags" style="margin-bottom:8px">${pots}</div>` : ''}<div class="adbag">${inv.map((e) => `<div class="adeq r${e.rarity}b">${equipLine(e)}</div>`).join('') || '<p class="small mute">가방이 비어 있어요.</p>'}</div>`;
  } else if (adUTab === 'pets') {
    const pets = [...gs!.pets].sort((x, y) => Number(y.uid === gs!.activePet) - Number(x.uid === gs!.activePet) || y.grade - x.grade || y.stars - x.stars);
    body = `<div class="petbag">${pets.map((pp) => `<div class="pettile r${pp.grade}b ${pp.uid === gs!.activePet ? 'on' : ''}">${petSprite(pp.kind, pp.grade, { size: 56 })}<span class="pn g${pp.grade}">${esc(PET_BY_ID[pp.kind].name)}</span><span class="pg g${pp.grade}">${PET_GRADE_NAME[pp.grade]}${pp.uid === gs!.activePet ? ' · 동행' : ''}</span><span class="small" style="color:var(--gold)">${'★'.repeat(pp.stars)}</span></div>`).join('') || '<p class="small mute">펫이 없어요.</p>'}</div>`;
  } else if (adUTab === 'log') {
    body = `<div class="adlog">${adSelEvents.map(evRow).join('') || '<p class="small mute">활동 기록 없음</p>'}</div>`;
  } else {
    body = `<div class="row" style="gap:6px;flex-wrap:wrap;margin:4px 0 10px"><button class="btn ghost sm" data-a="adMute" data-v="${sel.id}">${sel.muted ? '채팅 금지 해제' : '채팅 금지'}</button>${sel.id !== Cloud.session?.user.id ? `<button class="btn ghost sm" data-a="adAdmin" data-v="${sel.id}">${sel.is_admin ? '관리자 해제' : '관리자 지정'}</button>` : ''}</div>
      ${Cloud.S2TEST ? viewAdminGift() : `<form class="adgift" data-form="adgift"><b class="small" style="flex-basis:100%">재료 지급</b>${[['gold', '골드'], ['stones', '강화석'], ['blessings', '축복'], ['refineStones', '제련석'], ['cores', '핵'], ['scales', '벨리알 파편'], ['runes', '고대 룬석'], ['mythEss', '신화의 정수'], ['cardPacks', '카드 팩']].map(([k, n]) => `<label class="small">${n}<input type="number" min="0" step="1" name="${k}" value="0" inputmode="numeric"></label>`).join('')}<button class="btn sm" type="submit">지급</button></form>`}
      <form class="adgift" data-form="adreset"><b class="small" style="flex-basis:100%">도전 횟수 초기화 <span class="mute">(오늘 것만)</span></b>${[['daily', '일일 던전'], ['raid', '개인 레이드'], ['r4', '4인 레이드'], ['wb', '월드보스']].map(([k, n]) => `<label class="small"><input type="checkbox" name="${k}" checked> ${n}</label>`).join('')}<button class="btn sm" type="submit">초기화</button>
        <span class="small mute" style="flex-basis:100%">파티 던전·무한의 탑은 횟수 제한이 없어요. 월드보스는 입힌 피해·순위를 그대로 두고 횟수만 되돌려요.</span></form>
      <p class="small mute" style="margin:6px 0 0">${Cloud.S2TEST ? '유저가 우편함에서 받기를 누르면 재화가 반영돼요.' : '지급하면 그 계정 서버 세이브에 바로 더해져요. 접속 중이면 새로고침해야 보여요 (그 전에 저장되면 덮어써짐).'}</p>`;
  }
  return `<div class="panel addetail">${head}
    <div class="tabs" role="group" aria-label="회원 정보" style="margin:10px 0">${utabs.map(([k, n]) => `<button class="${adUTab === k ? 'on' : ''}" data-a="adUTab" data-v="${k}">${n}</button>`).join('')}</div>
    ${body}</div>`;
}
function viewAdmin() {
  if (!Cloud.isAdmin) return `<div class="wrap">${backBtn()}<h2>관리자</h2><p class="mute">관리자만 볼 수 있어요.</p></div>`;
  if (!adAt[adTab] && !adLoading) setTimeout(() => adLoad(adTab), 0);
  const tabs: [typeof adTab, string][] = [['over', '개요'], ['users', `회원 ${adUsers.length || ''}`], ['log', '활동 로그'], ['chat', '채팅'], ['fb', '개선 요청'], ['bal', '밸런스 통계']];
  let body = '';
  if (adTab === 'over') {
    const st = adStats;
    const online = Object.keys(Cloud.online).length;
    const tiles: [string, unknown][] = st ? [['전체 회원', st.users], ['지금 접속', online], ['24시간 접속', st.active24], ['7일 접속', st.active7], ['신규 가입 (24h)', st.new24], ['활동 (24h)', st.events24], ['채팅 (24h)', st.chats24], ['멀티 방 (24h)', st.rooms24]] : [];
    const kinds = st ? Object.entries(st.kinds as Record<string, number>).sort((a, b) => b[1] - a[1]) : [];
    const top = [...adUsers].filter((u) => u.power).sort((a, b) => (b.power ?? 0) - (a.power ?? 0)).slice(0, 5);
    body = !st ? '<p class="mute">불러오는 중…</p>' : `
      <div class="sum">${tiles.map(([k, v]) => `<div><span class="small mute">${k}</span><b>${fmt(Number(v) || 0)}</b></div>`).join('')}</div>
      ${st.wb ? `<div class="panel"><h3 style="margin-top:0">월드보스 (시즌 ${st.wb.season})</h3><div class="bar e big"><i style="width:${Math.max(0, (st.wb.hp / st.wb.max_hp) * 100)}%"></i></div><p class="small">${st.wb.killed_at ? `처치됨 · ${ymd(st.wb.killed_at)}` : `HP ${fmt(st.wb.hp)} / ${fmt(st.wb.max_hp)}`}</p></div>` : ''}
      <div class="grid2"><div class="panel"><h3 style="margin-top:0">일별 가입 (14일)</h3>${bars(st.signups)}</div><div class="panel"><h3 style="margin-top:0">일별 활동 유저 (14일)</h3>${bars(st.dau)}</div></div>
      <div class="grid2"><div class="panel"><h3 style="margin-top:0">24시간 행동</h3>${kinds.map(([k, n]) => `<div class="row" style="justify-content:space-between"><span>${esc(KIND_NAME[k] ?? k)}</span><b>${fmt(n)}</b></div>`).join('') || '<p class="small mute">없음</p>'}</div>
        <div class="panel"><h3 style="margin-top:0">전투력 TOP 5</h3>${top.map((u, i) => `<div class="row" style="justify-content:space-between"><span>${i + 1}. ${esc(u.username)}</span><b>${fmt(u.power ?? 0)}</b></div>`).join('') || '<p class="small mute">없음</p>'}</div></div>`;
  } else if (adTab === 'users') {
    const q = adQ.trim().toLowerCase();
    const list = adUsers.filter((u) => !q || u.username.toLowerCase().includes(q)).sort((a, b) => adSort === 'joined' ? Date.parse(b.created_at) - Date.parse(a.created_at) : adSort === 'power' ? (b.power ?? 0) - (a.power ?? 0) : adSort === 'floor' ? (b.max_floor ?? 0) - (a.max_floor ?? 0) : Date.parse(b.last_seen) - Date.parse(a.last_seen));
    const sel = adUsers.find((u) => u.id === adSel);
    const sv = adSave;
    const detail = sel ? adProfile(sel) : '';
    body = `${detail}
      <div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><input id="adQ" placeholder="아이디 검색" value="${esc(adQ)}" style="flex:1;min-width:140px"><div class="seg mini" role="group" aria-label="정렬">${([['seen', '최근 접속'], ['joined', '가입순'], ['power', '전투력'], ['floor', '진행']] as const).map(([k, n]) => `<button class="${adSort === k ? 'on' : ''}" data-a="adSort" data-v="${k}">${n}</button>`).join('')}</div></div>
      <div class="rtbl"><table class="adtbl"><thead><tr><th>아이디</th><th>마지막 접속</th><th>가입</th><th>접속</th><th>진행</th><th>전투력</th><th>탑</th></tr></thead><tbody>
      ${list.map((u) => `<tr data-a="adUser" data-v="${u.id}" class="${u.id === adSel ? 'on' : ''}"><td><span class="dot ${Cloud.online[u.id] ? 'on' : ''}"></span> <b>${esc(u.username)}</b>${u.is_admin ? ' 👑' : ''}${u.muted ? ' 🔇' : ''}</td><td>${ago(u.last_seen)}</td><td>${ymd(u.created_at).slice(5, 10)}</td><td>${u.login_count}</td><td>${u.max_floor ? esc(floorName(u.max_floor)) : '-'}</td><td>${fmt(u.power ?? 0)}</td><td>${u.tower_best}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (adTab === 'bal') {
    body = !adBal ? '<p class="mute">불러오는 중…</p>' : `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><p class="small mute" style="margin:0">아이디 없이 숫자만 모았어요. 표본이 적으면 들쭉날쭉할 수 있어요.</p><button class="btn sm" data-a="balCopy">📋 통계 복사 (Claude에게 붙여넣기)</button></div>
      ${adBal.tables.map((t) => `<div class="panel"><h3 style="margin-top:0">${esc(t.title)}</h3>${t.rows.length ? `<div class="rtbl"><table class="adtbl"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}${t.note ? `<p class="small mute">${esc(t.note)}</p>` : ''}</div>`).join('')}`;
  } else if (adTab === 'fb') {
    const n = adFb.filter((f) => f.status === 'new').length;
    body = `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><p class="small mute" style="margin:0">새 요청 ${n}건 · 전체 ${adFb.length}건 (최근 300건)</p><button class="btn sm" data-a="fbCopy" ${n ? '' : 'disabled'}>📋 새 요청 복사 (Claude에게 붙여넣기)</button></div><div class="fblist">${adFb.map((f) => fbRow(f, true)).join('') || '<p class="small mute">요청 없음</p>'}</div>`;
  } else if (adTab === 'log') {
    body = `<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><select id="adKind" data-ad="kind"><option value="">전체 행동</option>${Object.entries(KIND_NAME).map(([k, n]) => `<option value="${k}" ${adKind === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><span class="small mute">최근 ${adEvents.length}건</span></div>
      <div class="adlog big">${adEvents.map(evRow).join('') || '<p class="small mute">기록 없음</p>'}</div>`;
  } else {
    body = `<div class="adlog big">${adChats.map((m) => `<div class="evr"><span class="ct">${ymd(m.created_at).slice(5)}</span><span class="tag ${m.channel === 'global' ? '' : 'mute'}">${m.channel === 'global' ? '전체' : '방'}</span><b>${esc(m.username)}</b><span class="ed">${esc(m.body)}</span><button class="btn ghost sm" data-a="adDelChat" data-v="${m.id}" aria-label="삭제">삭제</button></div>`).join('') || '<p class="small mute">메시지 없음</p>'}</div>`;
  }
  return `<div class="wrap">${backBtn()}
    <div class="row" style="justify-content:space-between;align-items:center"><h2>관리자 대시보드</h2><button class="btn ghost sm" data-a="adRefresh" ${adLoading ? 'disabled' : ''}>${adLoading ? '불러오는 중…' : '새로고침'}</button></div>
    <div class="tabs" role="group" aria-label="관리자 메뉴">${tabs.map(([k, n]) => `<button class="${adTab === k ? 'on' : ''}" data-a="adTab" data-v="${k}">${n}</button>`).join('')}</div>
    ${adErr ? `<p class="small" style="color:var(--bad)">${esc(adErr)}</p>` : ''}
    ${adAt[adTab] ? `<p class="small mute" style="margin:4px 0">${ymd(new Date(adAt[adTab]).toISOString()).slice(11)} 기준</p>` : ''}
    ${body}
  </div>`;
}
const evRow = (e: Cloud.EventRow) => `<div class="evr"><span class="ct">${ymd(e.created_at).slice(5)}</span><b>${esc(e.username)}</b><span class="tag">${esc(KIND_NAME[e.kind] ?? e.kind)}</span><span class="ed">${esc(e.detail)}</span></div>`;

let cardTab: 'deck' | 'all' | 'open' = 'deck';
let cardSet = 'all';
let cardSel: string | null = null;
let cardZoom: string | null = null;
let deckOpts: G.DeckOption[] | null = null;
function viewCards() {
  const s = S!;
  const owned = s.cards ?? {};
  const deck = s.deck ?? [];
  const eff = cardMods(owned, deck);
  const tabs: [typeof cardTab, string][] = [['deck', `덱 ${deck.length}/${DECK_SIZE}`], ['all', `컬렉션 ${Object.keys(owned).length}/${CARDS.length}`], ['open', `팩 열기${s.cardPacks ? ` (${s.cardPacks})` : ''}`]];
  const sel = cardSel ? CARD_BY_ID[cardSel] : null;
  const so = sel ? owned[sel.id] : null;
  const detail = sel ? `<div class="cdetail g${sel.grade}">${so ? `<button class="czbtn" data-a="cardZoom" data-v="${sel.id}" aria-label="크게 보기">${cardHtml(sel.id, { awaken: so.awaken, size: 120 })}<span class="czhint">🔍 크게 보기</span></button>` : cardHtml(sel.id, { locked: true, size: 120 })}
      <div style="flex:1;min-width:0"><b class="g${sel.grade}">${['', '일반', '고급', '희귀', '영웅', '전설'][sel.grade]} · ${esc(sel.name)}</b><div class="small mute">${esc(sel.title)} · ${esc(CARD_SET_BY_ID[sel.set].name)}</div>
        ${so ? `<p class="small" style="margin:6px 0">효과: <b>${esc(cardEffectText(sel, so.awaken))}</b>${so.awaken < MAX_AWAKEN ? ` <span class="mute">→ 각성 시 ${esc(cardEffectText(sel, so.awaken + 1))}</span>` : ''}</p>
          <p class="small mute" style="margin:0 0 8px">각성 ${so.awaken}/${MAX_AWAKEN} · 여분 ${so.count - 1}장${so.awaken < MAX_AWAKEN ? ` · 다음 각성에 ${G.awakenNeed(so)}장 필요` : ''}</p>
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="cardDeck" data-v="${sel.id}">${deck.includes(sel.id) ? '덱에서 빼기' : '덱에 넣기'}</button><button class="btn ghost sm" data-a="cardAwaken" data-v="${sel.id}" ${so.awaken < MAX_AWAKEN && so.count - 1 >= G.awakenNeed(so) ? '' : 'disabled'}>각성</button></div>`
        : '<p class="small mute">아직 없는 카드예요. 카드 던전에서 카드 팩을 모아 열어보세요.</p>'}</div>
      <button class="btn ghost sm xbtn" data-a="cardSel" data-v="${sel.id}" aria-label="닫기">✕</button></div>` : '';
  let body = '';
  if (cardTab === 'deck') {
    const slots = Array.from({ length: DECK_SIZE }, (_, i) => deck[i]).map((id) => id ? `<button class="cslot" data-a="cardSel" data-v="${id}">${cardHtml(id, { awaken: owned[id]?.awaken ?? 0, size: 104 })}</button>` : `<button class="cslot empty" data-a="cardTab" data-v="all"><span>+</span><span class="small mute">카드 넣기</span></button>`).join('');
    // 켜진 효과 + 세트마다 다음 목표 하나씩만 (세트·각성 각각)
    const shownNext = new Set<string>();
    const setLines = eff.lines.filter((l) => {
      if (l.kind === 'codex') return false;
      if (l.on) return true;
      const k = `${CARD_SETS.find((st) => l.text.startsWith(st.name))?.id}:${l.kind}`;
      if (shownNext.has(k)) return false;
      shownNext.add(k); return true;
    });
    const opts = deckOpts ? `<div class="panel dopts"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">어떤 조합으로 낄까요?</h3><button class="btn ghost sm xbtn" data-a="deckAuto" data-v="close" aria-label="닫기">✕</button></div>
      ${deckOpts.map((o, i) => `<button class="dopt" data-a="deckApply" data-i="${i}"><div class="row" style="justify-content:space-between;gap:8px"><b>${esc(o.label)}${i === 0 ? ' <span class="cbadge up" style="position:static">추천</span>' : ''}</b><span class="cp">전투력 ${fmt(o.power)}</span></div>
        <div class="small mute">${o.deck.map((id) => esc(CARD_BY_ID[id].name)).join(' · ')}</div>${o.bonuses.length ? `<div class="small">${o.bonuses.map((t) => `✔ ${esc(t)}`).join('<br>')}</div>` : ''}</button>`).join('')}</div>` : '';
    body = `<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sm" data-a="deckAuto" ${Object.keys(owned).length ? '' : 'disabled'}>⚡ 자동 장착</button></div>${opts}<div class="cdeck">${slots}</div>
      <div class="panel"><h3 style="margin-top:0">적용 중인 효과 <span class="small mute">출전 파티 전원</span></h3>
        <div class="small tags" style="margin:6px 0 8px">${deck.map((id) => CARD_BY_ID[id]).filter(Boolean).map((c) => `<span class="tag">${esc(c.name)} · ${esc(cardEffectText(c, owned[c.id]?.awaken ?? 0))}</span>`).join(' ') || '<span class="mute">장착한 카드가 없어요</span>'}</div>
        <ul class="csets">${setLines.map((l) => `<li class="${l.on ? 'on' : ''}"><span>${l.on ? '✔' : '다음'}</span>${esc(l.text)}</li>`).join('')}</ul>
        ${eff.lines.filter((l) => l.kind === 'codex').map((l) => `<p class="small" style="margin:6px 0 0"><b>📖 ${esc(l.text)}</b> <span class="mute">(장착 안 해도 적용)</span></p>`).join('') || '<p class="small mute" style="margin:6px 0 0">📖 도감: 카드를 모을 때마다 HP·공격·마력이 영구로 올라요</p>'}</div>
      <div class="panel"><h3 style="margin-top:0">세트 안내</h3>${CARD_SETS.map((st) => `<div class="cset"><b style="color:${st.color}">${esc(st.name)}</b> <span class="small mute">${esc(st.desc)}</span><div class="small">${st.bonus.map((b) => `${b.n}장: ${esc(b.text)}`).join(' · ')}</div><div class="small mute">각성 합계 ${st.awaken.map((a) => `${a.sum}: ${esc(a.text)}`).join(' · ')}</div></div>`).join('')}</div>`;
  } else if (cardTab === 'all') {
    const list = CARDS.filter((c) => cardSet === 'all' || c.set === cardSet);
    body = `<div class="tabs" role="group" aria-label="세트">${[['all', '전체'], ...CARD_SETS.map((x) => [x.id, x.name])].map(([k, n]) => `<button class="${cardSet === k ? 'on' : ''}" data-a="cardSetF" data-v="${k}">${esc(n)}</button>`).join('')}</div>
      <div class="cgrid">${list.map((c) => { const o = owned[c.id]; const canAw = o && o.awaken < MAX_AWAKEN && o.count - 1 >= G.awakenNeed(o); return `<button class="cgi ${deck.includes(c.id) ? 'indeck' : ''}" data-a="cardSel" data-v="${c.id}">${cardHtml(c.id, { awaken: o?.awaken ?? 0, locked: !o, size: 104 })}${deck.includes(c.id) ? '<span class="cbadge">장착</span>' : canAw ? '<span class="cbadge up">각성 가능</span>' : o && o.count > 1 ? `<span class="cbadge dim">+${o.count - 1}</span>` : ''}</button>`; }).join('')}</div>`;
  } else {
    const last = G.lastCards;
    body = `<div class="panel" style="text-align:center"><div class="row" style="justify-content:center;gap:10px;align-items:center;flex-wrap:wrap"><b>신비 카드 팩 ${s.cardPacks ?? 0}개</b>
      <button class="btn" data-a="cardOpen" data-v="1" ${(s.cardPacks ?? 0) >= 1 ? '' : 'disabled'}>1개 열기</button><button class="btn ghost" data-a="cardOpen" data-v="10" ${(s.cardPacks ?? 0) >= 1 ? '' : 'disabled'}>${Math.min(10, s.cardPacks ?? 0) || 10}개 열기</button></div>
      <p class="small mute">확률: 일반 ${PACK_ODDS[1]}% · 고급 ${PACK_ODDS[2]}% · 희귀 ${PACK_ODDS[3]}% · 영웅 ${PACK_ODDS[4]}% · 전설 ${PACK_ODDS[5]}%<br>카드 팩은 <b>카드 던전</b>(하루 3회)에서 나와요: 쉬움 2개 · 보통 3개 · 어려움 4개</p>
      ${last.length ? `<div class="copen">${last.map((g, i) => `<div class="cflip" style="animation-delay:${i * 0.08}s">${cardHtml(g.id, { awaken: owned[g.id]?.awaken ?? 0, size: 96 })}${g.isNew ? '<span class="cbadge new">NEW</span>' : ''}</div>`).join('')}</div>` : ''}</div>`;
  }
  return `<div class="wrap">${backBtn()}
    <h2>카드 보관함</h2>
    <p class="small mute" style="margin-top:-4px">신비 카드를 덱에 장착하면 출전 파티 전원이 강해져요. 같은 세트를 모아 끼면 세트 효과, 같은 카드를 겹치면 각성해요.</p>
    <div class="tabs" role="group" aria-label="카드">${tabs.map(([k, n]) => `<button class="${cardTab === k ? 'on' : ''}" data-a="cardTab" data-v="${k}">${n}</button>`).join('')}</div>
    ${detail}
    ${body}
    ${zoomHtml(owned)}
  </div>`;
}

function zoomHtml(owned: Record<string, { awaken: number }>) {
  const c = cardZoom ? CARD_BY_ID[cardZoom] : null;
  if (!c || !owned[c.id]) return '';
  const aw = owned[c.id].awaken;
  const big = CARD_IMAGES.has(c.id)
    ? `<figure class="czart g${c.grade}"><img src="./cards/${c.id}.webp" alt="${esc(c.name)} 일러스트"><figcaption><b>${esc(c.name)}</b> <span class="mute">${esc(c.title)}</span><span class="czstar">${'★'.repeat(aw)}${'☆'.repeat(MAX_AWAKEN - aw)}</span></figcaption></figure>`
    : cardHtml(c.id, { awaken: aw, size: 320 });
  return `<div class="czoom" data-a="cardZoom" data-v="" role="dialog" aria-label="${esc(c.name)} 크게 보기">${big}<span class="small mute">화면을 누르면 닫혀요</span></div>`;
}

function viewTower() {
  const s = S!;
  if (!G.towerOpen(s)) return `<div class="wrap">${backBtn()}<h2>무한 탑</h2><p class="mute">마왕숲 ${TOWER_UNLOCK}층을 클리어하면 열려요.</p></div>`;
  const best = G.towerState(s).best, next = best + 1;
  const power = G.statePower(s);
  const rows = Array.from({ length: 6 }, (_, i) => next + i).map((t) => {
    const g = towerGimmick(t), boss = isTowerBoss(t), r = towerReward(t);
    const bname = boss ? MONSTERS[towerBoss(t).id].name : '';
    return `<div class="trow ${boss ? 'boss' : ''} ${t === next ? 'next' : ''}"><b class="tf">${t}층</b><div class="tg"><span>${g.icon} <b>${esc(g.name)}</b>${boss ? ` · <span class="r5">보스 ${esc(bname)}</span>` : ''}</span><span class="small mute">${esc(g.desc)} — ${esc(g.tip)}</span></div>
      <span class="small tr">${fmt(r.gold)}G · 핵 ${r.cores}${r.refineStones ? ` · 제련석 ${r.refineStones}` : ''}${r.runes ? ` · 룬석 ${r.runes}` : ''}${r.egg ? ` · ${r.egg === 5 ? '전설' : '영웅'} 이상 알` : ''}</span></div>`;
  }).join('');
  return `<div class="wrap">${backBtn()}
    <h2>무한 탑</h2>
    <p class="mute">끝없이 이어지는 탑이에요. 층마다 <b>기믹이 고정</b>되어 있어서 미리 보고 세팅을 맞출 수 있어요. 10층마다 보스가 나와요. 이기면 파티가 완전히 회복되고 다음 층으로 계속 올라가요. 져도 잃는 건 없고, <b>처음 돌파한 층</b>만 보상을 줘요. 입장 제한도 없어요.</p>
    <div class="sum" style="margin:12px 0"><div><span class="small mute">최고 기록</span><b>${best}층</b></div><div><span class="small mute">전투력</span><b>${fmt(power)}</b></div><div><span class="small mute">군단장의 핵</span><b>${fmt(s.cores)}</b></div></div>
    <div class="panel"><h3 style="margin-top:0">다가오는 층</h3><div class="tlist">${rows}</div>
      <p class="small mute" style="margin:8px 0 0">25층마다 펫 알 보상이 있어요. 전투 리포트의 패배 분석을 보고 공격 대상·전열·장비를 바꿔가며 오르세요.</p>
      <button class="btn" data-a="towerGo" style="margin-top:10px">${next}층부터 도전</button></div>
  </div>`;
}

let selectedDailyId: string | null = null;

const DAILY_REWARD_NAME = {
  books: '스킬 책', coffins: '석관', gold: '골드', refine: '제련석',
  stone: '강화석', exp: '경험치', legion: '군단장의 핵', relic: '유물 뽑기권',
};

function dailyLootText(r: DailyLoot) {
  return [
    r.books && `스킬 책 ${r.books}권`, r.coffins && `석관 ${r.coffins}개`, r.relics && `유물 뽑기권 ${r.relics}장`, r.gold && `골드 ${fmt(r.gold)}`,
    r.exp && `경험치 ${fmt(r.exp)}`, r.stones && `강화석 ${r.stones}`, r.blessings && `축복 ${r.blessings}`,
    r.refineStones && `제련석 ${r.refineStones}`, r.cores && `군단장의 핵 ${r.cores}`,
    r.shards && `파편 ${r.shards}`, r.runes && `고대 룬석 ${r.runes}`,
  ].filter(Boolean).join(' · ');
}

function viewDungeonHub(s: G.GameState) {
  const cards = DAILIES.filter((d) => G.dailyListed(s, d)).map((d) => {
    const open = G.dailyOpen(s, d);
    const left = open ? G.dailyLeft(s, d.id) : 0;
    return `<article class="dungeon-card dungeon-${d.id}${open ? '' : ' locked'}">
      <span class="dungeon-art" aria-hidden="true">${spriteImg(`mon/${d.elite}`, 58) ?? monsterSprite(d.elite, { size: 48 })}</span>
      <div class="dungeon-card-info"><h3>${esc(d.name)}</h3>
        <span class="dungeon-reward">${REWARD_ICON[d.reward]()}${DAILY_REWARD_NAME[d.reward]}</span></div>
      ${open ? `<div class="dungeon-entry"><span class="dungeon-count">남은 횟수 <b>${left}/${DAILY_LIMIT}</b></span>
        <button class="btn sm" data-a="dailyDetail" data-id="${d.id}" aria-label="${esc(d.name)} ${left ? '입장' : '상세 보기'}">${left ? '입장' : '상세 보기'}</button></div>`
        : `<span class="dungeon-locked">${esc(unlockShort(d.unlockFloor))} 클리어 후 개방</span>`}
    </article>`;
  }).join('');
  const modes: [string, string][] = [
    ['gate', '지역 탐험'], ['tower', '무한 탑'], ['carddun', '카드 던전'], ['raid', '레이드'],
    ...(CLOUD ? [['raid4', '4인 레이드'], ...(!Cloud.S2TEST ? [['world', '월드보스']] : []), ['multi', '멀티 던전']] as [string, string][] : []),
  ];
  return `<div class="wrap dungeon-hub">
    <div class="dungeon-hub-head"><h2>던전</h2><button class="btn ghost sm xbtn" data-a="go" data-to="town" aria-label="던전 닫기">✕</button></div>
    <p class="dungeon-reset">일일 입장 횟수 · 매일 오전 4시 초기화 (한국 시간)</p>
    <div class="dungeon-cards">${Cloud.S2TEST ? `<article class="dungeon-card dungeon-weekly">
      <span class="dungeon-art" aria-hidden="true">${spriteImg('mon/skeletonKnight', 58) ?? monsterSprite('skeletonKnight', { size: 48 })}</span>
      <div class="dungeon-card-info"><h3>일일 보스</h3><span class="dungeon-reward">${uiIco('coffin')} 개인 도전 · 석관 보상</span></div>
      <div class="dungeon-entry"><span class="dungeon-count">하루 <b>1회</b></span><button class="btn sm" data-a="go" data-to="weekly" aria-label="일일 보스 입장">입장</button></div></article>` : ''}${cards}</div>
    <details><summary>그 외 던전</summary>
    <div class="dungeon-modes">${modes.map(([to, name]) => S2_OPEN.dungeon
      ? `<button class="btn ghost sm" data-a="go" data-to="${to}">${name}</button>`
      : `<span>${name} <small>미개방</small></span>`).join('')}</div></details>
  </div>`;
}

function viewDaily() {
  const s = S!;
  const selected = selectedDailyId ? DAILIES.find((d) => d.id === selectedDailyId && G.dailyListed(s, d) && G.dailyOpen(s, d)) : undefined;
  if (Cloud.S2TEST && !selected) return viewDungeonHub(s);
  const power = G.statePower(s);
  const entries = selected ? [selected] : DAILIES.filter((d) => G.dailyListed(s, d));
  const cards = entries.map((d) => {
    const open = G.dailyOpen(s, d);
    if (!open) return `<div class="panel daily locked"><div class="row" style="gap:10px">${REWARD_ICON[d.reward]()}<div><h3 style="margin:0">${esc(d.name)}</h3><p class="small mute" style="margin:2px 0 0">${d.unlockFloor >= 50 ? '마왕숲 50층 클리어' : `마왕숲 ${d.unlockFloor}층 클리어`} 후 개방</p></div></div></div>`;
    const cleared = G.dailyState(s).cleared[d.id] ?? 0;
    const maxOpen = Array.from({ length: DAILY_STAGES }, (_, i) => i + 1).filter((k) => G.stageOpen(s, d, k)).pop() ?? 1;
    const st = Math.min(dailyStage[d.id] ?? Math.min(maxOpen, cleared + 1), maxOpen);
    const f = d.stageFloor(st), need = floorPower(f);
    const r = dailyReward(d, st, rewardScale(f));
    const rw = dailyLootText(r);
    const nextStage = maxOpen + 1;
    const nextReward = nextStage <= DAILY_STAGES
      ? dailyLootText(dailyReward(d, nextStage, rewardScale(d.stageFloor(nextStage)))) : '';
    const left = G.dailyLeft(s, d.id);
    const lv = powerLevel(power, f, hasHealer(G.partyChars(s)));
    return `<div class="panel daily">
      <div class="row" style="gap:10px;align-items:flex-start">${REWARD_ICON[d.reward]()}<div style="flex:1"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(d.name)}</h3><span class="tag ${left ? '' : 'mute'}">오늘 ${left}/${DAILY_LIMIT}</span></div>
        <p class="small mute" style="margin:2px 0">${esc(d.desc)}</p><p class="small" style="margin:0"><b class="r5">공략</b> ${esc(d.tip)}</p></div></div>
      <div class="floors stages" role="group" aria-label="단계">${Array.from({ length: DAILY_STAGES }, (_, i) => i + 1).map((k) => `<button class="fl ${k === st ? 'on' : ''} ${k <= cleared ? 'cleared' : ''}" data-a="dailyStage" data-id="${d.id}" data-v="${k}" ${G.stageOpen(s, d, k) ? '' : 'disabled'} aria-pressed="${k === st}"><b>${k}단계</b><span class="${G.stageOpen(s, d, k) ? (k <= cleared ? 'sw' : '') : 'lk'}">${!G.stageOpen(s, d, k) ? `🔒 ${k - 1}단계 클리어` : k <= cleared ? '소탕 가능' : fmt(floorPower(d.stageFloor(k)))}</span></button>`).join('')}</div>
      ${nextReward ? `<div class="daily-next"><b>${nextStage}단계 보상 미리 보기</b><span>${nextReward}</span>
        <small class="mute">${maxOpen}단계 클리어 시 개방</small></div>` : ''}
      <p class="small ${lv}t" style="margin:6px 0 2px">권장 전투력 ${fmt(need)} · 파티 ${fmt(power)} · ${{ ok: '충분', close: '조금 부족', low: '많이 부족' }[lv]}</p>
      <p class="small" style="margin:0 0 8px"><b>보상</b> ${rw}</p>
      <div class="row" style="gap:8px"><button class="btn" data-a="dailyGo" data-id="${d.id}" data-v="${st}" ${left ? '' : 'disabled'}>도전</button>
        <button class="btn ghost" data-a="dailySweep" data-id="${d.id}" data-v="${st}" ${left && st <= cleared ? '' : 'disabled'} title="클리어한 단계는 전투 없이 보상">소탕</button>
        <span class="small mute">실패하면 입장 횟수는 그대로</span></div>
    </div>`;
  }).join('');
  if (selected) return `<div class="wrap dungeon-detail">
    <div class="dungeon-hub-head"><button class="btn ghost sm" data-a="go" data-to="daily">← 던전 목록</button>${ticketBtn('daily')}</div>
    <div class="dailies">${cards}</div>
  </div>`;
  return `<div class="wrap">${backBtn()}
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>일일 던전</h2>${ticketBtn('daily')}</div>
    <p class="mute">던전마다 하루 ${DAILY_LIMIT}번 (한국 시간 오전 4시 초기화). 바로 앞 단계를 클리어하면 다음 단계가 열리고, 한 번 클리어한 단계는 <b>소탕</b>으로 바로 보상을 받을 수 있어요.</p>
    <div class="dailies">${cards}</div>
  </div>`;
}

let gateOpts = false, gateInfo = false;
function viewGate() {
  const s = S!;
  if (!gateRegion) return viewRegions();
  const region = REGIONS.find((r) => r.id === gateRegion)!;
  const [rA, rB] = region.floors!;
  const st = s.settings;
  if (st.startFloor < rA || st.startFloor > rB) st.startFloor = rA;
  if (!region.repeat && st.mode === 'repeat') st.mode = 'advance';
  if (st.targetFloor > rB) st.targetFloor = rB;
  const party = G.partyChars(s);
  const owned = POTIONS.filter((p) => (s.potions[p.id] ?? 0) > 0);
  gatePotions = gatePotions.filter((id) => (s.potions[id] ?? 0) > 0);
  const maxStart = Math.min(G.maxStartFloor(s), rB);
  if (st.startFloor > maxStart) st.startFloor = Math.max(rA, maxStart);
  const L = localFloor;
  if (st.targetFloor < st.startFloor) st.targetFloor = st.startFloor;
  const can = G.canDepart(s);
  const rep = st.mode === 'repeat';
  const opt = (v: number | string, cur: number | string, label: string) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${label}</option>`;
  const power = G.statePower(s), healer = hasHealer(party);
  const lastFloor = rep ? st.startFloor : st.targetFloor;
  const bossInRange = Array.from({ length: MAX_FLOOR / 5 }, (_, i) => (i + 1) * 5).filter((b) => b >= st.startFloor && b <= lastFloor);
  const bossWarn = bossInRange.length && !healer
    ? `진행 범위에 보스(${bossInRange.length > 3 ? `${L(bossInRange[0])}층 외 ${bossInRange.length - 1}곳` : bossInRange.map((b) => `${L(b)}층`).join('·')})가 있어요. 회복 없이는 매우 어려우니 성직자 계열을 넣는 걸 추천해요.` : '';
  const best = Math.min(s.maxFloor, rB) - rA + 1;
  return `<div class="wrap"><div class="back row" style="gap:8px"><button class="btn ghost sm" data-a="go" data-to="town">← 마을로</button><button class="btn ghost sm" data-a="pickRegion" data-v="">← 지역 선택</button></div>${hubTabs()}
    <h2>${esc(region.name)}</h2>
    <p class="mute">${esc(region.desc)}. 클리어한 최고 층: <b>${best > 0 ? `${best}층 (${esc(zoneOf(Math.min(s.maxFloor, rB)).name)})` : '없음'}</b></p>
    <p class="small mute" style="margin-top:-6px">최고 기록보다 5층 이상 아래 층은 골드·경험치가 75%, 10층 이상 아래는 50%만 들어와요. 강화석·장비 드롭은 그대로예요.</p>
    <div class="cols" style="margin-top:12px">
      <section class="grid">
        <h3>파티 <span class="small mute">전열/후열 · 공격 대상</span></h3><div class="cards">${[...party].sort((a, b) => (rowOf(a) === rowOf(b) ? 0 : rowOf(a) === 'front' ? -1 : 1)).map((c) => `<div class="gmem row-${rowOf(c)}">${charCard(c, { inParty: true })}${tacticsCtl(c)}</div>`).join('')}</div>
        <h3>동행 펫</h3>
        ${G.activePet(s) ? `<p class="small row" style="gap:8px">${petSprite(G.activePet(s)!.kind, G.activePet(s)!.grade, { size: 40 })}<b class="g${G.activePet(s)!.grade}">${esc(PET_BY_ID[G.activePet(s)!.kind].name)}</b> ${'★'.repeat(G.activePet(s)!.stars)} · ${esc(petEffectText(G.activePet(s)!))} <button class="btn ghost sm" data-a="go" data-to="pets">바꾸기</button></p>` : '<p class="small mute">펫이 없어요. 펫 우리에서 알을 사서 부화시켜 보세요. <button class="btn ghost sm" data-a="go" data-to="pets">펫 우리</button></p>'}
        <h3>버프 물약 <span class="small mute">최대 ${MAX_POTIONS}종, 입장할 때 마심</span></h3>
        <div class="pots">${owned.map((p) => `<button class="pot ${gatePotions.includes(p.id) ? 'on' : ''}" data-a="pickPotion" data-id="${p.id}"><span class="row" style="gap:4px">${potionIcon(p.id, 24)}${esc(p.name)}</span><span class="small mute">×${s.potions[p.id]}</span></button>`).join('') || '<p class="small mute">물약이 없습니다. 잡화점에서 살 수 있어요.</p>'}</div>
      </section>
      <section class="panel grid">
        <h3>탐험 방식</h3>
        <div class="seg" role="group" aria-label="탐험 방식">
          <button data-a="setMode" data-v="advance" class="${rep ? '' : 'on'}"><b>아래로 진행</b><span>층을 내려가며 최고 기록에 도전</span></button>
          <button data-a="setMode" data-v="repeat" class="${rep ? 'on' : ''}" ${region.repeat ? '' : 'disabled'}><b>한 층 반복</b><span>${region.repeat ? '같은 층을 계속 돌며 파밍' : '이 지역에선 반복 불가'}</span></button>
        </div>
        <div class="field"><label>${rep ? '반복할 층' : '시작 층'} <span class="small mute">· 숫자는 권장 전투력</span></label>
          <div class="floors" role="group" aria-label="층 선택">${Array.from({ length: Math.min(rB, rA - 1 + Math.ceil((maxStart - rA + 2) / 5) * 5) - rA + 1 }, (_, i) => {
            const f = rA + i, lv = powerLevel(power, f, healer), locked = f > maxStart;
            return `<button class="fl ${lv} ${f === st.startFloor ? 'on' : ''} ${zoneOf(f).boss.floor === f ? 'boss' : ''}" data-a="pickFloor" data-v="${f}" ${locked ? 'disabled' : ''} aria-pressed="${f === st.startFloor}"><b>${L(f)}층${zoneOf(f).boss.floor === f ? ' 보스' : ''}</b><span>${fmt(floorPower(f))}</span></button>`;
          }).join('')}</div>
          <p class="small ${powerLevel(power, st.startFloor, healer)}t">전투력 ${fmt(power)} · ${L(st.startFloor)}층 권장 ${fmt(floorPower(st.startFloor))} · ${{ ok: '충분', close: '조금 부족', low: '많이 부족' }[powerLevel(power, st.startFloor, healer)]}</p>
          ${healer ? '' : `<p class="small" style="color:var(--gold)">회복 담당이 없어 전투력을 ${Math.round(noHealerFactor(st.startFloor) * 100)}%로 쳐서 판정해요${st.startFloor >= 25 ? ' (이 깊이부터는 회복 없이 거의 불가능)' : ''}.</p>`}
          <details class="gfold" ${gateInfo ? 'open' : ''} data-fold="gateInfo"><summary>층 정보 · 공략 · 드롭</summary>
          <p class="small mute">권장 = 그 층 하나를 체력 가득한 상태로 80% 깨는 수준. 아래로 연속 진행하면 체력이 이어지니 여유를 두세요.</p>
          <p class="tipline"><b>${L(st.startFloor)}층 공략</b> ${esc(floorTip(st.startFloor))}</p>
          ${bossInRange.length ? bossCard(bossInRange[0], party, power) : ''}
          ${st.startFloor > PART1_FLOOR ? '<p class="small mute">마왕성 권장 전투력은 탱커·딜러·힐러를 갖춘 정석 조합 기준이에요. 조합과 공격 대상 설정이 어긋나면 훨씬 더 필요해요.</p>' : ''}
        ${dropInfo(st.startFloor)}</details>
        </div>
        <details class="gfold" ${gateOpts ? 'open' : ''} data-fold="gateOpts"><summary>세부 설정 <span class="small mute">${rep ? `${st.repeatCount}회` : `목표 ${L(st.targetFloor)}층`} · HP ${st.retreatHpPct ? `${st.retreatHpPct}% 귀환` : '귀환 안 함'} · ${st.auto ? '자동' : '수동'}${st.insured ? ' · 보험' : ''}</span></summary>
        <div class="form">
          ${rep
            ? `<div class="field"><label for="g_repeatCount">반복 횟수</label><select id="g_repeatCount" data-g="repeatCount">${[3, 5, 10, 20, 30, MAX_REPEAT].map((v) => opt(v, st.repeatCount, `${v}회`)).join('')}</select></div>`
            : `<div class="field"><label for="g_targetFloor">목표 층 (도달 시 귀환)</label><select id="g_targetFloor" data-g="targetFloor">${Array.from({ length: rB - st.startFloor + 1 }, (_, i) => opt(st.startFloor + i, st.targetFloor, `${L(st.startFloor + i)}층`)).join('')}</select></div>`}
          <div class="field"><label for="g_retreatHpPct">HP 귀환 기준 (파티 평균)</label><select id="g_retreatHpPct" data-g="retreatHpPct">${[0, 20, 30, 40, 50].map((v) => opt(v, st.retreatHpPct, v ? `${v}% 이하` : '사용 안 함')).join('')}</select></div>
          <div class="field"><label for="g_auto">진행</label><select id="g_auto" data-g="auto">${opt(1, st.auto ? 1 : 0, rep ? '자동으로 계속 반복' : '자동으로 다음 층')}${opt(0, st.auto ? 1 : 0, '매번 직접 선택')}</select></div>
        </div>
        <label class="chk"><input type="checkbox" data-g="retreatOnDown" ${st.retreatOnDown ? 'checked' : ''}> 파티원이 쓰러지면 귀환</label>
        ${rep ? '' : `<label class="chk"><input type="checkbox" data-g="stopBeforeBoss" ${st.stopBeforeBoss ? 'checked' : ''}> 보스 층 앞에서 멈추고 묻기</label>`}
        <label class="chk"><input type="checkbox" data-g="insured" ${st.insured ? 'checked' : ''}> 탐험 보험 ${fmt(G.insuranceCost(st.startFloor))}G · 전멸해도 골드·장비 손실 없음</label>
        <p class="small mute">${rep ? `층을 클리어할 때마다 HP·MP가 15% 회복되고, ${st.repeatCount}회를 채우거나 귀환 조건에 걸리면 돌아옵니다.` : '층을 클리어할 때마다 HP·MP가 15% 회복됩니다.'}</p>
        </details>
        <div class="departbar">${can.ok ? '' : `<p class="small" style="color:var(--bad);margin:0 0 6px">${esc(can.msg)}</p>`}
        <button class="btn" data-a="depart" ${can.ok ? '' : 'disabled'}>${rep ? `${L(st.startFloor)}층 반복 출발` : `${L(st.startFloor)}층부터 출발`}</button></div>
      </section>
    </div>
  </div>`;
}

/** 보스 대비 카드: 기믹·피해 성향·지금 파티 점검 */
function bossCard(f: number, party: Character[], power: number) {
  const z = zoneOf(f);
  const boss = MONSTERS[z.boss.id];
  const adds = z.boss.adds.map((id) => MONSTERS[id]);
  const all = [boss, ...adds];
  const has = (p: string) => all.some((m) => (m.passives ?? []).includes(p as never));
  // 보스 피해 성향: 평타 + 스킬(발동 확률 가중)
  let magW = 0, physW = 0, aoe = false;
  const skillW = boss.skillChance / 100;
  (boss.attackScale === 'mag' ? (magW += 1 - skillW) : (physW += 1 - skillW));
  const dmgSkills = boss.skills.map((sl) => SKILLS[sl.skillId]).filter((sk) => sk?.effects.some((e) => e.type === 'damage'));
  for (const sk of dmgSkills) for (const e of sk.effects) if (e.type === 'damage') {
    const w = (skillW / Math.max(1, dmgSkills.length)) * (e.target === 'all' ? 3 : e.target === 'back' || e.target === 'front' ? 2 : 1);
    if (e.scale === 'mag' || (e.scale !== 'atk' && boss.attackScale === 'mag')) magW += w; else physW += w;
    if (e.target === 'all' || e.target === 'back') aoe = true;
  }
  const magic = magW >= physW;
  const lv = floorLevel(f);
  const red = party.length ? party.reduce((a, c) => { const st = finalStats(c).stats; return a + (1 - mitigation(magic ? st.res : st.def, lv)); }, 0) / party.length : 0;
  const dps = party.filter((c) => JOBS[c.jobId].base !== 'priest' && JOBS[c.jobId].base !== 'warrior');
  const healer = hasHealer(party);
  const tankFront = party.some((c) => JOBS[c.jobId].base === 'warrior' && rowOf(c) === 'front');
  const gimmicks: string[] = [];
  if (has('bulwark')) gimmicks.push('🛡 <b>결계</b> — 수하가 살아있는 동안 보스가 받는 피해 −70%');
  if (has('mender')) gimmicks.push('✚ <b>치유 수하</b> — 살아있으면 매 라운드 보스 HP 9% 회복');
  if (has('rampage')) gimmicks.push('🔥 <b>광폭화</b> — 라운드마다 공격 +12%, 오래 끌수록 위험');
  if (boss.phase2) gimmicks.push(`⚡ <b>2페이즈</b> — HP 50% 이하에서 공격 +${boss.phase2.atkMagPct}%`);
  gimmicks.push(`${magic ? '🔮 주로 <b>마법</b> 피해' : '⚔ 주로 <b>물리</b> 피해'}${aoe ? ' · <b>광역</b> 공격 있음' : ''}`);
  const chk: [boolean | null, string][] = [];
  chk.push([healer, healer ? '힐러 있음' : '힐러 없음 — 보스전은 회복 없이 매우 어려워요']);
  chk.push([red >= 0.45, `파티 평균 ${magic ? '마법' : '물리'} 피해 감소 ${Math.round(red * 100)}%${red >= 0.45 ? '' : ` — ${magic ? '마저 장비·옵션, 방패 거북 펫' : '방어 장비·옵션'}으로 올려보세요`}`]);
  if (has('bulwark') || has('mender')) { const n = party.filter((c) => c.target === 'adds').length; chk.push([n > 0, n ? `잡몹 우선 단원 ${n}명` : '잡몹 우선 단원 없음 — 딜러 한두 명을 잡몹 우선으로 두세요']); }
  if (has('rampage')) { const n = dps.filter((c) => c.target === 'boss').length; chk.push([n > 0 ? true : null, n ? `보스 우선 딜러 ${n}명` : '보스 우선 딜러가 있으면 더 빨리 끝나요']); }
  chk.push([tankFront, tankFront ? '전사 계열이 전열에 있음' : '전열에 전사 계열이 없어요 — 딜러가 대신 맞게 돼요']);
  if (aoe) { const weak = party.filter((c) => rowOf(c) === 'back' && finalStats(c).stats.hp < Math.max(...party.map((x) => finalStats(x).stats.hp)) * 0.6).length; if (weak) chk.push([null, `광역 공격이 있어 HP 낮은 후열 ${weak}명이 위험해요`]); }
  const lvl = powerLevel(power, f, healer);
  chk.push([lvl === 'ok', `전투력 ${fmt(power)} / 보스층 권장 ${fmt(floorPower(f))}`]);
  const L = (x: number) => localFloor(x);
  return `<div class="bosscard"><div class="row" style="gap:10px;align-items:center">${monsterSprite(boss.id, { size: 56, boss: true, tags: boss.tags })}<div><span class="small mute">${L(f)}층 보스 대비</span><h3 style="margin:0">${esc(boss.name)}</h3>${adds.length ? `<span class="small mute">수하: ${[...new Set(adds.map((a) => a.name))].map(esc).join(', ')}</span>` : ''}</div></div>
    <ul class="gim">${gimmicks.map((g) => `<li>${g}</li>`).join('')}</ul>
    <p class="small" style="margin:6px 0 4px"><b>지금 파티 점검</b></p>
    <ul class="bchk">${chk.map(([ok, t]) => `<li class="${ok === true ? 'ok' : ok === false ? 'no' : 'mid'}"><span>${ok === true ? '✔' : ok === false ? '✘' : '△'}</span>${esc(t)}</li>`).join('')}</ul>
    <p class="small" style="margin:6px 0 0"><b class="r5">공략</b> ${esc(floorTip(f))}</p>
  </div>`;
}

function bulkPanel() {
  const s = S!;
  if (!s.inventory.length) return '';
  const f = { rarities: [...bulkR], keepEnhanced: bulkKeepEnh };
  const list = G.bulkTargets(s, f);
  const gold = list.reduce((a, e) => a + G.sellPrice(e), 0);
  const stones = list.reduce((a, e) => a + G.dismantleValue(e), 0);
  return `<details class="panel bulk" ${bulkOpen ? 'open' : ''} data-bulk><summary><h3>일괄 정리</h3><span class="small mute">가방 장비만 · 장착 중 제외</span></summary>
    <div class="tabs" role="group" aria-label="등급 선택">${([1, 2, 3, 4, 5] as Rarity[]).map((r) => {
      const n = s.inventory.filter((e) => e.rarity === r).length;
      return `<button class="rr r${r} ${bulkR.has(r) ? 'on' : ''}" data-a="bulkR" data-r="${r}" aria-pressed="${bulkR.has(r)}">${RARITY_NAME[r]} ${n}</button>`;
    }).join('')}</div>
    <label class="chk"><input type="checkbox" data-a="bulkKeep" ${bulkKeepEnh ? 'checked' : ''}> 강화한 장비(+1 이상)는 남기기</label>
    <div class="row"><span>대상 <b>${list.length}</b>개</span>
      <button class="btn sm" data-a="bulkSell" ${list.length ? '' : 'disabled'}>일괄 판매 +${fmt(gold)}G</button>
      <button class="btn ghost sm" data-a="bulkDis" ${list.length ? '' : 'disabled'}>일괄 분해 · 강화석 +${stones}</button></div>
  </details>`;
}

type WhFilter = 'all' | BaseSlot | 'worn' | 'bag';
let whFilter: WhFilter = 'all';
let whOpen: string | null = null;

/** 결과 화면 획득 장비: 등급별 개수 + 영웅 이상만 펼침, 나머지는 접기 + 바로 정리 */
let lootOpen = false;
function lootSection(r: G.ExpeditionSummary) {
  const s = S!;
  const auto = r.autoLine ? `<p class="small autol">♻️ ${esc(r.autoLine)} <button class="linkbtn" data-a="go" data-to="storage">자동 처리 설정</button></p>` : '';
  if (!r.equips.length) return auto ? `<div class="sec"><h3>획득 장비</h3>${auto}</div>` : '';
  const cnt = ([5, 4, 3, 2, 1] as Rarity[]).map((x) => [x, r.equips.filter((e) => e.rarity === x).length] as const).filter(([, n]) => n);
  const top = r.equips.filter((e) => e.rarity >= 4).sort((a, b) => b.rarity - a.rarity);
  const rest = r.equips.filter((e) => e.rarity < 4);
  const restIn = rest.filter((e) => s.inventory.some((x) => x.uid === e.uid));
  const uids = restIn.map((e) => e.uid).join(',');
  const gold = restIn.reduce((a, e) => a + G.sellPrice(e), 0), st = restIn.reduce((a, e) => a + G.dismantleValue(e), 0);
  const line = (e: Equip) => `<div class="item"><div>${equipLine(e)}</div></div>`;
  return `<div class="sec"><h3>획득 장비 <span class="small mute">${r.equips.length}개</span></h3>
    <div class="lootcnt">${cnt.map(([x, n]) => `<span class="iname r${x}">${RARITY_NAME[x]} ${n}</span>`).join('<span class="mute">·</span>')}</div>
    ${auto}
    ${top.length ? `<div class="items">${top.map(line).join('')}</div>` : ''}
    ${rest.length ? `<div class="panel lootrest"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><button class="btn ghost sm" data-a="lootOpen">${lootOpen ? '접기' : `희귀 이하 ${rest.length}개 보기`}</button>
      ${restIn.length ? `<span class="row" style="gap:6px"><button class="btn sm" data-a="lootProc" data-v="dismantle" data-u="${uids}">${restIn.length}개 분해 · 강화석 +${st}</button><button class="btn ghost sm" data-a="lootProc" data-v="sell" data-u="${uids}">판매 +${fmt(gold)}G</button></span>` : '<span class="small mute">정리 완료</span>'}</div>
      ${lootOpen ? `<div class="items" style="margin-top:8px">${rest.sort((a, b) => b.rarity - a.rarity).map(line).join('')}</div>` : ''}</div>` : ''}
    ${!s.autoLoot?.on ? `<p class="small mute" style="margin:6px 0 0">매번 정리하기 귀찮다면 <button class="linkbtn" data-a="go" data-to="storage">창고에서 자동 처리</button>를 켜보세요.</p>` : ''}
  </div>`;
}
function autoLootPanel() {
  const s = S!;
  const a = s.autoLoot ?? { on: false, rarities: [1, 2] as Rarity[], mode: 'dismantle' as const };
  return `<div class="panel autolp"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><div><h3 style="margin:0">줍자마자 자동 처리</h3><span class="small mute">체크한 등급은 가방에 안 들어오고 바로 정리돼요 (탐험 보상)</span></div>
    <button class="btn sm ${a.on ? '' : 'ghost'}" data-a="autoLoot" data-v="toggle" aria-pressed="${a.on}">${a.on ? '켜짐' : '꺼짐'}</button></div>
    <div class="tabs" role="group" aria-label="자동 처리 등급" style="margin-top:8px">${([1, 2, 3, 4, 5] as Rarity[]).map((r) => `<button class="rr r${r} ${a.rarities.includes(r) ? 'on' : ''}" data-a="autoLoot" data-v="r" data-r="${r}" aria-pressed="${a.rarities.includes(r)}">${RARITY_NAME[r]}</button>`).join('')}</div>
    <div class="tabs" role="group" aria-label="처리 방법">${(['dismantle', 'sell'] as const).map((m) => `<button class="${a.mode === m ? 'on' : ''}" data-a="autoLoot" data-v="mode" data-m="${m}">${m === 'dismantle' ? '분해 (강화석)' : '판매 (골드)'}</button>`).join('')}</div>
    <p class="small mute" style="margin:0">세트·신화 장비는 등급과 상관없이 항상 가방에 들어와요.${a.rarities.includes(5) ? ' <b style="color:var(--r5)">전설도 자동 처리 중이에요!</b>' : ''}</p></div>`;
}

// ───────── 못 받은 균열 보상 (창을 꺼서 놓친 것) ─────────
let leftoverBusy = false;
async function claimLeftovers() {
  if (leftoverBusy || !S || !Cloud.session) return;
  leftoverBusy = true;
  try {
    const rooms = (await Cloud.unclaimedRooms()).filter((r) => r.id !== myRoom && r.id !== multiRoom?.id);
    const lines: string[] = [];
    for (const room of rooms) {
      const r = await Cloud.multiCall({ action: 'claim', room: room.id });
      if (r?.error || !r?.reward || !S) continue;
      const prefix = `${Cloud.session!.user.id.slice(0, 8)}_`;
      const res = G.applyMultiReward(S, r.reward, (r.myChars as string[]).map((u) => u.replace(prefix, '')), r.totalChars);
      lines.push(`${room.host_name}의 균열: 골드 ${fmt(r.reward.gold ?? 0)} · 카드 팩 ${r.reward.cardPacks ?? 0}${res.equips.length ? ` · 장비 ${res.equips.length}` : ''}`);
    }
    if (lines.length && S) {
      await saveGameNow(S);
      commit({ ok: true, msg: `지난 균열 보상을 받았어요 — ${lines.join(' / ')}` });
      Cloud.logEvent('multi', `놓친 보상 수령 ${lines.length}건`);
    }
  } finally { leftoverBusy = false; }
}

// ───────── 우편함 ─────────
let mailbox: Cloud.MailRow[] = [];
let mailBusy = false;
async function loadMailbox() { mailbox = await Cloud.loadMail(); if (screen === 'storage' || screen === 'town') render(); }
function mailPanel() {
  if (!CLOUD || !Cloud.session || !mailbox.length) return '';
  const rows = mailbox.map((m) => { const ok = m.item && EQUIP_BY_ID[m.item.baseId]; const gift = m.item?.kind === 'gift'; return `<div class="item"><div><span class="small mute">${esc(m.sender_name)}님이 보냄 · ${hhmm(m.created_at)}</span><div>${gift ? `🎁 ${esc(m.item.text ?? '선물')} <b style="color:var(--gold)">${fmt(m.item.gold ?? 0)}G</b>` : ok ? equipLine(m.item as Equip) : '<span class="mute">알 수 없는 장비</span>'}</div></div><button class="btn sm" data-a="mailClaim" data-v="${m.id}" ${mailBusy ? 'disabled' : ''}>받기</button></div>`; }).join('');
  return `<div class="panel mailbox"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">📮 우편함 <span class="small mute">${mailbox.length}개</span></h3>${mailbox.length > 1 ? `<button class="btn sm" data-a="mailClaimAll" ${mailBusy ? 'disabled' : ''}>모두 받기</button>` : ''}</div><div class="items" style="margin-top:8px">${rows}</div></div>`;
}
async function claimMails(ids: number[]) {
  if (mailBusy) return;
  mailBusy = true; render();
  let n = 0;
  for (const id of ids) { const r = await Cloud.claimMail(id); if (r.item && S) { if (G.receiveMail(S, r.item).ok) n++; } else if (r.error) toast(r.error, true); }
  mailBusy = false;
  mailbox = await Cloud.loadMail();
  if (n && S) { await saveGameNow(S); commit({ ok: true, msg: `우편 ${n}개를 받았어요` }); } else render();
}
async function sendMailItem(equipUid: string) {
  const s = S!;
  const to = (document.getElementById(`mailTo-${equipUid}`) as HTMLSelectElement | null)?.value;
  if (!to) return;
  const who = friends.find((f) => f.other === to)?.username ?? '';
  const e = G.takeForMail(s, equipUid);
  if (typeof e === 'string') { toast(e, true); return; }
  const err = await Cloud.sendMail(to, e);
  if (err) { s.inventory.push(e); toast(err, true); render(); return; }
  await saveGameNow(s);
  Cloud.logEvent('mail', `${who}에게 ${EQUIP_BY_ID[e.baseId].name} 보냄`);
  whOpen = null;
  commit({ ok: true, msg: `${who}에게 ${EQUIP_BY_ID[e.baseId].name}을(를) 보냈어요` });
}
Cloud.setMailHandler((m) => { toast(m.item?.kind === 'gift' ? `🎁 ${m.sender_name}님이 ${m.item.text ?? '선물'}을 보냈어요 (창고 → 우편함)` : `📮 ${m.sender_name}님이 장비를 보냈어요 (창고 → 우편함)`); loadMailbox(); });

function viewStorage() {
  const s = S!;
  const all = allEquips();
  const list = all
    .filter(({ e, owner }) => whFilter === 'all' || (whFilter === 'worn' ? !!owner : whFilter === 'bag' ? !owner : EQUIP_BY_ID[e.baseId].slot === whFilter))
    .sort((a, b) => BASE_ORDER[EQUIP_BY_ID[a.e.baseId].slot] - BASE_ORDER[EQUIP_BY_ID[b.e.baseId].slot] || b.e.rarity - a.e.rarity || b.e.enhance - a.e.enhance);
  const filters: [WhFilter, string][] = [['all', `전체 ${all.length}`], ...(Object.keys(KIND_NAME_EQ) as BaseSlot[]).map((k) => [k, KIND_NAME_EQ[k]] as [WhFilter, string]), ['worn', `장착 중 ${all.filter((x) => x.owner).length}`], ['bag', `가방 ${s.inventory.length}`]];
  const cards = list.map(({ e, owner }) => {
    const bs = EQUIP_BY_ID[e.baseId];
    const on = whOpen === e.uid;
    const st = Object.entries(equipStats(e)).map(([k, v]) => `${STAT_LABEL[k as StatKey]} +${Math.round(v as number)}${k === 'crit' ? '%p' : ''}`).join(' · ');
    const opts = potSummary(e);
    const set = bs.set ? SET_BY_ID[bs.set] : null;
    return `<div class="wrow r${e.rarity}b ${owner ? 'worn' : ''} ${on ? 'on' : ''}">
      <button class="whead" data-a="whOpen" data-e="${esc(e.uid)}" aria-expanded="${on}">
        <span class="eico r${e.rarity}e ${bs.set ? 'setico' : ''}">${equipIcon(e)}</span>
        <span class="wname"><span class="iname r${e.rarity}">${esc(bs.name)}${e.enhance ? ` +${e.enhance}` : ''}</span><span class="small mute">${RARITY_NAME[e.rarity]} · ${KIND_NAME_EQ[bs.slot]}${set ? ` · <span class="settag">${esc(set.name)}</span>` : ''}</span></span>
        <span class="wown">${owner ? `<span class="ico">${avatar(owner, 22)}</span><span class="small">${esc(owner.name)}</span>` : '<span class="small mute">가방</span>'}</span>
        <span class="chev">${on ? '▴' : '▾'}</span>
      </button>
      ${on ? `<div class="wbody">
        <p class="small" style="margin:0">${st || '기본 능력치 없음'}</p>
        ${opts ? `<p class="small" style="margin:0"><b>잠재</b> ${opts}</p>` : ''}
        ${bs.jobs ? `<p class="small mute" style="margin:0">전용: ${bs.jobs.map((j) => JOBS[j].name).join('/')}</p>` : ''}
        ${set ? `<p class="small mute" style="margin:0">${esc(set.name)} 세트 효과는 캐릭터 정보에서 확인</p>` : ''}
        <div class="row" style="gap:6px">${owner ? `<button class="btn ghost sm" data-a="unequip" data-uid="${esc(owner.uid)}" data-slot="${G.slotOfWorn(owner, e) ?? ''}">${esc(owner.name)}에게서 해제</button>`
          : `<button class="btn ghost sm" data-a="sell" data-e="${esc(e.uid)}">판매 ${fmt(G.sellPrice(e))}G</button><button class="btn ghost sm" data-a="dismantle" data-e="${esc(e.uid)}">분해 · 강화석 +${G.dismantleValue(e)}</button>`}</div>
        ${!owner && CLOUD && Cloud.session ? (() => { const fr = friends.filter((f) => f.status === 'accepted'); return fr.length ? `<div class="row mailrow" style="gap:6px;flex-wrap:wrap"><span class="small">📮 친구에게 보내기</span><select id="mailTo-${esc(e.uid)}" aria-label="받을 친구">${fr.map((f) => `<option value="${esc(f.other)}">${esc(f.username)}</option>`).join('')}</select><button class="btn sm" data-a="mailSend" data-e="${esc(e.uid)}">보내기</button></div>` : '<p class="small mute" style="margin:0">친구를 추가하면 장비를 보낼 수 있어요</p>'; })() : ''}
      </div>` : ''}
    </div>`;
  }).join('');
  const pots = POTIONS.filter((p) => (s.potions[p.id] ?? 0) > 0).map((p) => `<div><span class="small mute row" style="gap:4px">${potionIcon(p.id, 22)}${esc(p.name)}</span><b>${s.potions[p.id]}</b></div>`).join('');
  return `<div class="wrap">${backBtn()}
    <h2>창고</h2>
    ${mailPanel()}
    <div class="sum" style="margin:12px 0">
      <div><span class="small mute">강화석</span><b>${s.stones}</b></div>
      <div><span class="small mute">축복 주문서</span><b>${s.blessings}</b></div>
      <div><span class="small mute">제련석</span><b>${s.refineStones}</b></div>
      <div><span class="small mute">고대 룬석</span><b>${s.runes ?? 0}</b></div>
      <div><span class="small mute">군단장의 핵</span><b>${s.cores}</b></div>
      <div><span class="small mute">벨리알의 파편</span><b>${s.scales}</b></div>
      ${pots}
    </div>
    ${autoLootPanel()}
    ${bulkPanel()}
    <div class="tabs" role="group" aria-label="필터">${filters.map(([v, n]) => `<button class="${whFilter === v ? 'on' : ''}" data-a="whFilter" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="wlist">${cards || '<p class="mute">해당하는 장비가 없습니다.</p>'}</div>
  </div>`;
}

// ───────── 던전 진행 ─────────
let EX: Expedition | null = null;
let speed: 1 | 2 | 0 = 1;
let playToken = 0;
let units: Record<string, { id: string; hp: number; max: number; dead: boolean; side: 'p' | 'e'; boss?: boolean; slot?: number }> = {};
let logOpen = false;
let waveDead: string[] = [];
/** 방금 기본 공격한 유닛 (바로 다음 피해에 기본 공격 이펙트) */
let lastAtk = '';
function basicKind(name: string): BasicFx {
  if (units[name]?.side !== 'p') return 'mob';
  const c = EX?.party.find((p) => p.name === name)?.char;
  return c ? JOBS[c.jobId].base : 'warrior';
}
/** 웨이브를 정리하면 위 골드를 바로 올린다 (전투 화면엔 피해 숫자만 · 실제 지급은 한 판이 끝날 때) */
function gainLive(g: number) {
  liveGold += g;
  waveDead = [];
  const el = document.getElementById('hgold'); if (el && S) el.textContent = fmt(Math.round(S.gold + liveGold));
}
function stageTheme(ex: Expedition): StageTheme {
  if (ex.settings.duel) return 'arena';
  if (ex.settings.raid) return ex.settings.raid.personalDay ? 'crypt' : 'raid';
  if (ex.settings.tower) return 'tower';
  const d = ex.settings.daily?.id;
  if (d === 'crypt') return 'crypt';
  if (d === 'archive') return 'tower';
  if (d) return d === 'vault' ? 'gold' : d === 'vein' ? 'crystal' : d === 'legion' ? 'castle' : 'arena';
  const f = ex.settings.rift ? ex.settings.rift.level : ex.floor;
  const r = regionOf(f).id;
  if (zoneOf(f).id === 'catacomb') return 'crypt';
  return r === 'chamber' ? 'chamber' : r === 'castle' ? 'castle' : f > 40 ? 'chamber' : f > 20 ? 'crystal' : 'forest';
}
let uidSeq = 0;
let phase: 'playing' | 'between' | 'bossAsk' | 'done' = 'playing';
let lastFloor: FloorResult | null = null;

function viewDungeon() {
  const ex = EX!;
  const zone = zoneOf(ex.floor);
  // 시즌 2 던전(사냥 말고): 배속은 아래 스킬 줄의 x1/x2로, 중간 귀환 버튼은 없음(짧게 끝나고 결과 창이 뜸)
  const s2dun = Cloud.S2TEST && !ex.settings.hunt;
  return `<div class="wrap">
    <div class="dhead"><div><div class="small mute">${ex.settings.raid?.personalDay ? '일일 보스' : ex.settings.duel ? `친구 결투 · vs ${esc(ex.settings.duel.foeName)}` : ex.settings.rift ? `카드 던전 · ${esc(zoneOf(ex.settings.rift.level).name)}` : ex.settings.tower ? `무한 탑 · ${esc(towerGimmick(ex.floor).icon)} ${esc(towerGimmick(ex.floor).name)}` : ex.settings.raid ? `개인 레이드 · ${esc(raidForm(ex.settings.raid.week).name)}` : ex.daily ? '일일 던전' : `${esc(regionOf(ex.floor).name)} · ${esc(zone.name)}`}</div><h2 id="floorTitle">${floorTitle(ex)}</h2></div>
      ${s2dun ? '' : `<div class="speed" role="group" aria-label="전투 속도">${([1, 2] as const).map((v) => `<button data-a="speed" data-v="${v}" class="${speed === v ? 'on' : ''}" ${EX?.settings.multi ? 'disabled title="멀티에서는 방장이 정한 배속으로 고정돼요"' : ''}>${v}x</button>`).join('')}</div>`}</div>
    ${!s2dun && !ex.settings.multi && !ex.settings.duel && !ex.settings.hunt && !ex.settings.raid?.personalDay ? '<button id="dretreat" class="btn ghost sm" data-a="retreat" hidden>이번 층 정산 후 귀환</button>' : ''}
    ${stageShell(stageTheme(ex))}
    <details class="s2log" ${logOpen ? 'open' : ''}><summary>전투 기록</summary><div class="log" id="log" aria-live="polite"></div></details>
    <div class="dctl" id="dctl"></div>
    ${ex.settings.multi && myRoom ? `<div class="panel dchat"><div class="small mute" style="margin-bottom:4px">💬 파티 채팅</div><div id="roomlog" class="roomlog">${roomLogHtml()}</div>
      <form class="cin" data-form="room" style="display:flex;gap:6px;margin-top:6px"><input id="roomIn" maxlength="200" placeholder="파티원에게 한마디" value="${esc(roomDraft)}" autocomplete="off" enterkeyhint="send" style="flex:1;min-width:0"><button class="btn sm" type="submit">보내기</button></form></div>` : ''}
  </div>`;
}

const floorTitle = (ex: Expedition) =>
  ex.settings.raid?.personalDay ? '납골당의 수호자' : `${runLabel(ex.floor)}${ex.isBossFloor() ? ' · 보스' : ''}${ex.repeating ? ` · 반복 ${Math.min(ex.floorsCleared + 1, ex.settings.repeatCount)}/${ex.settings.repeatCount}` : ''}`;

const unitHtml = (name: string, u: { id: string; hp: number; max: number; dead: boolean }, icon: string, cls = '', owner = '') =>
  `<div class="unit ${cls} ${u.dead ? 'dead' : ''}" id="${u.id}"><div class="un"><span class="row" style="gap:6px"><span class="uico">${icon}</span>${esc(name)}${owner ? `<span class="uown ${owner === Cloud.username ? 'me' : ''}">${esc(owner)}</span>` : ''}</span><small>${Math.round(u.hp)}/${u.max}</small></div><div class="bar ${u.id.startsWith('e') ? 'e' : ''}"><i style="width:${pctW(u.hp, u.max)}"></i></div></div>`;

/** 전투 무대용 직업 그림: 그 직업 그림 → 같은 계열 1차 그림 → 도트 아바타 */
function jobSprite(jobId: JobId, fallback: () => string) {
  return spriteImg(`job/${jobId}`, JOB_SPRITE_H) ?? spriteImg(`job/${JOBS[jobId].base}`, JOB_SPRITE_H) ?? fallback();
}
function drawParty() {
  const el = document.getElementById('pside');
  if (!el || !EX) return;
  const pos = formation('p', EX.party.map((p) => (p.char ? rowOf(p.char) : 'front')));
  el.innerHTML = EX.party.map((p, i) => {
    const u = (units[p.name] ??= { id: `u${uidSeq++}`, hp: p.hp, max: p.maxHp, dead: !p.alive, side: 'p' });
    return unitBox({ id: u.id, name: esc(p.name), icon: p.char!.look ? pxCanvas(p.char!.look, 150, { stage: true }) : jobSprite(p.char!.jobId, () => avatar(p.char!, 72)), hp: u.hp, max: u.max, dead: u.dead, side: 'p', pos: pos[i], owner: mOwners[p.id] ? esc(mOwners[p.id]) : undefined });
  }).join('') + stagePet(pos);
  statusPanel(EX.party.map((p) => ({ name: esc(p.name), hp: units[p.name]?.hp ?? p.hp, max: p.maxHp, mp: p.mp, mpMax: p.maxMp, dead: units[p.name]?.dead ?? !p.alive, icon: avatar(p.char!, 22) })));
}
/** 동행 중인 펫: 내 캐릭터 바로 뒤(왼쪽 조금 위)에 세운다. 꾸밈용이라 전투 대상(.s2u)이 아니다 */
function stagePet(pos: { x: number; y: number }[]) {
  if (!Cloud.S2TEST || !S || !EX) return '';
  const pet = G.activePet(S), me = G.hero(S);
  const i = EX.party.findIndex((p) => !!me && p.char?.uid === me.uid);
  if (!pet || i < 0 || !pos[i]) return '';
  const left = Math.max(3, 100 - pos[i].x - 7), top = pos[i].y - 3;
  return `<div class="s2pet ${EX.party[i].alive ? '' : 'dead'}" style="left:${left}%;top:${top}%;z-index:${Math.max(0, Math.round(top) - 1)}" title="${esc(PET_BY_ID[pet.kind]?.name ?? '')}">${petSprite(pet.kind, pet.grade, { size: 52 })}</div>`;
}
function syncPartyFromEx() {
  if (!EX) return;
  for (const p of EX.party) units[p.name] = { ...(units[p.name] ?? { id: `u${uidSeq++}`, side: 'p' as const }), hp: p.hp, max: p.maxHp, dead: !p.alive };
  drawParty();
}
function drawEnemies(list: UnitSnap[], append = false) {
  const el = document.getElementById('eside');
  if (!el) return;
  if (!append) { el.innerHTML = ''; for (const k of Object.keys(units)) if (units[k].side === 'e') delete units[k]; fxBossBar(null); }
  let slot = Object.values(units).filter((u) => u.side === 'e' && !u.boss).length;
  const withBoss = list.some((m) => m.boss) || Object.values(units).some((u) => u.side === 'e' && u.boss);
  // 결투 상대는 각자 전열/후열, 몬스터는 앞줄부터 채움. 싸움 중 소환은 빈자리로
  const mobs = list.filter((m) => !m.boss);
  // 실시간 사냥: 빈자리(앞에서부터)에 세움
  const used = new Set(Object.values(units).filter((u) => u.side === 'e' && !u.dead && u.slot !== undefined).map((u) => u.slot));
  const rtSlots = append && EX?.rt ? mobs.map(() => { const k = [0, 1, 2, 3, 4].find((x) => !used.has(x)) ?? 0; used.add(k); return k; }) : null;
  const RTP = RT_POS;
  const pos = rtSlots ? rtSlots.map((k) => RTP[k]) : append ? mobs.map((_, i) => SUMMON_POS[(slot + i) % SUMMON_POS.length])
    : EX?.daily && !withBoss ? dailyEnemyFormation(mobs.length)
    : mobs.some((m) => m.row) ? formation('e', mobs.map((m) => m.row ?? 'front')) : enemyFormation(mobs.length, withBoss);
  let mi = 0;
  for (const m of list) {
    const u = (units[m.name] = { id: `e${uidSeq++}`, hp: m.hp, max: m.maxHp, dead: false, side: 'e', boss: !!m.boss, slot: rtSlots && !m.boss ? rtSlots[mi] : undefined });
    const icon = m.job ? jobSprite(m.job as JobId, () => charSprite(JOBS[m.job as JobId].base, m.name.replace('(상대)', ''), JOBS[m.job as JobId].tier, { size: 72 })) : monsterPixel(m.id ?? '') ?? spriteImg(`mon/${m.id}`, monSpriteH(m.id ?? '', m.boss, m.elite)) ?? monsterSprite(m.id ?? '', { size: m.boss ? 128 : m.elite ? 80 : 64, boss: m.boss, elite: m.elite, tags: m.tags });
    el.insertAdjacentHTML('beforeend', unitBox({ id: u.id, name: esc(m.name), icon, hp: m.hp, max: m.maxHp, dead: false, side: 'e', boss: !!m.boss, pos: m.boss ? { x: 0, y: 0 } : pos[mi++] }));
    // 새 웨이브: 오른쪽에서 줄지어 걸어 들어옴
    const box = el.lastElementChild as HTMLElement | null;
    if (box && (!append || EX?.rt) && speed !== 0) { box.classList.add('walkin'); box.style.setProperty('--wi', EX?.rt ? '0' : String(mi)); box.style.setProperty('--wd', speed === 2 ? '1s' : '2s'); box.style.setProperty('--wn', speed === 2 ? '3' : '6'); }
    if (m.boss) fxBossBar(m.name, m.hp, m.maxHp);
  }
}
function setHp(name: string, hp: number, max: number, hit: boolean) {
  const u = units[name];
  if (!u) return;
  u.hp = hp; u.max = max;
  const el = document.getElementById(u.id);
  if (!el) return;
  (el.querySelector('.bar i') as HTMLElement).style.width = pctW(hp, max);
  el.querySelector('small')!.textContent = `${Math.round(hp)}/${max}`;
  if (hit && speed !== 0) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); playMonsterPixel(el, 'hit', 180); }
  if (u.side === 'p') statusHp(name, hp, max);
  if (u.boss) fxBossBar(name, hp, max);
}
/** 실시간 사냥: 앞 몹이 쓰러지면 뒤 몹들이 먼저 온 순서대로 앞으로 한 칸씩 (맨 앞 = 먼저 온 몹 = 엔진이 때리는 몹) */
function rtCompact() {
  const live = Object.values(units).filter((u) => u.side === 'e' && !u.dead && u.slot !== undefined).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  live.forEach((u, i) => {
    if (u.slot === i) return;
    u.slot = i;
    const box = document.getElementById(u.id); if (!box) return;
    const p = RT_POS[i];
    box.style.left = `${100 - p.x}%`; box.style.top = `${p.y}%`; box.style.zIndex = String(Math.round(p.y));
  });
}
function setDead(name: string, dead: boolean) {
  const u = units[name];
  if (!u) return;
  u.dead = dead;
  const box = document.getElementById(u.id);
  box?.classList.toggle('dead', dead);
  if (!dead) box?.classList.remove('fly');
  if (u.side === 'p') statusHp(name, u.hp, u.max, dead);
}

function logLine(cls: string, text: string) {
  const el = document.getElementById('log');
  if (!el) return;
  const p = document.createElement('p');
  p.className = cls;
  p.textContent = text;
  el.appendChild(p);
  while (el.childElementCount > 400) el.firstElementChild!.remove();
  el.scrollTop = el.scrollHeight;
}

type PlaybackDamage = Extract<BattleEvent, { t: 'damage' }>;

function applyEvent(e: BattleEvent, label?: PlaybackDamage | null): boolean {
  switch (e.t) {
    case 'wave':
      drawEnemies(e.enemies);
      waveNow = e.wave; updGauge();
      if (speed !== 0) { const hero = document.querySelector('#pside .s2spr'); pxLoop(hero, 'run'); setTimeout(() => pxLoop(hero, 'idle'), speed === 2 ? 550 : 1000); }
      if (e.boss && speed !== 0 && EX?.settings.hunt) fxBossWarn(e.enemies.find((x) => x.boss)?.name ?? e.enemies[0]?.name ?? '보스', !!e.enemies.find((x) => x.boss));
      logLine('w', e.boss ? `${runLabel(e.floor)} 보스전 · ${e.enemies.map((x) => x.name).join(', ')}` : `${runLabel(e.floor)} ${e.wave}웨이브${e.elite ? ' · 엘리트 출현' : ''} · ${e.enemies.map((x) => x.name).join(', ')}`);
      return true;
    case 'round': return false;
    case 'attack': if (speed !== 0) fxLunge(e.actor, speed === 2); lastAtk = e.actor; return false;
    case 'skill': {
      lastAtk = '';
      const playerSkill = skFlash(e.actor, e.skill);
      if (e.mp !== undefined && e.maxMp) statusMp(esc(e.actor), e.mp, e.maxMp);
      if (speed !== 0 && !playerSkill && (!EX?.settings.hunt || units[e.actor]?.boss)) {
        fxCaption(`${e.actor} · ${e.skill}`, units[e.actor]?.side === 'e' ? 'e' : 'p');
      }
      logLine('sk', `${e.actor}의 [${e.skill}]`);
      return true;
    }
    case 'damage': {
      if (speed !== 0 && lastAtk === e.from && !EX?.rt) fxBasic(e.from, e.to, basicKind(e.from), !!e.crit, speed === 2);
      lastAtk = '';
      const num = label === undefined ? e : label;
      if (speed !== 0 && num) fxNumber(e.to, num.crit ? `${fmt(num.amount)}!` : fmt(num.amount), num.crit ? 'crit' : 'dmg');
      setHp(e.to, e.hpLeft, e.maxHp, true);
      logLine(e.crit ? 'cr' : 'dm', `  ${e.from} → ${e.to} ${e.amount}${e.crit ? ' 치명타!' : ''}`);
      return num !== null;
    }
    case 'evade': lastAtk = ''; if (speed !== 0) fxNumber(e.to, 'MISS', 'miss'); logLine('st', `  ${e.to}이(가) 공격을 피했다`); return true;
    case 'heal': if (speed !== 0) fxNumber(e.to, `+${fmt(e.amount)}`, 'heal'); setHp(e.to, e.hpLeft, e.maxHp, false); logLine('hl', `  ${e.to} +${e.amount} 회복`); return true;
    case 'status': logLine('st', `  ${e.to}: ${e.label}`); return true;
    case 'dot': setHp(e.to, e.hpLeft, e.maxHp, false); logLine('st', `  ${e.to} ${e.status === 'poison' ? '독' : '화상'} 피해 ${e.amount}`); return true;
    case 'stunned': logLine('st', `  ${e.who}은(는) 기절해 움직이지 못한다`); return true;
    case 'death': if (units[e.who]?.side === 'e') { waveDead.push(e.who); if (EX?.rt) { const n = e.who, id = units[n].id; const box = document.getElementById(id); if (box) { box.classList.remove('walkin'); box.classList.add('fly'); } setTimeout(() => { document.getElementById(id)?.remove(); if (units[n]?.id === id) delete units[n]; }, 750); } } if (!EX?.rt || units[e.who]?.side !== 'e') { setDead(e.who, true); if (units[e.who]?.side === 'e') { const box = document.getElementById(units[e.who].id); if (box) { box.classList.remove('walkin'); box.classList.add('fly'); } } } else if (units[e.who]) { units[e.who].dead = true; rtCompact(); } logLine('de', `  ${e.who} 쓰러짐`); return true;
    case 'special':
      if (e.text.includes('다시 일어선다')) { const m = e.text.match(/부활! (.+)이\(가\)/); setDead(m ? m[1] : e.who, false); }
      logLine('sp', `  ✦ ${e.who}: ${e.text}`); return true;
    case 'summon': drawEnemies(e.summoned, true); logLine('sp', `  ✦ ${e.who}이(가) ${e.summoned.map((x) => x.name).join(', ')}을(를) 불러냈다`); return true;
    case 'result': logLine('res', e.win ? `승리 (${e.rounds}라운드)` : `패배…`); return true;
    case 'raid': logLine('sp', `  ✦ ${e.text}`); return true;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function skillEffectEvents(events: BattleEvent[], actor: string) {
  const damage = events.filter((e): e is PlaybackDamage => e.t === 'damage' && e.from === actor);
  const healing = events.filter((e): e is Extract<BattleEvent, { t: 'heal' }> => e.t === 'heal' && e.from === actor);
  const misses = events.filter((e): e is Extract<BattleEvent, { t: 'evade' }> => e.t === 'evade' && e.from === actor);
  return {
    targets: (damage.length ? damage : healing.length ? healing : misses).map((e) => e.to),
    heal: !damage.length && healing.length > 0,
    crit: damage.some((e) => e.crit),
    hits: damage.length,
  };
}

async function playFloor() {
  const ex = EX!;
  const token = ++playToken;
  phase = 'playing';
  renderDctl();
  document.getElementById('floorTitle')!.textContent = floorTitle(ex);
  waveDead = [];
  waveNow = 0;
  gSet(true);
  let g0 = ex.loot.gold;
  // 일반 층은 차례마다 멈추며 계산해서 직접 시전(스킬 버튼)을 받는다. 멀티 재생은 모두 같은 결과여야 해서 미리 계산
  const gen = ex.steppable && !ex.settings.multi ? (ex.manual = MANUAL, ex.floorSteps(true)) : null;
  let r: FloorResult | null = gen ? null : ex.runFloor();
  if (S && ex.settings.raid?.personalDay) { G.settlePersonalWeekly(S, ex); saveGame(S); }
  let i = 0;
  let damageLabels: ReturnType<typeof skillDamageLabels> | undefined;
  for (;;) {
    let log: BattleEvent[];
    if (gen) { const st = gen.next(); log = ex.curLog; if (st.done) r = st.value; }
    else log = r!.log;
    if (token !== playToken) return;
    // 웨이브 정산 골드: 이번 웨이브에 쓰러진 몹 위로 튀긴다
    if (ex.loot.gold > g0) { gainLive(ex.loot.gold - g0); g0 = ex.loot.gold; }
    for (; i < log.length; i++) {
      const e = log[i];
      if (token !== playToken) return;
      const shown = applyEvent(e, damageLabels?.get(e));
      if (speed === 0 && shown) gClock += e.t === 'wave' ? 1 : 0.5;
      if (e.t === 'skill' && speed !== 0) {
        // 스킬 이펙트: 다음 공격 전까지 맞히거나 회복한 대상에게 (레이드와 같은 연출). 최대 1.5초만 기다림
        let next = i + 1;
        while (next < log.length && log[next].t !== 'skill' && log[next].t !== 'attack' && log[next].t !== 'wave' && log[next].t !== 'round') next++;
        const seg = log.slice(i + 1, next);
        damageLabels = speed === 2 ? skillDamageLabels(seg, e.actor) : undefined;
        const effect = skillEffectEvents(seg, e.actor);
        const fx = fxSkill(e.skill, e.actor, effect.targets, { heal: effect.heal, crit: effect.crit, fast: speed === 2 }).catch(() => {});
        await Promise.race([fx, sleep(1500)]);
        if (token !== playToken) return;
        await sleep(speed === 1 ? 160 : 60);
        continue;
      }
      if (shown && speed !== 0 && !damageLabels?.has(e)) {
        // 웨이브 시작·전투 결과 줄은 조금 더 오래 보여줌
        const pause = e.t === 'wave' || e.t === 'result' ? 2.2 : 1;
        await sleep((speed === 1 ? 480 : 220) * pause);
      }
    }
    updSkCd();
    if (r) break;
  }
  if (token !== playToken) return;
  lastFloor = r;
  syncPartyFromEx();
  if (r.story) logLine('story', r.story);
  afterFloor(r);
}

function afterFloor(r: FloorResult) {
  const ex = EX!;
  if (ex.settings.raid?.personalDay) { phase = 'done'; renderDctl(); return; }
  if (ex.settings.duel) { phase = 'done'; logLine(r.win ? 'hl' : 'de', r.win ? `승리! ${ex.settings.duel.foeName}의 파티를 꺾었다 (남은 HP ${ex.duelHp[0]}%)` : `패배… ${ex.settings.duel.foeName}의 파티가 이겼다 (상대 남은 HP ${ex.duelHp[1]}%)`); renderDctl(); return; }
  if (!r.win) { phase = 'done'; logLine('de', ex.stopReason === 'timeout' ? '60라운드가 지나도 끝나지 않아 후퇴했다… (화력 부족 · 회복하는 적을 먼저 잡아보세요)' : '파티가 전멸했다…'); renderDctl(); return; }
  logLine('hl', `${runLabel(r.floor)} 클리어${ex.repeating ? ` (${ex.floorsCleared}/${ex.settings.repeatCount})` : ''} · 파티 평균 HP ${Math.round(ex.avgHpPct)}%`);
  const reason = ex.autoStopReason();
  if (reason && reason !== 'bossAhead') { ex.finish(reason); phase = 'done'; renderDctl(); return; }
  if (reason === 'bossAhead') { if (ex.settings.hunt) { ex.finish('bossAhead'); phase = 'done'; renderDctl(); return; } phase = 'bossAsk'; renderDctl(); return; }
  if (ex.settings.auto) {
    phase = 'between'; renderDctl();
    const t = playToken;
    setTimeout(() => { if (t === playToken && phase === 'between' && EX?.settings.auto) { ex.next(); playFloor(); } }, speed === 0 ? 150 : speed === 1 ? 1600 : 900);
    return;
  }
  phase = 'between'; renderDctl();
}

/** 층 진행 게이지: 몹 웨이브 → 보스 (자동 사냥) */
let waveNow = 0;
function huntWaves(ex: Expedition) {
  if (ex.settings.huntFarm) return 3;
  return ex.isBossFloor() ? 1 : 4;
}
function gaugeHtml(ex: Expedition) {
  const n = huntWaves(ex), boss = !ex.settings.huntFarm;
  return `<span class="fgauge ${boss ? 'boss' : ''}" id="fgauge" title="층 진행">${Array.from({ length: n }, (_, i) => `<i class="${i < waveNow ? 'done' : ''} ${boss && i === n - 1 ? 'b' : ''}"></i>`).join('')}</span>`;
}
function updGauge() {
  const g = document.getElementById('fgauge');
  if (!g) return;
  g.querySelectorAll('i').forEach((x, i) => x.classList.toggle('done', i < waveNow));
}
/** 보스 등장 경고: 화면 가운데 띠 + 붉게 번쩍 */
function fxBossWarn(name: string, zone: boolean) {
  const host = document.getElementById('s2');
  if (!host) return;
  const d = document.createElement('div');
  d.className = `bosswarn ${zone ? 'zone' : ''}`;
  d.innerHTML = `<b>${zone ? '⚠ 지역 보스' : '⚠ 층 보스'}</b><span>${esc(name)}</span>`;
  host.appendChild(d);
  setTimeout(() => d.remove(), 1700);
}
function renderDctl() {
  const el = document.getElementById('dctl');
  if (!el || !EX) return;
  const ex = EX;
  const retreat = document.getElementById('dretreat');
  if (retreat) retreat.hidden = phase !== 'playing';
  if (ex.settings.raid?.personalDay) {
    el.innerHTML = phase === 'done' ? '<button class="btn sm" data-a="endRun">결과 보기</button>' : '<span class="mute">자동 전투 중…</span>';
    return;
  }
  if (ex.settings.multi) {
    el.innerHTML = phase === 'done' ? `<button class="btn" data-a="endRun">결과 보기</button>` : `<span class="mute">${phase === 'playing' ? '전투 중…' : '다음 층으로 이동 중…'} · 배속 ${speed ? `${speed}배` : '스킵'} (방장 설정)</span>`;
    return;
  }
  if (ex.rt) { rtKey = ''; rtDctl(ex); return; }
  if (ex.settings.hunt) {
    const h = G.huntState(S!);
    if (phase === 'done' && !huntEnding) { huntEnding = true; setTimeout(() => { huntEnding = false; if (EX === ex) endRun(); }, speed === 0 ? 200 : 900); }
    const farmTxt = ex.settings.huntFarm ? `🔁 ${ex.floor}층 사냥 중` : `▶ ${ex.floor}층 도전 중`;
    el.classList.add('hunt');
    el.innerHTML = `<span class="htxt">${farmTxt}</span>${gaugeHtml(ex)}
      <label class="chk bossauto ${h.autoBoss ? 'on' : ''}"><input type="checkbox" data-a="huntAutoBoss" ${h.autoBoss ? 'checked' : ''}> 보스 자동 도전</label>`;
    return;
  }
  // 시즌 2: 던전 위쪽엔 제목·배속만. 끝나면 결과 창을 가운데에 띄운다
  if (Cloud.S2TEST && phase !== 'bossAsk') {
    const atEnd = !!ex.daily || !!ex.settings.raid || (!ex.repeating && ex.floor >= (regionOf(ex.settings.startFloor).floors?.[1] ?? MAX_FLOOR));
    if (phase === 'playing') { el.innerHTML = ''; return; }
    if (phase === 'done' || (phase === 'between' && atEnd)) {
      el.innerHTML = '';
      if (!runEnding) { runEnding = true; setTimeout(() => { runEnding = false; if (EX !== ex) return; if (phase !== 'done') { ex.finish('manual'); phase = 'done'; } endRun(); }, speed === 0 ? 200 : 900); }
      return;
    }
  }
  const autoBox = `<label class="chk"><input type="checkbox" data-a="toggleAuto" ${ex.settings.auto ? 'checked' : ''}> ${ex.repeating ? '자동 반복' : '자동 진행'}</label>`;
  if (phase === 'playing') el.innerHTML = `<span class="mute">전투 중…</span>${autoBox}`;
  else if (phase === 'done') el.innerHTML = `<button class="btn" data-a="endRun">결과 보기</button>`;
  else if (phase === 'bossAsk') el.innerHTML = `<span>다음은 <b>보스 층</b>입니다. 파티 평균 HP ${Math.round(ex.avgHpPct)}%</span><button class="btn danger" data-a="nextFloor">보스 도전</button><button class="btn ghost" data-a="retreat">귀환</button>`;
  else {
    const atEnd = !!ex.daily || !!ex.settings.raid || (!ex.repeating && ex.floor >= (regionOf(ex.settings.startFloor).floors?.[1] ?? MAX_FLOOR));
    el.innerHTML = atEnd
      ? `<span>${ex.settings.raid ? (ex.raidKilled ? '벨리알을 쓰러뜨렸다!' : '전투 종료') : ex.daily ? '보상을 챙겼다!' : `${esc(regionOf(ex.floor).name)}의 끝까지 왔다!`}</span><button class="btn" data-a="retreat">귀환</button>`
      : `<button class="btn" data-a="nextFloor">${ex.repeating ? `${localFloor(ex.floor)}층 다시` : `${localFloor(ex.floor + 1)}층으로`}</button><button class="btn ghost" data-a="retreat">귀환</button>${autoBox}`;
  }
}

function startDailyRun(id: string, stage: number) {
  const s = S!;
  const ex = G.startDaily(s, id, stage, []);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  saveGame(s);
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  playFloor();
}
function viewCardDun() {
  const s = S!;
  const left = G.cardDunLeft(s);
  const rows = (Object.keys(CARD_DUN_DIFF) as CardDunDiff[]).map((d) => { const lv = cardDunLevel(d, s.maxFloor || 0); return `<div class="trow"><b class="tf">${CARD_DUN_DIFF[d].name}</b><div class="tg"><span><b>${esc(zoneOf(lv).name)}</b> · 기준 ${lv}층 · 권장 ${fmt(floorPower(lv))}</span><span class="small mute">카드 팩 ${1 + CARD_DUN_DIFF[d].packs}개 (5층 정예 1 + 완주 ${CARD_DUN_DIFF[d].packs})</span></div><div class="row" style="grid-column:2;gap:6px"><button class="btn sm" data-a="cardDunGo" data-v="${d}" ${left <= 0 ? 'disabled' : ''}>출발</button></div></div>`; }).join('');
  return `<div class="wrap">${backBtn()}
    <h2>카드 던전</h2>
    <p class="mute">난이도를 골라 <b>10층</b>(5층 정예 · 10층 보스, 3층부터 무작위 기믹)을 돌파해요. 기준 층은 내 최고 층에 맞춰 정해져요 (쉬움 50% · 보통 80% · 어려움 100%, 최대 70층). 출전 파티로 혼자 들어가고, 전멸해도 손실은 없어요.<br>보상은 <b>신비 카드 팩</b> 위주예요. 몬스터는 골드·경험치만 줘요. <b>하루 ${CARD_DUN_LIMIT}회</b>, 입장할 때 차감 (한국 시간 오전 4시 초기화).</p>
    <div class="sum" style="margin:12px 0"><div><span class="small mute">오늘 남은 횟수</span><b>${left} / ${CARD_DUN_LIMIT}</b></div><div><span class="small mute">전투력</span><b>${fmt(G.statePower(s))}</b></div><div><span class="small mute">카드 팩</span><b>${fmt(s.cardPacks ?? 0)}</b></div></div>
    <div class="panel"><div class="tlist">${rows}</div></div>
  </div>`;
}
function startCardDunRun(diff: CardDunDiff) {
  const s = S!;
  const ex = G.startCardDun(s, diff);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  saveGame(s);
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  playFloor();
}
function startTowerRun() {
  const s = S!;
  const ex = G.startTower(s);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  saveGame(s);
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  playFloor();
}
function startRun() {
  const s = S!;
  const settings: ExpeditionSettings = { ...s.settings, potions: gatePotions };
  if (settings.targetFloor < settings.startFloor) settings.targetFloor = settings.startFloor;
  const ex = G.startExpedition(s, settings);
  if (typeof ex === 'string') { toast(ex, true); return; }
  setEX(ex);
  saveGame(s);
  gatePotions = [];
  units = {};
  screen = 'dungeon';
  render();
  drawParty();
  if (ex.settings.potions.length) logLine('sp', `물약을 마셨다: ${ex.settings.potions.map((id) => POTIONS.find((p) => p.id === id)!.name).join(', ')}`);
  playFloor();
}

/** 시즌 2 자동 사냥: 결과 화면 없이 다음 판을 이어간다 */
let huntEnding = false;
function startHuntRun(bossNow = false) {
  const s = S!;
  if (EX) return;
  G.huntState(s).on = true;
  const ex = G.startHunt(s, bossNow);
  if (typeof ex === 'string') { toast(ex, true); G.huntState(s).on = false; commit(); return; }
  EX = ex;
  saveGame(s);
  units = {};
  render();
  drawParty();
  rtStart(ex);
}
/** 시즌 2 실시간 사냥 루프: 게임 시간을 잘게 나눠 진행하고 나온 기록을 바로 연출 */
function rtStart(ex: Expedition) {
  ex.manual = MANUAL;
  ex.rtBegin();
  phase = 'playing'; gSet(true); renderDctl();
  const token = ++playToken;
  let last = performance.now(), bankAt = 0, g0 = 0, fl = ex.floor;
  const frame = (now: number) => {
    if (token !== playToken || EX !== ex || !S) return;
    const real = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
    let left = real * gRate();
    const evs: BattleEvent[] = [];
    while (left > 1e-6) { const d = Math.min(0.05, left); evs.push(...ex.rtStep(d)); left -= d; if (ex.rt!.signal === 'clear') break; }
    playRt(evs);
    if (ex.loot.gold > g0) { gainLive(ex.loot.gold - g0); g0 = ex.loot.gold; }
    if (ex.rt!.lamp) { S.lamp = (S.lamp ?? 0) + ex.rt!.lamp; ex.rt!.lamp = 0; const lb = document.querySelector('.lamp b'); if (lb) lb.textContent = fmt(S.lamp); document.querySelector('.lamp')?.classList.add('ready'); }
    const sig = ex.rt!.signal;
    if (sig === 'clear') { bankHunt(ex, true); g0 = 0; ex.rtAdvance(); }
    else if (sig === 'fail') {
      ex.rt!.signal = null;
      const h = G.huntState(S); if (h.autoBoss) { h.autoBoss = false; saveGame(S); }
      toast('보스를 넘지 못했어요 · 이 층에서 사냥하며 강해져요');
    }
    bankAt += real * gRate();
    if (bankAt > 15) { bankAt = 0; bankHunt(ex, false); g0 = 0; }
    if (fl !== ex.floor) {
      fl = ex.floor;
      const ft = document.getElementById('floorTitle');
      if (ft) ft.textContent = floorTitle(ex);
      const stage = document.getElementById('s2');
      const theme = stageTheme(ex);
      if (stage && stage.dataset.theme !== theme) {
        stage.querySelector('.s2bg')?.remove();
        stage.insertAdjacentHTML('afterbegin', stageBg(theme));
        stage.dataset.theme = theme;
      }
    }
    rtDctl(ex);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
/** 실시간 기록 연출: 내 평타·스킬은 이펙트가 닿는 순간에 피해·쓰러짐을 보여 준다 (엔진은 이미 계산 끝, 화면만 늦춤) */
let rtChain: Promise<void> = Promise.resolve();
let rtLag = 0; // 밀린 연출 수 (너무 밀리면 기다리지 않음)
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const BASIC_HIT: Record<BasicFx, number> = { warrior: 90, mob: 0, archer: 160, mage: 220, priest: 220 };
function playRt(evs: BattleEvent[]) {
  if (!evs.length) return;
  // 평타·스킬 단위로 자르기
  const segs: BattleEvent[][] = [];
  for (const e of evs) { if (e.t === 'attack' || e.t === 'skill' || !segs.length) segs.push([e]); else segs[segs.length - 1].push(e); }
  const token = playToken;
  for (const seg of segs) {
    rtLag++;
    rtChain = rtChain.then(async () => {
      try { if (token === playToken) await playSeg(seg, token); } finally { rtLag--; }
      updSkCd();
    }).catch(() => {});
  }
}
async function playSeg(seg: BattleEvent[], token: number) {
  const [h, ...rest] = seg;
  const fast = speed === 2, k = fast ? 0.6 : 1;
  applyEvent(h);
  if (speed === 0 || (h.t !== 'attack' && h.t !== 'skill')) { for (const e of rest) applyEvent(e); return; }
  const dmg = rest.filter((x): x is Extract<BattleEvent, { t: 'damage' }> => x.t === 'damage');
  const mine = units[h.actor]?.side === 'p';
  const busy = rtLag > 4; // 많이 밀렸으면 피해 표시를 지연시키지 않는다
  if (h.t === 'attack') {
    const d = dmg[0];
    if (d) {
      const kind = basicKind(h.actor);
      fxBasic(h.actor, d.to, kind, !!d.crit, fast);
      if (mine && !busy && BASIC_HIT[kind]) await wait(BASIC_HIT[kind] * k);
    }
  } else {
    const effect = skillEffectEvents(rest, h.actor);
    const p = fxSkill(h.skill, h.actor, effect.targets, { heal: effect.heal, crit: effect.crit, fast }).catch(() => {});
    if (mine && !busy && effect.hits) await Promise.race([p, wait(550 * k)]);
  }
  if (token !== playToken) return;
  const labels = h.t === 'skill' && fast ? skillDamageLabels(rest, h.actor) : undefined;
  for (const e of rest) applyEvent(e, labels?.get(e));
}
/** 층 돌파 알림: 전투 화면 위쪽에 잠깐 떠오르고 사라진다 (터치를 막지 않음) */
function floorPop(title: string, sub: string) {
  const host = document.getElementById('bstage')?.parentElement;
  if (!host) return;
  host.querySelector('.s2floorpop')?.remove();
  host.insertAdjacentHTML('beforeend', `<div class="s2floorpop" aria-live="polite"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`);
  const el = host.querySelector<HTMLElement>('.s2floorpop')!;
  window.setTimeout(() => el.remove(), 3200);
}
/** 사냥 정산: 모인 전리품·경험치를 바로 넣고 이어간다 (층을 깼으면 최고 층도) */
function bankHunt(ex: Expedition, clear: boolean) {
  const s = S!;
  const tier = ex.settings.tier ?? 0;
  const before = G.tierBest(s, tier);
  const opensBefore = TIERS.map((_, t) => G.tierOpen(s, t));
  const killsBefore = s.cnt?.huntKill ?? 0;
  const sum = G.finishExpedition(s, ex);
  const kills = s.cnt?.huntKill ?? 0;
  if (Cloud.S2TEST && Math.floor(kills / 100) > Math.floor(killsBefore / 100)) {
    Cloud.logEvent('huntFarm', `${ex.floor}층 · 누적 처치 ${kills} · 누적 사냥 골드 ${s.cnt?.goldEarn ?? 0}`);
  }
  if (Cloud.S2TEST && sum.levelUps.length) {
    Cloud.logEvent('huntLevel', `Lv.${sum.levelUps.at(-1)!.to} · ${ex.floor}층`);
  }
  ex.rtResetLoot();
  liveGold = 0;
  ex.rtRefresh(ex.chars, G.petPartyMods(s));
  if (sum.levelUps.length) toast(`🎉 레벨 업! Lv.${sum.levelUps[sum.levelUps.length - 1].to}`);
  const after = G.tierBest(s, tier);
  if (clear && after > before) {
    const fr = sum.floorReward, books = (fr?.skillBooks ?? 0) + (sum.books ?? 0);
    const opened = TIERS.map((d, t) => (!opensBefore[t] && G.tierOpen(s, t) ? `${d.name} 단계가 열렸어요` : '')).filter(Boolean);
    const parts = [...opened, fr?.gold ? `골드 ${fmt(fr.gold)}` : '', books ? `스킬 소환권 ${books}장` : '', fr && supplyRewardText({ ...fr, gold: 0, skillBooks: 0 })].filter(Boolean);
    floorPop(`${tier ? tierLabel(tier, after) : floorName(after)} 돌파!`, parts.join(' · '));
    if (Cloud.S2TEST) Cloud.logEvent('huntProgress', `${tier ? tierLabel(tier, after) : `${after}층`} · Lv.${G.hero(s)?.level ?? 0} · 전투력 ${G.statePower(s)} · 누적 처치 ${s.cnt?.huntKill ?? 0}`);
  }
  saveGame(s); achCheck();
  softRender();
}
const huntLocation = (tier: number, floor: number) => `${tierLabel(tier, floor)} · ${regionOf(floor).name}`;

/** 위 조작줄 (실시간 사냥) */
let rtKey = '';
function rtDctl(ex: Expedition) {
  const el = document.getElementById('dctl'); const rt = ex.rt;
  if (!el || !rt || !S) return;
  const h = G.huntState(S);
  const farm = !!ex.settings.huntFarm;
  const tier = ex.settings.tier ?? 0;
  const floor = huntLocation(tier, ex.floor);
  const remaining = Math.max(0, Math.ceil(rt.until - rt.t));
  const mapBtn = '<button class="bossbtn tierbtn" data-a="huntMap" aria-label="사냥 지도 열기"><i>지도</i><small>난이도</small></button>';
  const state = rt.phase === 'dead' ? '부활 중' : farm ? '자동 사냥 · 반복'
    : rt.phase === 'boss' ? `보스 전투 · ${remaining}초` : `자동 사냥 · ${rt.kills}/${RT.kills}`;
  const pct = farm || rt.phase === 'dead' ? 0 : rt.phase === 'boss'
    ? Math.max(0, (rt.until - rt.t) / RT.bossTime) * 100 : (rt.kills / RT.kills) * 100;
  const key = `${floor}|${state}|${Math.round(pct)}|${h.autoBoss}|${mapBtn}`;
  if (key === rtKey && el.childElementCount) return;
  rtKey = key;
  el.classList.add('hunt', 'rtc');
  el.innerHTML = `<div class="stmid"><b>${esc(floor)}</b><small>${state}</small>
    ${farm || rt.phase === 'dead' ? '' : `<span class="rtbar ${rt.phase === 'boss' ? 'boss' : ''}"><i style="width:${Math.min(100, pct)}%"></i></span>`}</div>
    <button class="bossbtn ${h.autoBoss ? 'on' : ''}" data-a="huntAutoBoss" aria-pressed="${h.autoBoss}" title="보스 자동 도전 ${h.autoBoss ? '켜짐' : '꺼짐'}"><i>보스</i><small>${h.autoBoss ? '자동' : '끔'}</small></button>${mapBtn}`;
}

function endRun() {
  if (!EX || !S) return;
  if (EX.settings.multi) { finishMulti(); return; }
  if (EX.settings.duel) { finishDuel(); return; }
  playToken++;
  if (EX.settings.raid?.personalDay) {
    EX = null;
    gSet(false);
    screen = 'weekly';
    commit();
    return;
  }
  const ex0 = EX;
  summary = G.finishExpedition(S, EX);
  liveGold = 0;
  gSet(false);
  // 끝의 |f=층|s=종료 이유|p=전투력 은 밸런스 통계용 (관리자 「밸런스 통계」 탭에서 읽음)
  if (CLOUD) Cloud.logEvent(ex0.settings.raid?.personalDay ? 'weeklyBoss' : ex0.settings.tower ? 'tower' : ex0.settings.raid ? 'raid' : ex0.settings.daily ? 'daily' : 'run', `${summary.reason} · ${summary.daily ?? floorName(ex0.floor)} · 골드 ${summary.gold} |f=${ex0.floor}|s=${ex0.stopReason ?? 'manual'}|p=${Math.round(G.statePower(S))}`);
  EX = null;
  if (ex0.settings.hunt) {
    G.afterHunt(S, ex0.stopReason ?? null, ex0.repeating, ex0.floorsCleared);
    const got = [summary.gold ? `골드 +${fmt(summary.gold)}` : '', summary.exp ? `경험치 +${fmt(summary.exp)}` : '', summary.equips.length ? `장비 ${summary.equips.length}개` : ''].filter(Boolean).join(' · ');
    if (G.huntState(S).on) {
      toast(`${summary.newMaxFloor ? '🎉 최고 기록 갱신! ' : ''}${got || '사냥 한 바퀴'}`);
      saveGame(S); achCheck();
      softRender();
      return;
    }
  }
  lootOpen = false;
  if (Cloud.S2TEST) { screen = 'town'; modal = { kind: 'result' }; commit(); return; }
  screen = 'result';
  commit();
}

let runEnding = false;
/** 시즌 2 던전 결과 창: 얻은 것만 보여주고 다시 도전 / 나가기 */
function viewResultModal() {
  const r = summary!;
  const s = S!;
  const got: [string, string][] = ([
    ['골드', r.gold ? `+${fmt(r.gold)}` : ''], ['경험치', r.exp ? `+${fmt(r.exp)}` : ''], ['스킬 책', r.books ? `+${r.books}` : ''],
    ['강화석', r.stones ? `+${r.stones}` : ''], ['축복 주문서', r.blessings ? `+${r.blessings}` : ''], ['제련석', r.refineStones ? `+${r.refineStones}` : ''],
    ['석관', r.coffins ? `+${r.coffins}` : ''], ['유물 뽑기권', r.relics ? `+${r.relics}` : ''], ['군단장의 핵', r.cores ? `+${r.cores}` : ''], ['고대 룬석', r.runes ? `+${r.runes}` : ''],
    ['신화의 정수', r.ess ? `+${r.ess}` : ''], ['장비', r.equips.length ? `${r.equips.length}개` : ''],
  ] as [string, string][]).filter(([, v]) => v);
  const top = r.equips.filter((e) => e.rarity >= 4).sort((a, b) => b.rarity - a.rarity).slice(0, 3);
  const ref = r.dailyRef;
  const left = ref ? G.dailyLeft(s, ref.id) : 0;
  const won = ref ? ref.won : !/전멸|후퇴|패배/.test(r.reason);
  const title = ref ? `${esc(r.daily ?? '')} ${won ? '클리어' : '실패'}` : esc(r.reason);
  const retry = ref ? (left ? `<button class="btn" data-a="resultRetry" data-id="${ref.id}" data-v="${ref.stage}">다시 도전 <small>(남은 ${left}회)</small></button>` : '')
    : r.towerLines ? '<button class="btn" data-a="resultRetry" data-v="tower">다시 도전</button>' : '';
  return `<div class="modal" data-a="closeModal"><div class="mbox dresm" role="dialog" aria-modal="true" aria-label="던전 결과" data-stop>
    <h2 class="dres-t ${won ? 'win' : 'lose'}">${title}</h2>
    ${r.towerLines || r.raidLines ? `<div class="small">${(r.towerLines ?? r.raidLines ?? []).map((l) => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
    ${got.length ? `<div class="sum">${got.map(([k, v]) => `<div><span class="small mute">${k}</span><b>${v}</b></div>`).join('')}</div>` : '<p class="mute">얻은 것이 없어요.</p>'}
    ${top.length ? `<div class="dres-eq">${top.map((e) => `<div class="item"><div>${equipLine(e)}</div></div>`).join('')}</div>` : ''}
    ${r.levelUps.length ? `<p class="small">레벨 업 · ${r.levelUps.map((l) => `${esc(l.name)} Lv.${l.to}`).join(' · ')}</p>` : ''}
    <div class="row dres-b">${retry}<button class="btn ${retry ? 'ghost' : ''}" data-a="closeModal">나가기</button></div>
  </div></div>`;
}

function viewResult() {
  const r = summary!;
  return `<div class="wrap" style="max-width:760px">
    <h2 style="margin-top:24px">${esc(r.reason)}</h2>
    <p class="mute">${r.daily ? esc(r.daily) : r.repeat ? `${floorName(r.floor)} ${r.runs}회 반복` : `${floorName(r.floor)}까지 진행`}${r.newMaxFloor ? ' · 최고 기록 갱신!' : ''}${r.reason.startsWith('파티 전멸') ? (r.insured ? ' · 보험 덕분에 잃은 건 없다.' : ' · 골드·장비는 절반만 건졌다.') : ''} · 마을에 돌아와 모두 회복했다</p>
    ${r.towerLines ? `<div class="panel raidres">${r.towerLines.map((l) => `<div>${esc(l)}</div>`).join('')}<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-a="towerGo">다시 도전</button><button class="btn ghost sm" data-a="go" data-to="tower">무한 탑으로</button></div></div>` : ''}
    ${r.raidLines ? `<div class="panel raidres">${r.raidLines.map((l) => `<div>${esc(l)}</div>`).join('')}<button class="btn ghost sm" data-a="go" data-to="raid" style="margin-top:8px">레이드로 돌아가기</button></div>` : ''}
    <div class="sum" style="margin:14px 0;${r.raidLines || r.towerLines ? 'display:none' : ''}">
      <div><span class="small mute">골드</span><b style="color:var(--gold)">+${fmt(r.gold)}</b></div>
      <div><span class="small mute">경험치</span><b>+${fmt(r.exp)}</b></div>
      <div><span class="small mute">강화석</span><b>+${r.stones}</b></div>
      <div><span class="small mute">축복 주문서</span><b>+${r.blessings}</b></div>
      <div><span class="small mute">제련석</span><b>+${r.refineStones ?? 0}</b></div>
      ${r.books ? `<div><span class="small mute">스킬 책</span><b>+${r.books}</b></div>` : ''}
      ${r.coffins ? `<div><span class="small mute">석관</span><b>+${r.coffins}</b></div>` : ''}
      ${r.relics ? `<div><span class="small mute">유물 뽑기권</span><b>+${r.relics}</b></div>` : ''}
      ${r.cores ? `<div><span class="small mute">군단장의 핵</span><b>+${r.cores}</b></div>` : ''}
      ${r.runes ? `<div><span class="small mute">고대 룬석</span><b>+${r.runes}</b></div>` : ''}
      ${r.ess ? `<div><span class="small mute">신화의 정수</span><b style="color:#c8a8ff">+${r.ess}</b></div>` : ''}
      ${r.goblins ? `<div><span class="small mute">보물 고블린</span><b style="color:var(--gold)">💰 ${r.goblins}마리</b></div>` : ''}
      ${(r as { cardPacks?: number }).cardPacks ? `<div><span class="small mute">신비 카드 팩</span><b style="color:var(--gold)">+${(r as { cardPacks?: number }).cardPacks}</b></div>` : ''}
    </div>
    ${r.levelUps.length ? `<div class="panel"><h3>레벨 업</h3><p>${r.levelUps.map((l) => `${esc(l.name)} Lv.${l.to}`).join(' · ')}</p></div>` : ''}
    ${lootSection(r)}
    ${r.report ? reportPanel(r) : ''}
    ${r.dailyRef ? dailyResultPanel(r.dailyRef) : ''}
    <div class="row" style="margin-top:18px"><button class="btn ${r.dailyRef ? 'ghost' : ''}" data-a="go" data-to="town">마을로</button></div>
  </div>`;
}

const fmtK = (n: number) => (n >= 1e8 ? `${(n / 1e8).toFixed(1)}억` : n >= 1e5 ? `${Math.round(n / 1e4).toLocaleString('ko-KR')}만` : fmt(Math.round(n)));
function reportPanel(r: G.ExpeditionSummary) {
  const rep = r.report!;
  const ms = rep.members;
  const maxD = Math.max(1, ...ms.map((m) => m.dealt)), maxT = Math.max(1, ...ms.map((m) => m.taken));
  const chars = Object.fromEntries((S?.roster ?? []).map((c) => [c.uid, c]));
  const rows = ms.map((m) => {
    const c = chars[m.id];
    const magP = m.taken ? Math.round((m.takenMag / m.taken) * 100) : 0;
    return `<tr><td class="rn">${c ? `<span class="ico">${avatar(c, 22)}</span>` : ''}${esc(m.name)}${m.deaths ? ` <span class="dead">💀${m.deaths > 1 ? m.deaths : ''}</span>` : ''}</td>
      <td><div class="rbar"><i style="width:${(m.dealt / maxD) * 100}%"></i></div>${fmtK(m.dealt)}</td>
      <td><div class="rbar t"><i style="width:${(m.taken / maxT) * 100}%"></i></div>${fmtK(m.taken)}${m.taken ? ` <span class="small mute">마법 ${magP}%</span>` : ''}</td>
      <td>${fmtK(m.healed + m.shielded)}</td></tr>`;
  }).join('');
  const hit = Object.entries(rep.hitters).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const totT = Object.values(rep.hitters).reduce((a, b) => a + b, 0) || 1;
  const diag = r.diag ?? [];
  return `<details class="panel report" ${r.lost ? 'open' : ''}><summary><h3>전투 리포트</h3><span class="small mute">${rep.fights.length}번 싸움 · ${r.lost ? '패배 분석 포함' : '단원별 기록'}</span></summary>
    <div class="rtbl"><table><thead><tr><th>캐릭터</th><th>준 피해</th><th>받은 피해</th><th>회복</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${hit.length ? `<p class="small" style="margin:10px 0 4px"><b>가장 아팠던 공격</b></p><ol class="hitlist">${hit.map(([k, v]) => `<li>${esc(k)} <span class="mute">${fmtK(v)} (${Math.round((v / totT) * 100)}%)</span></li>`).join('')}</ol>` : ''}
    ${diag.length ? `<div class="diag ${r.lost ? 'bad' : ''}"><b>${r.lost ? '패배 분석' : '개선 팁'}</b><ul>${diag.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : r.lost ? '' : ''}
  </details>`;
}

function dailyResultPanel(ref: { id: string; stage: number; won: boolean }) {
  const s = S!;
  const d = DAILY_BY_ID[ref.id];
  const left = G.dailyLeft(s, d.id);
  const cleared = G.dailyState(s).cleared[d.id] ?? 0;
  const next = ref.stage + 1;
  const nextOpen = next <= DAILY_STAGES && G.stageOpen(s, d, next);
  const canSweep = cleared >= ref.stage;
  return `<div class="panel dres">
    <div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(d.name)}</h3><span class="tag ${left ? '' : 'mute'}">오늘 남은 입장 ${left}/${DAILY_LIMIT}</span></div>
    ${ref.won && canSweep ? `<p class="small" style="margin:6px 0 0;color:var(--ok)">✔ ${ref.stage}단계 <b>소탕 가능</b> — 이제 전투 없이 바로 보상을 받을 수 있어요</p>` : ''}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
      ${canSweep ? `<button class="btn" data-a="dailySweep" data-id="${d.id}" data-v="${ref.stage}" ${left ? '' : 'disabled'}>${ref.stage}단계 소탕</button>` : ''}
      <button class="btn ${canSweep ? 'ghost' : ''}" data-a="dailyGo" data-id="${d.id}" data-v="${ref.stage}" ${left ? '' : 'disabled'}>${ref.stage}단계 다시 도전</button>
      ${ref.won && nextOpen ? `<button class="btn ghost" data-a="dailyGo" data-id="${d.id}" data-v="${next}" ${left ? '' : 'disabled'}>${next}단계 도전</button>` : ''}
      <button class="btn ghost" data-a="go" data-to="daily">일일 던전 목록</button>
    </div>
    ${left ? '' : '<p class="small mute" style="margin:6px 0 0">오늘 입장 횟수를 다 썼어요 (오전 4시 초기화)</p>'}
  </div>`;
}

// ───────── 모달 ─────────
let confirmJobReset: string | null = null;
let CHAR_TAB: 'equip' | 'skill' | 'trait' | 'cos' = 'equip';
let skillSel: number | null = null;
let charSlot: EquipSlot | null = null;
let skillPulls: G.SkillPull[] = [];
let skillCollectionKind: 'active' | 'passive' = 'active';
let showUnownedSkills = false;

function viewSkillCollection(s: G.GameState, c: Character) {
  const owned = c.skillCopies ?? {};
  const uid = esc(c.uid);
  const pool = G.skillCatalog(c);
  const unlocked = skillSlotLimit(c);
  const activeSlots = activeSkillSlots(c);
  const chosen = Math.min(skillSel ?? 0, Math.min(unlocked - 1, activeSlots.length));
  const equipped = new Set(activeSlots.map((slot) => slot.skillId));
  const canUpgrade = pool.some(({ id }) => G.skillCardReady(c, id) && G.canLevelSkill(s, c, id));
  const slots = SKILL_SLOT_LEVELS.map((level, index) => {
    if (index >= unlocked) return `<button class="skill-portrait slot-placeholder" disabled aria-label="${index + 1}번 칸 · 레벨 ${level} 해금"><span aria-hidden="true">🔒</span><small>Lv.${level} 해금</small></button>`;
    const skillId = activeSlots[index]?.skillId;
    const enabled = index <= activeSlots.length;
    return `<button class="skill-portrait ${chosen === index ? 'on' : ''} ${skillId ? '' : 'slot-placeholder'}" data-a="skillSel" data-i="${index}" ${enabled ? '' : 'disabled'} aria-pressed="${chosen === index}" aria-label="${index + 1}번 칸 ${skillId ? esc(SKILLS[skillId].name) : '비어 있음'}">${skillId ? `${skillIcon(skillId)}<small>Lv.${c.skillLv?.[skillId] ?? 1}</small>` : '<span aria-hidden="true">＋</span><small>빈 칸</small>'}</button>`;
  }).join('');
  const selId = activeSlots[chosen]?.skillId;
  const selInfo = selId && SKILLS[selId] ? `<p class="skill-sel-desc"><b>${esc(SKILLS[selId].name)}</b> <span class="small mute">Lv.${c.skillLv?.[selId] ?? 1}</span><br><span class="small">${esc(describeSkill(SKILLS[selId]))}</span></p>`
    : `<p class="skill-sel-desc small mute">${chosen + 1}번 칸이 비어 있어요. 아래에서 스킬을 골라 장착하세요.</p>`;
  const job = JOBS[c.jobId];
  const collection = pool.filter(({ kind, id }) => kind === skillCollectionKind && (showUnownedSkills || owned[id] !== undefined));
  const cards = collection.map((card) => {
    const { id, level, grade, kind } = card;
    const copies = owned[id];
    const lv = c.skillLv?.[id] ?? 1;
    const cost = G.skillLvCost(lv, grade);
    const active = equipped.has(id);
    const ready = G.skillCardReady(c, id);
    const effect = card.kind === 'passive' ? `${card.label} ${card.value > 0 ? '+' : ''}${Number(passiveCardValue(card.value, lv).toFixed(2))}%` : describeSkill(SKILLS[id]);
    return `<article class="skill-card r${grade}b ${ready ? '' : 'locked'} ${active ? 'equipped' : ''}" title="${esc(effect)}">
      <div class="skill-card-art">${skillIcon(id)}<span class="small g${grade}">${PET_GRADE_NAME[grade]}${copies !== undefined ? ` · Lv.${lv}` : ''}</span></div>
      <b>${esc(card.name)}</b>
      <small class="skdesc">${esc(effect)}</small>
      <small class="mute">${job.tier < card.tier ? `${card.tier}차 전직 후 사용` : level > c.level ? `Lv.${level}부터 사용` : copies === undefined ? '미보유' : lv >= G.SKILL_LV_MAX ? '최대 레벨' : `중복 ${fmt(copies)}/${cost}장`}</small>
      ${ready ? `<div class="skill-card-buttons"><button class="btn sm" data-a="skillLv" data-uid="${uid}" data-v="${esc(id)}" ${G.canLevelSkill(s, c, id) ? '' : 'disabled'}>강화</button>
        ${kind === 'passive' ? '<span class="small mute">상시 적용</span>' : active ? '<span class="small mute">장착 중</span>' : `<button class="btn ghost sm" data-a="skillEquip" data-uid="${uid}" data-v="${esc(id)}" data-i="${chosen}">장착</button>`}</div>` : ''}
    </article>`;
  }).join('');
  return `<div class="skill-altar-head"><b>스킬 관리</b><button class="btn sm" data-a="go" data-to="skillSummon">스킬 소환 · ${fmt(s.skillBooks ?? 0)}권</button></div>
  <section class="skill-equipped"><h3>장착 스킬 ${activeSlots.length}/${unlocked} <span class="small mute">· 해금 ${unlocked}/${SKILL_SLOTS}칸</span></h3><div class="skill-portraits">${slots}</div>${selInfo}</section>
  <section><div class="skill-altar-head"><h3>스킬 보관함</h3><button class="btn sm ghost" data-a="skillLevelAll" data-uid="${uid}" ${canUpgrade ? '' : 'disabled'}>일괄 강화</button></div>
    <div class="tabs skill-kind-tabs" role="group" aria-label="스킬 종류">${(['active', 'passive'] as const).map((kind) => `<button class="${skillCollectionKind === kind ? 'on' : ''}" data-a="skillCollectionKind" data-v="${kind}" aria-pressed="${skillCollectionKind === kind}">${kind === 'active' ? '액티브' : '패시브'} ${pool.filter((card) => card.kind === kind && (showUnownedSkills || owned[card.id] !== undefined)).length}</button>`).join('')}</div>
    ${skillCollectionKind === 'passive' ? '<p class="small mute">습득하고 사용 조건을 충족하면 자동으로 적용돼요.</p>' : ''}
    <button class="btn ghost sm" data-a="showUnownedSkills" aria-pressed="${showUnownedSkills}">${showUnownedSkills ? '보유 카드만 보기' : '미보유 카드도 보기'}</button>
    <div class="skill-collection">${cards || '<p class="small mute">보유한 카드가 없어요.</p>'}</div></section>`;
}

function viewSummonHub(s: G.GameState) {
  const petUnlocked = G.supplyQuestsUnlocked(s);
  return `<div class="wrap summon-hub">${backBtn()}<h2>뽑기</h2>
    <div class="summon-options">
      <button class="panel summon-option" data-a="go" data-to="skillSummon">
        ${uiIco('skill')}<span><b>스킬 뽑기 · Lv.${G.summonLevel(s, 'skill').level}</b><small>스킬 소환권 ${fmt(s.skillBooks ?? 0)}권</small></span><span aria-hidden="true">›</span>
      </button>
      <button class="panel summon-option" data-a="go" data-to="pets" ${petUnlocked ? '' : 'disabled'}>
        ${itemSprite('egg', { size: 28 })}<span><b>펫 뽑기 · Lv.${G.summonLevel(s, 'pet').level}</b><small>${petUnlocked ? `펫 소환권 ${fmt(s.petTickets ?? 0)}장` : '초반 가이드 완료 후 개방'}</small></span><span aria-hidden="true">${petUnlocked ? '›' : ''}</span>
      </button>
      <button class="panel summon-option ${G.relicsOpen(s) ? '' : 'summon-locked'}" data-a="go" data-to="relics" ${G.relicsOpen(s) ? '' : 'disabled'}>
        ${uiIco('coffin')}<span><b>유물 뽑기</b><small>${G.relicsOpen(s) ? `유물 뽑기권 ${fmt(G.ticketHave(s, 'relic'))}장 · 보유 ${Object.keys(s.relics ?? {}).length}/${RELICS.length}종` : '성장 스탯 6종 Lv.600 달성 시 개방'}</small></span><span aria-hidden="true">${G.relicsOpen(s) ? '›' : ''}</span>
      </button>
    </div>
  </div>`;
}

/** 뽑기권이 모자라면 다이아로 채울지 묻는 중인 뽑기 */
let gemAsk: { kind: G.TicketKind; n: number } | null = null;
/** 1회·10회 뽑기 버튼. 뽑기권 + 다이아로 채울 수 있으면 누를 수 있다. */
function drawBtns(s: G.GameState, kind: G.TicketKind, attrs: (n: number) => string, verb: string) {
  return [1, 10].map((n) => {
    const t = G.ticketShort(s, kind, n);
    return `<button class="btn sm" ${attrs(n)} ${t.ok ? '' : 'disabled'}>${n}회 ${verb} <small>${t.short ? `${n - t.short}장 + 다이아 ${fmt(t.gems)}` : `${n}장`}</small></button>`;
  }).join('');
}
function gemAskRow(s: G.GameState, kind: G.TicketKind, attrs: (n: number) => string) {
  if (!gemAsk || gemAsk.kind !== kind) return '';
  const t = G.ticketShort(s, kind, gemAsk.n);
  if (!t.short) return '';
  return `<div class="row gem-ask" role="alert" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="small">${G.TICKET_NAME[kind]}이 ${t.short}장 모자라요. 다이아 ${fmt(t.gems)}으로 채워서 뽑을까요?</span><button class="btn sm" ${attrs(gemAsk.n)} data-gems="1" ${t.ok ? '' : 'disabled'}>다이아 ${fmt(t.gems)} 쓰고 뽑기</button><button class="btn ghost sm" data-a="gemAskNo">취소</button></div>`;
}
/** 모자라면 먼저 묻고 true. 확인(data-gems)이면 false로 넘어가 다이아로 채운다. */
function askGems(s: G.GameState, kind: G.TicketKind, n: number, confirmed: boolean) {
  const t = G.ticketShort(s, kind, n);
  if (!t.short || confirmed) { gemAsk = null; return false; }
  gemAsk = { kind, n };
  render();
  return true;
}

let relicPulls: G.RelicPull[] = [];
function viewRelics(s: G.GameState) {
  const open = G.relicsOpen(s);
  const own = s.relics ?? {};
  const total = RELICS.reduce((a, r) => a + (own[r.id] ?? 0), 0);
  const cards = RELICS.map((r) => {
    const lv = own[r.id] ?? 0;
    return `<div class="relic r${r.grade}b ${lv ? '' : 'relic-off'}"><div class="row"><b class="g${r.grade}">${esc(r.name)}</b><span class="small">${lv ? `Lv.${lv}${lv >= RELIC_MAX_LV ? ' 최대' : ''}` : '미보유'}</span></div>
      <div class="small mute">${PET_GRADE_NAME[r.grade]} · ${esc(r.desc)}</div><div class="small">${relicEffectText(r, Math.max(1, lv))}${lv ? '' : ' (Lv.1)'}</div></div>`;
  }).join('');
  return `<div class="wrap"><div class="row" style="gap:6px"><button class="btn ghost sm" data-a="go" data-to="summon">← 뽑기</button></div><section class="panel" aria-label="유물">
    <div class="skill-altar-head"><h3>유물</h3><span class="tag">유물 뽑기권 ${fmt(G.ticketHave(s, 'relic'))}장 · 다이아 ${fmt(s.gems ?? 0)}</span></div>
    ${open ? `<p class="small mute">유물 뽑기권 1장에 1번 뽑아요. 뽑기권은 일일 던전 「유물의 성소」에서 얻어요. 가진 유물은 모두 출전 파티 전원에게 효과를 줘요. 같은 유물이 또 나오면 레벨이 올라요 (최대 Lv.${RELIC_MAX_LV}). 최대 레벨 유물이 또 나오면 다이아 ${RELIC_REFUND_GEMS}을 돌려받아요.</p>
    <div class="skill-draw-actions">${drawBtns(s, 'relic', (n) => `data-a="relicDraw" data-v="${n}"`, '뽑기')}</div>${gemAskRow(s, 'relic', (n) => `data-a="relicDraw" data-v="${n}"`)}
    <details><summary class="small mute">뽑기 확률</summary><p class="small mute">${([1, 2, 3, 4, 5] as const).map((g) => `${PET_GRADE_NAME[g]} ${RELIC_ODDS[g]}%`).join(' · ')}. 같은 등급 안에서는 똑같은 확률이에요.</p></details>
    ${relicPulls.length ? `<div class="skill-pulls" role="status" aria-label="뽑기 결과">${relicPulls.map((p) => { const r = RELIC_BY_ID[p.id]; return `<span class="r${r.grade}b"><b class="g${r.grade}">${esc(r.name)}</b><small>${p.refund ? `최대 · 다이아 +${fmt(p.refund)}` : p.isNew ? '신규' : `Lv.${p.lv}`}</small></span>`; }).join('')}</div>` : ''}`
    : `<p class="small mute">성장 스탯 6종을 모두 Lv.${GROWTH_MAX}까지 올리면 열려요.</p>`}
    <div class="row"><b class="small">도감 ${Object.keys(own).length}/${RELICS.length}종 · 레벨 합 ${total}</b></div>
    <div class="relic-grid">${cards}</div>
  </section></div>`;
}

function viewSkillSummon(s: G.GameState, c: Character) {
  const uid = esc(c.uid);
  const owned = c.skillCopies ?? {};
  const pool = G.skillDrawPool(c);
  const fresh = pool.some(({ id }) => owned[id] === undefined);
  const untilNew = G.SKILL_DRAW_PITY - (c.skillDrawStreak ?? 0);
  const untilLegend = LEGEND_DRAW_LIMIT - (c.skillLegendMisses ?? 0);
  const books = s.skillBooks ?? 0;
  return `<div class="wrap"><div class="row" style="gap:6px"><button class="btn ghost sm" data-a="go" data-to="summon">← 뽑기</button><button class="btn ghost sm" data-a="go" data-to="skills">스킬 관리</button></div><section class="panel skill-altar" aria-label="스킬 소환">
    <div class="skill-altar-head"><h3>스킬 소환</h3><span class="tag">${uiIco('book', 's')} ${fmt(books)}권 · 다이아 ${fmt(s.gems ?? 0)}</span></div>
    <div class="skill-altar-head"><span class="small mute">소환 가능 ${pool.length}종</span><button class="btn ghost sm" data-a="go" data-to="skillCodex">스킬 도감</button></div>
    ${summonLevelMeter(s, 'skill')}
    ${legendMeter(untilLegend)}
    <div class="skill-draw-actions">${drawBtns(s, 'skill', (n) => `data-a="skillDraw" data-uid="${uid}" data-v="${n}"`, '소환')}</div>${gemAskRow(s, 'skill', (n) => `data-a="skillDraw" data-uid="${uid}" data-v="${n}"`)}
    <p class="small mute">현재 전직 차수와 레벨에서 바로 사용할 수 있는 액티브·패시브를 소환해요.${fresh ? ` 새 카드 보호 ${untilNew}회 남음.` : ''}</p>
    <details><summary class="small mute">소환 확률과 확정 규칙</summary><p class="small mute">${SKILL_GRADES.map((grade) => `${PET_GRADE_NAME[grade]} ${SKILL_CARD_ODDS[grade]}%`).join(' · ')}. 전설이 나오면 전설 천장이 초기화돼요. 전설 확정이 우선하며, 새 카드 확정에서는 미보유 등급의 가중치를 다시 계산해요. 뽑힌 등급을 모두 최대 강화했다면 강화석으로 받아요.</p></details>
    ${skillPulls.length ? `<div class="skill-pulls" role="status" aria-label="소환 결과">${skillPulls.map((pull) => {
      const card = SKILL_CARD_BY_ID[pull.id];
      return `<span class="r${card.grade}b">${skillIcon(card.id)}<b>${esc(card.name)}</b><small>${pull.learned ? '신규' : ''}${pull.copies ? ` ${pull.copies}장` : ''}${pull.stones ? ` 강화석 ${pull.stones}` : ''}</small></span>`;
    }).join('')}</div>` : ''}
  </section>
  </div>`;
}

function viewSkillCodex(c: Character) {
  const pool = G.skillCatalog(c);
  const owned = c.skillCopies ?? {};
  return `<div class="wrap"><div class="row" style="gap:6px"><button class="btn ghost sm" data-a="go" data-to="skillSummon">← 스킬 소환</button></div>
    <h2>스킬 도감 <span class="small mute">보유 ${pool.filter(({ id }) => owned[id] !== undefined).length}/${pool.length}종</span></h2>
    <p class="small mute">강화에는 같은 카드가 필요해요. Lv.1 → 10 누적 비용은 ${SKILL_GRADES.map((grade) => `${PET_GRADE_NAME[grade]} ${Array.from({ length: G.SKILL_LV_MAX - 1 }, (_, i) => G.skillLvCost(i + 1, grade)).reduce((total, cost) => total + cost, 0)}장`).join(' · ')}이에요.</p>
    ${(['active', 'passive'] as const).map((kind) => {
      const cards = pool.filter((card) => card.kind === kind);
      return `<details class="panel" ${kind === 'active' ? 'open' : ''}>
        <summary>${kind === 'active' ? '액티브' : '패시브'} ${cards.length}종</summary>
        <div class="skill-collection">${cards.map((card) => {
          const copies = owned[card.id];
          const lv = c.skillLv?.[card.id] ?? 1;
          const effect = card.kind === 'passive' ? `${card.label} ${card.value > 0 ? '+' : ''}${Number(passiveCardValue(card.value, lv).toFixed(2))}%` : describeSkill(SKILLS[card.id]);
          return `<article class="skill-card r${card.grade}b">
            <div class="skill-card-art">${skillIcon(card.id)}<span class="small g${card.grade}">${PET_GRADE_NAME[card.grade]}</span></div>
            <b>${esc(card.name)}</b><small>${esc(effect)}</small>
            <small class="mute">${copies === undefined ? '미보유' : lv >= G.SKILL_LV_MAX ? '최대 레벨' : `Lv.${lv} · 중복 ${fmt(copies)}/${G.skillLvCost(lv, card.grade)}장`}</small>
            <small class="mute">사용 조건 · ${card.tier > 1 ? `${card.tier}차 전직 · ` : ''}Lv.${card.level}</small>
          </article>`;
        }).join('')}</div>
      </details>`;
    }).join('')}
  </div>`;
}

function summonLevelMeter(s: G.GameState, kind: 'skill' | 'pet') {
  const { level, progress, goal } = G.summonLevel(s, kind);
  return `<div class="legend-meter summon-level"><b>뽑기 Lv.${level}</b>
    ${goal ? `<progress max="${goal}" value="${progress}" aria-label="다음 뽑기 레벨까지 진행도"></progress><span class="small">${fmt(progress)}/${fmt(goal)}회</span>` : '<span class="small">최대 레벨</span>'}
  </div>`;
}

function legendMeter(remaining: number) {
  return `<div class="legend-meter"><b>전설 확정까지 ${remaining}회</b><progress max="${LEGEND_DRAW_LIMIT}" value="${LEGEND_DRAW_LIMIT - remaining}" aria-label="전설 소환까지 진행도"></progress></div>`;
}

const JOB_EMBLEM = (c: Character) => ({ warrior: '⚔️', mage: '🔮', archer: '🏹', priest: '✨' } as Record<string, string>)[JOBS[c.jobId].base] ?? '';
function viewCharModal(uid: string, as: 'modal' | 'hero' | 'skills' = 'modal') {
  const s = S!;
  const charTab = as === 'skills' ? 'skill' : as === 'hero' && CHAR_TAB === 'skill' ? 'equip' : CHAR_TAB;
  const c = G.byUid(s, uid);
  if (!c) return '';
  const { stats, extra } = finalStats(c);
  const merc = c.mercId ? MERC_BY_ID[c.mercId] : null;
  const inParty = s.party.includes(c.uid);
  const kindTag = (id: string) => { const k = S2_SKILLS[id]?.kind; return k ? `<span class="tag">${SKILL_KIND_NAME[k]}</span>` : ''; };
  const cdTxt = (id: string) => (SKILLS[id].cd ? `쿨타임 ${cdSec(SKILLS[id]?.cd)}초` : `MP ${SKILLS[id].mp}`);
  const lvOf = (id: string) => c.skillLv?.[id] ?? 1;
  const lvBtn = (id: string) => lvOf(id) >= G.SKILL_LV_MAX ? '<span class="small mute">최대</span>' : `<button class="btn ghost sm" data-a="skillLv" data-uid="${esc(uid)}" data-v="${esc(id)}" ${(s.skillBooks ?? 0) < G.skillLvCost(lvOf(id)) ? 'disabled' : ''} title="스킬 책 ${G.skillLvCost(lvOf(id))}권 · 위력 +8%">📘${G.skillLvCost(lvOf(id))}</button>`;
  /** 스킬 위력 요약 (레벨 반영): 피해 배율·회복·보호막 */
  const skPow = (id: string, lv: number) => {
    const m = 1 + (lv - 1) * SKILL_LV_STEP;
    return SKILLS[id].effects.map((e) => e.type === 'damage' ? `피해 ${Math.round(e.power * m * 100)}%${(e.hits ?? 1) > 1 ? `×${e.hits}` : ''}${e.target === 'all' ? ' (전체)' : ''}`
      : e.type === 'heal' ? `회복 HP ${Math.round(e.pctMaxHp * m)}%` : e.type === 'shield' ? `보호막 HP ${Math.round(e.pctMaxHp * m)}%` : '').filter(Boolean).join(' · ');
  };
  const skNext = (id: string) => { const lv = lvOf(id), now = skPow(id, lv); if (!now) return ''; return lv >= G.SKILL_LV_MAX ? `<div class="sknext"><b>Lv.${lv}</b> ${now} <span class="mute">· 최대 레벨</span></div>` : `<div class="sknext"><b>Lv.${lv}</b> ${now} <span class="arr">→</span> <b class="up">Lv.${lv + 1}</b> <span class="up">${skPow(id, lv + 1)}</span> <span class="mute">· 📘${G.skillLvCost(lv)}권</span></div>`; };
  const sk4 = Math.min(skillSel ?? c.skillSlots.length - 1, Math.max(0, c.skillSlots.length - 1));
  const skills = c.skillSlots.map((sl, i) => `<div class="sitem ${skillSel === i ? 'on' : ''}"><button class="linkb n" data-a="skillSel" data-i="${i}" aria-pressed="${skillSel === i}" title="이 칸을 골라 아래에서 바꿀 스킬을 누르세요">${i + 1}</button><span class="t">${kindTag(sl.skillId)} ${skillTip(sl.skillId)} <b class="small">Lv.${lvOf(sl.skillId)}</b> <span class="small mute">${cdTxt(sl.skillId)}${condText(sl.condition)}</span></span>
    ${lvBtn(sl.skillId)}<button class="btn ghost sm" data-a="skillUp" data-uid="${esc(uid)}" data-i="${i}" aria-label="위로" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn ghost sm" data-a="skillDown" data-uid="${esc(uid)}" data-i="${i}" aria-label="아래로" ${i === c.skillSlots.length - 1 ? 'disabled' : ''}>↓</button>${skNext(sl.skillId)}</div>`).join('');
  const learned = unlockedSkills(c).filter((id) => S2_SKILLS[id] && !c.skillSlots.some((x) => x.skillId === id))
    .map((id) => `<div class="sitem"><span class="t">${kindTag(id)} ${skillTip(id)} <b class="small">Lv.${lvOf(id)}</b> <span class="small mute">${cdTxt(id)}</span></span>${lvBtn(id)}<button class="btn sm" data-a="skillEquip" data-uid="${esc(uid)}" data-v="${esc(id)}" data-i="${sk4}">${sk4 + 1}번 칸에 장착</button></div>`).join('');
  const locked = JOBS[c.jobId].skills.filter((x) => x.level > c.level).map((x) => `<div class="sitem lockedsk"><span class="t mute">${kindTag(x.skillId)} ${skillTip(x.skillId)}</span><span class="small mute">Lv.${x.level}</span></div>`).join('');
  const passives = JOBS[c.jobId].passives.map((p) => `<div class="sitem"><span class="t"><b>${esc(p.name)}</b> <span class="small mute">${esc(p.desc)}</span></span><span class="small ${p.level <= c.level ? '' : 'mute'}">${p.level <= c.level ? '습득' : `Lv.${p.level}`}</span></div>`).join('');
  const nextSkills = JOBS[c.jobId].skills.filter((x) => x.level > c.level).map((x) => `${skillTip(x.skillId)}(Lv.${x.level})`).join(', ');
  const sel = charSlot && c.equipment ? charSlot : null;
  const slotBtn = (sl: EquipSlot) => {
    const e = c.equipment[sl];
    return `<button class="cslotb ${e ? `r${e.rarity}b` : 'vac'} ${sel === sl ? 'on' : ''}" data-a="charSlot" data-v="${sl}" aria-pressed="${sel === sl}" aria-label="${SLOT_NAME[sl]}${e ? ` ${esc(EQUIP_BY_ID[e.baseId].name)}` : ' 비어 있음'}">
      ${e ? equipIcon(e, 40) : `<span class="emp">${SLOT_NAME[sl]}</span>`}${e?.enhance ? `<span class="enh">+${e.enhance}</span>` : ''}${e && (e.pot ?? 0) >= 2 ? `<span class="pdot p${e.pot}"></span>` : ''}</button>`;
  };
  const slotDetail = (() => {
    if (!sel) return '';
    const e = c.equipment[sel];
    const cands = s.inventory.filter((x) => wornSlots(EQUIP_BY_ID[x.baseId].slot).includes(sel) && G.canWear(c, x));
    return `<div class="cdetail2"><div class="small mute">${SLOT_NAME[sel]}</div>${e ? `<div>${equipLine(e)}</div>${enhanceCtl(e)}` : '<span class="mute">비어 있음</span>'}
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${e ? `<button class="btn ghost sm" data-a="unequip" data-uid="${esc(uid)}" data-slot="${sel}">해제</button>` : ''}
      ${cands.length ? `<select data-a="equipSel" data-uid="${esc(uid)}" data-slot="${sel}" aria-label="${SLOT_NAME[sel]} 장착"><option value="">${e ? '교체할' : '장착할'} 장비… (${cands.length})</option>${cands.map((x) => `<option value="${esc(x.uid)}">${esc(EQUIP_BY_ID[x.baseId].name)}${x.enhance ? ` +${x.enhance}` : ''} (${RARITY_NAME[x.rarity]})</option>`).join('')}</select>` : '<span class="small mute">가방에 낄 수 있는 장비가 없어요</span>'}</div></div>`;
  })();
  const traits = [...c.traitIds, ...(c.uniqueTraitId ? [c.uniqueTraitId] : [])].map((t) => `<div class="sitem"><span class="t"><b>${esc(t)}</b> <span class="small mute">${esc(TRAITS[t]?.desc ?? '')}${c.awakening >= 5 ? ' (×1.5)' : ''}</span></span></div>`).join('') || '<p class="small mute">특성 없음 · 각성 3단계에서 하나 생깁니다</p>';
  const advCard = (j: JobId, can: boolean) => {
    const jd = JOBS[j];
    const apt = Object.entries(jd.aptMult ?? {}).map(([k, v]) => `${STAT_LABEL[k as StatKey]} ${(v as number) >= 1 ? '+' : ''}${Math.round(((v as number) - 1) * 100)}%`).join(', ');
    const from = ({ 2: 20, 3: 50, 4: 70, 5: 90 } as Record<number, number>)[jd.tier] ?? 1;
    const sk = jd.skills.filter((x) => x.level >= from).map((x) => `${skillTip(x.skillId)} <span class="small mute">Lv.${x.level}</span>`).join(' · ');
    const pa = jd.passives.filter((x) => x.level >= from).map((x) => `${tip(x.desc, esc(x.name), 'sk')} <span class="small mute">Lv.${x.level}</span>`).join(' · ');
    return `<div class="advc"><h3>${esc(jd.name)}</h3><p class="small">${esc(jd.desc)}</p>
      <div class="small mute">성장 성향: ${apt}</div>
      <div class="small">새 스킬: ${sk}</div>${pa ? `<div class="small">패시브: ${pa}</div>` : ''}
      ${can ? `<button class="btn" data-a="advance" data-uid="${esc(uid)}" data-job="${j}">${esc(jd.name)}(으)로 전직</button>` : ''}</div>`;
  };
  const advOpts = advanceOptions(c.jobId);
  const advLv = JOBS[c.jobId].tier < 5 ? ADVANCE_AT[JOBS[c.jobId].tier as 1 | 2 | 3 | 4] : 0;
  const adv = !advOpts.length ? '' : canAdvance(c)
    ? `<div class="sec"><h3>${JOBS[c.jobId].tier + 1}차 전직 가능!${advOpts.length > 1 ? ' 하나를 골라주세요' : ''}</h3><p class="small mute">스킬 이름을 누르거나 마우스를 올리면 효과가 보여요. 전직은 되돌릴 수 없어요.</p><div class="advs">${advOpts.map((j) => advCard(j, true)).join('')}</div></div>`
    : `<details class="sec"><summary>Lv.${advLv} ${JOBS[c.jobId].tier + 1}차 전직 미리보기</summary><div class="advs">${advOpts.map((j) => advCard(j, false)).join('')}</div></details>`;
  const ex = [['회피', extra.evade, '%'], ['스킬 데미지', extra.skillDmg, '%'], ['회복량', extra.healPower, '%'], ['받는 피해', extra.dmgTaken, '%']].filter(([, v]) => v).map(([n, v, u]) => `${n} ${Number(v) > 0 ? '+' : ''}${v}${u}`).join(' · ');
  const tabs = (as === 'hero' ? [['equip', '장비'], ['trait', '특성·전직'], ['cos', '꾸미기']] : [['equip', '장비'], ['skill', '스킬'], ['trait', '특성·전직'], ['cos', '꾸미기']]) as [typeof CHAR_TAB, string][];
  if (Cloud.S2TEST) tabs.splice(tabs.findIndex(([key]) => key === 'cos'), 1);
  const inner = `
    <div class="mhead"><div class="ico">${avatar(c)}</div><div style="flex:1"><h2>${esc(c.name)} ${stars(c.grade)}</h2>
      <div class="mute small"><b class="cp">전투력 ${fmt(charPower(c))}</b> · ${GRADE_NAME[c.grade]} · ${esc(JOBS[c.jobId].name)} · Lv.${c.level}${c.transcend ? ` · 초월 ${c.transcend}/5` : c.awakening ? ` · 각성 ${c.awakening}/5` : ''}${c.transShard ? ` (초월 재료 ${c.transShard}/${TRANSCEND_NEED[c.transcend ?? 0]})` : ''}${merc ? ` · ${esc(merc.desc)}` : ''}</div></div>
      <button class="btn ghost sm xbtn" data-a="${as === 'modal' ? 'closeModal' : 'go'}" data-to="town" aria-label="닫기">✕</button></div>
    ${as === 'skills' ? '' : `<div class="tabs" role="group" aria-label="캐릭터 정보" style="margin:4px 0 12px">${tabs.map(([k, n]) => `<button class="${charTab === k ? 'on' : ''}" data-a="charTab" data-v="${k}">${n}${k === 'trait' && canAdvance(c) && advOpts.length ? ' ⚡' : ''}</button>`).join('')}</div>`}
    ${charTab === 'equip' && as === 'hero' ? `${gearGrid(c, sel)}${slotDetail}
      <div class="cstats hstats"><div class="cpow"><span class="small">전투력</span><b>${fmt(charPower(c))}</b></div>
        ${STAT_KEYS.filter((k) => k !== 'crit').map((k) => `<div class="srow"><span>${STAT_LABEL[k]}</span><b>${fmt(Math.round(stats[k]))}</b></div>`).join('')}
        <div class="srow"><span>치명타 확률</span><b>${Math.min(100, Math.round(stats.crit))}%</b></div><div class="srow"><span>치명타 피해</span><b>${Math.round(150 + extra.critDmg * 100)}%</b></div></div>
      ${setStatus(c)}` : charTab === 'equip' ? `<div class="cmain">
      <div class="ccol">${(['hat', 'armor', 'bottom', 'weapon'] as EquipSlot[]).map(slotBtn).join('')}</div>
      <div class="cstage"><div class="cfig">${avatar(c, 132)}</div><b>${esc(c.name)}</b><span class="small mute">${esc(JOBS[c.jobId].name)} · Lv.${c.level}</span>
        <div class="bar xp" style="width:100%" title="경험치 ${fmt(c.exp)} / ${fmt(expToNext(c.level))}"><i style="width:${pctW(c.exp, expToNext(c.level))}"></i></div>
        <span class="small mute">${c.level >= levelCap(c) ? '전직 후 성장 가능' : `경험치 ${pctW(c.exp, expToNext(c.level))}`}</span></div>
      <div class="ccol">${(['accessory', 'ring1', 'ring2'] as EquipSlot[]).map(slotBtn).join('')}<div class="cslotb deco" aria-hidden="true">${JOB_EMBLEM(c)}</div></div>
      <div class="cstats"><div class="cpow"><span class="small">전투력</span><b>${fmt(charPower(c))}</b></div>
        ${STAT_KEYS.filter((k) => k !== 'crit').map((k) => `<div class="srow"><span>${STAT_LABEL[k]}</span><b>${fmt(Math.round(stats[k]))}</b></div>`).join('')}
        <div class="srow" title="${stats.crit > 100 ? `치명타 확률 수치 ${Math.round(stats.crit)}% · 100% 넘는 ${Math.round(stats.crit - 100)}%p는 효과 없음` : '공격이 치명타로 들어갈 확률'}"><span>치명타 확률</span><b>${Math.min(100, Math.round(stats.crit))}%${stats.crit > 100 ? ` <span class="small mute">(${Math.round(stats.crit)})</span>` : ''}</b></div>
        <div class="srow" title="치명타가 나면 기본 150% + 치명타 피해 옵션"><span>치명타 피해</span><b>${Math.round(150 + extra.critDmg * 100)}%</b></div>
        ${ex ? `<div class="small mute" style="margin-top:4px">${ex}</div>` : ''}</div>
    </div>
    ${slotDetail}
    <div class="row" style="justify-content:space-between;margin-top:10px;flex-wrap:wrap;gap:6px"><details class="help"><summary title="도움말">?</summary><p class="small mute">장비 칸을 누르면 자세히 보고 바꿀 수 있어요. 자동 장착은 가방 장비 중 전투력이 가장 높아지는 걸로 7칸을 채워요.</p></details><span class="row" style="gap:6px"><button class="btn ghost sm" data-a="unequipAll" data-uid="${esc(uid)}">전체 해제</button><button class="btn sm" data-a="autoEquip" data-uid="${esc(uid)}">자동 장착</button></span></div>
    ${setStatus(c)}` : charTab === 'cos' ? (c.look ? pxCosPanel(c) : mercCosPanel(c)) : charTab === 'skill' ? (c.skillCopies ? `${viewSkillCollection(s, c)}<details class="sec"><summary>전직 기본 패시브</summary><div class="slist">${passives}</div></details>` : `
    <div class="sec" style="margin-top:0"><h3>장착 스킬 ${c.skillSlots.length}/${SKILL_SLOTS} <span class="small mute">📘 스킬 책 ${s.skillBooks ?? 0}권</span></h3><p class="small mute">위에서부터 조건이 맞고 재사용 대기가 끝난 스킬을 씁니다. 번호를 눌러 칸을 고르고, 아래에서 바꿀 스킬을 누르세요.</p><div class="slist">${skills}</div></div>
    ${learned ? `<div class="sec"><h3>배운 스킬</h3><div class="slist">${learned}</div></div>` : ''}
    ${locked ? `<div class="sec"><h3>앞으로 배울 스킬</h3><div class="slist">${locked}</div></div>` : ''}
    <div class="sec"><h3>패시브</h3><div class="slist">${passives}</div></div>`) : `
    <p class="small" style="margin:0 0 10px">${esc(JOBS[c.jobId].desc)}</p>
    ${adv}
    ${JOBS[c.jobId].tier > 1 ? `<div class="sec"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="small mute">🔄 전직 초기화권(보유 ${G.ticketCount(S!, 'jobReset')}): 1차 직업으로 돌아가 다른 갈래로 다시 전직 · 레벨·장비 유지</span>${G.ticketCount(S!, 'jobReset') ? (confirmJobReset === c.uid ? `<span class="row" style="gap:6px"><button class="btn danger sm" data-a="jobReset" data-uid="${esc(c.uid)}">정말 초기화</button><button class="btn ghost sm" data-a="jobResetNo">취소</button></span>` : `<button class="btn ghost sm" data-a="jobResetAsk" data-uid="${esc(c.uid)}">전직 초기화</button>`) : '<button class="btn ghost sm" data-a="go" data-to="shop">상점에서 구매</button>'}</div></div>` : ''}
    <div class="sec"><h3>특성</h3>${traits}</div>`}`;
  return as === 'modal' ? `<div class="modal" data-a="closeModal"><div class="mbox" role="dialog" aria-modal="true" aria-label="${esc(c.name)}" data-stop>${inner}</div></div>` : `<div class="wrap herosheet">${inner}</div>`;
}
const rr = () => (modal ? renderModal() : render());
function condText(cond?: { type: string; [k: string]: any }) {
  if (!cond) return '';
  switch (cond.type) {
    case 'allyHpBelow': return ` · 아군 HP ${cond.pct}% 미만`;
    case 'selfHpBelow': return cond.pct > 100 ? '' : ` · 자신 HP ${cond.pct}% 미만`;
    case 'enemyCount': return ` · 적 ${cond.min}명 이상`;
    case 'bossOnly': return ' · 보스전';
    case 'notActive': return ' · 효과 없을 때';
    default: return '';
  }
}

function viewSaveModal() {
  return `<div class="modal" data-a="closeModal"><div class="mbox" role="dialog" aria-modal="true" aria-label="저장 관리" data-stop>
    <div class="mhead"><h2 style="flex:1">저장 관리</h2><button class="btn ghost sm xbtn" data-a="closeModal" aria-label="닫기">✕</button></div>
    <p class="small mute">${remoteReady() ? '계정에 자동 저장되고 있어요. 다른 기기에서도 이어할 수 있습니다.' : '이 브라우저에 자동 저장되고 있어요. 다른 곳에서 이어하려면 세이브 코드를 복사해 두세요.'}</p>
    ${S ? `<div class="field"><label for="saveOut">세이브 코드</label><textarea id="saveOut" rows="3" readonly>${esc(exportSave(S))}</textarea></div><div class="row" style="margin:8px 0 16px"><button class="btn sm" data-a="copySave">복사</button></div>` : ''}
    <div class="field"><label for="saveIn">세이브 코드 붙여넣기</label><textarea id="saveIn" rows="3"></textarea></div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-a="importSave">불러오기</button>${S ? '<button class="btn danger sm" data-a="wipe">처음부터 다시</button>' : ''}</div>
  </div></div>`;
}

// ───────── 렌더 ─────────
/** 다시 그려도 스크롤 위치 유지 (같은 창·같은 화면일 때) */
let lastView = '';
function keepScroll(draw: () => void) {
  const key = screen === 'daily' ? `daily:${selectedDailyId ?? ''}` : screen;
  const sameScreen = key === lastView;
  const prevModal = lastModalKey;
  const winY = window.scrollY;
  const boxY = document.querySelector('.mbox')?.scrollTop ?? 0;
  const shY = document.getElementById('sheet')?.scrollTop ?? 0;
  draw();
  if (sameScreen) { const sh = document.getElementById('sheet'); if (sh) sh.scrollTop = shY; }
  lastView = key;
  const box = document.querySelector('.mbox');
  if (box && modal && prevModal === JSON.stringify(modal)) box.scrollTop = boxY;
  if (sameScreen && Math.abs(window.scrollY - winY) > 1) window.scrollTo(0, winY);
}
function render() { keepScroll(renderNow); Bgm.setScene(bgmScene()); renderBgmBtn(); }
/** 화면별 배경음악: 전투 화면은 웅장하게, 나머지는 마을 */
function bgmScene(): Bgm.Scene {
  if (!S || screen === 'title') return 'town';
  if (screen === 'raid4') return r4?.phase === 'battle' ? 'raid' : 'town';
  return EX ? 'battle' : 'town';
}
/** 왼쪽 아래 음악 버튼 (화면 다시 그려도 유지되도록 #app 밖에) */
function renderBgmBtn() {
  let el = document.getElementById('bgmbox');
  if (!el) {
    el = document.createElement('div'); el.id = 'bgmbox'; el.className = 'bgmbox';
    document.body.appendChild(el);
    el.addEventListener('click', (ev) => { if ((ev.target as HTMLElement).closest('button')) { Bgm.toggleBgm(); el!.dataset.k = ''; renderBgmBtn(); } });
    el.addEventListener('input', (ev) => Bgm.setBgmVol(Number((ev.target as HTMLInputElement).value) / 100));
  }
  const k = `${Bgm.bgmOn()}`;
  if (el.dataset.k === k) return;
  el.dataset.k = k;
  el.innerHTML = `<button type="button" aria-pressed="${Bgm.bgmOn()}" title="${Bgm.bgmOn() ? '배경음악 끄기' : '배경음악 켜기'}" aria-label="${Bgm.bgmOn() ? '배경음악 끄기' : '배경음악 켜기'}">${Bgm.bgmOn() ? '🔊' : '🔇'}</button>${Bgm.bgmOn() ? `<input type="range" min="0" max="100" value="${Math.round(Bgm.bgmVol() * 100)}" aria-label="배경음악 음량">` : ''}`;
}
document.addEventListener('pointerdown', () => Bgm.unlock(), { capture: true });
/** 꾹 누르면 반복 (성장 구매 등, data-hold). 누를 때마다 화면이 다시 그려지므로 같은 버튼을 다시 찾아 누른다 */
let holdT = 0;
const holdStop = () => { clearTimeout(holdT); clearInterval(holdT); holdT = 0; };
document.addEventListener('pointerdown', (ev) => {
  const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-hold]');
  if (!b) return;
  const sel = `[data-hold][data-a="${b.dataset.a}"][data-v="${b.dataset.v}"]`;
  holdStop();
  holdT = window.setTimeout(() => {
    let n = 0;
    holdT = window.setInterval(() => {
      const cur = document.querySelector<HTMLButtonElement>(sel);
      if (!cur || cur.disabled || ++n > 400) { holdStop(); return; }
      cur.click();
    }, 90);
  }, 380);
});
for (const t of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(t, holdStop);
document.addEventListener('toggle', (e) => { const t = e.target as HTMLElement; if (t?.classList?.contains('s2log')) logOpen = (t as HTMLDetailsElement).open; }, true);
/** 시즌 2 화면 틀: 뒤에서 늘 전투가 돌고(#bstage), 메뉴는 아래 시트로 겹쳐 연다 */
const HOME = new Set<Screen>(['town', 'dungeon']);
const FULL = new Set<Screen>(['plaza', 'raid4', 'admin']);
function ensureShell() {
  if (document.getElementById('shell')) return;
  app.innerHTML = '<div class="shell" id="shell"><div class="bgw"><div class="bstage" id="bstage"></div><div class="skbar" id="skbar"></div></div><div id="fgw"></div></div>';
  bgEx = undefined; skKey = '';
}
let bgEx: Expedition | null | undefined;
function renderBattle() {
  const bg = document.getElementById('bstage');
  if (!bg) return;
  bg.closest('.shell')?.classList.toggle('hunt-live', !!EX?.settings.hunt);
  // 사냥 한 판이 끝나고 다음 판이 시작될 때까지는 화면을 그대로 둔다
  const keep = !EX && !!S && G.huntState(S).on && !!bgEx;
  if (bgEx !== EX && !keep) { bgEx = EX; bg.innerHTML = EX ? viewDungeon() : viewIdle(); }
  renderDctl(); renderSkbar();
}
function viewIdle() {
  const s = S!;
  return `<div class="wrap">${stageShell(s.maxFloor < 5 ? 'crypt' : 'forest')}<div class="idlebox hunt-idle">
    <button class="btn huntbtn" data-a="huntStart"><b>사냥 시작</b><span>${esc(huntLocation(G.curTier(s), G.huntStartFloor(s)))}</span></button>
    <button class="btn" data-a="huntMap">사냥 지도</button>
  </div></div>`;
}

function viewHuntMap() {
  const s = S!;
  const hunt = EX?.settings.hunt ? EX : null;
  const tier = hunt?.settings.tier ?? G.curTier(s);
  const floor = hunt?.floor ?? G.huntStartFloor(s);
  const difficulties = TIERS.map((d, t) => {
    const selected = t === tier;
    const open = G.tierOpen(s, t);
    const best = G.tierBest(s, t);
    const progress = open ? (best ? `${best}층 돌파` : '돌파 기록 없음') : `${TIERS[t - 1].name} ${TIER_UNLOCK}층 돌파 시 개방`;
    return `<li><button class="btn hunt-map-tier" data-a="huntTier" data-v="${t}"
      ${selected ? 'aria-current="true"' : ''} ${selected || !open ? 'disabled' : ''}>
      <span><b>${t + 1}. ${esc(d.name)}</b><small>${esc(progress)}</small></span>
      <span>${selected ? '현재 단계' : open ? '이동' : '잠김'}</span>
    </button></li>`;
  }).join('');
  const regions = REGIONS.map((region) => {
    if (!region.floors) return '';
    const [first, last] = region.floors;
    const end = Math.min(last, TIERS[tier].floors);
    const here = floor >= first && floor <= end;
    return `<li ${here ? 'aria-current="location"' : ''}>
      <b>${esc(region.name)}</b><span>${first > end ? '지옥 전용' : `${first}–${end}층`}${here ? ' · 내 위치' : ''}</span>
    </li>`;
  }).join('');
  return `<div class="modal" data-a="closeModal"><section class="mbox hunt-map" role="dialog" aria-modal="true" aria-labelledby="hunt-map-title" data-stop="1">
    <div class="row"><h2 id="hunt-map-title">사냥 지도</h2><button class="btn" data-a="closeModal">닫기</button></div>
    <div class="hunt-map-location"><small>${hunt ? '현재 사냥 중' : '사냥 시작 위치'}</small>
      <strong>${esc(huntLocation(tier, floor))}</strong><span>${esc(zoneOf(floor).name.replace(/^마왕(성|방) · /, ''))} · 지역 ${localFloor(floor)}층</span></div>
    <h3>난이도 · 쉬운 순</h3><ol class="hunt-map-tiers">${difficulties}</ol>
    <p class="small mute">악몽·종말은 같은 지역을 1층부터 다시 올라요. 몬스터는 지옥 ${TIER_STAT_FLOOR}층 수준을 기준으로 더 강해져요.</p>
    <h3>${esc(TIERS[tier].name)} 지역 경로</h3><ol class="hunt-map-regions">${regions}</ol>
  </section></div>`;
}
/** 사냥이 켜져 있고 다른 전투가 없으면 다시 사냥을 이어간다 */
let resumeT = 0;
function maybeResume() {
  if (!S || screen === 'title' || EX || resumeT || !G.huntState(S).on) return;
  resumeT = window.setTimeout(() => { resumeT = 0; if (S && !EX && screen !== 'title' && G.huntState(S).on) startHuntRun(); }, 500);
}
/** 사냥 루프용 가벼운 갱신: 시트에서 입력 중이면 시트는 건드리지 않음 */
function softRender() {
  const a = document.activeElement as HTMLElement | null;
  if (a?.closest('#sheet') && a.matches('input,textarea,select')) {
    const t = document.querySelector('.top'); if (t) t.outerHTML = topbar();
    renderBattle(); maybeResume(); renderToast(); checkPower();
    return;
  }
  render();
}
/** 스킬 둥근 아이콘 (public/sprites/skill/<id>.png, Codex) */
const skillIcon = (id: string) => `<span class="ski" style="background-image:url(./sprites/skill/${SKILL_CARD_BY_ID[id]?.icon ?? id}.png)"></span>`;
let skKey = '';
let manualQ: string | null = null;
/** 게임 시계(초): 전투 중에만 흐르고 2배속이면 빨리 흐른다. 스킵은 연출 하나마다 정해진 만큼 더한다 */
let gClock = 0, gMark = performance.now(), gRun = false;
const gRate = () => (speed === 2 ? 2.2 : 1);
const gNow = () => gClock + (gRun && speed !== 0 ? ((performance.now() - gMark) / 1000) * gRate() : 0);
function gSet(run: boolean) { gClock = gNow(); gMark = performance.now(); gRun = run; }
/** 스킬별 다시 쓸 수 있는 시각 (게임 시계) */
let skReady: Record<string, number> = {};
const skLeft = (id: string) => Math.max(0, (skReady[id] ?? 0) - gNow());
/** 실시간 쿨타임: 내 차례마다 눌러 둔 스킬 → (AUTO면) 쿨이 찬 스킬 순서대로 → 평타 */
const MANUAL = {
  take: (c: { char?: Character; slots: Character['skillSlots'] }, canUse: (id: string) => boolean) => {
    const me = S ? G.hero(S) : null;
    if (!me || c.char?.uid !== me.uid) return undefined;
    const fire = (id: string) => { skReady[id] = gNow() + cdSec(SKILLS[id]?.cd); return id; };
    if (me.skillCopies) c.slots = activeSkillSlots(me);
    if (manualQ && skLeft(manualQ) <= 0 && canUse(manualQ)) { const q = manualQ; manualQ = null; return fire(q); }
    if (G.huntState(S!).autoSkill !== false) for (const sl of c.slots) if (skLeft(sl.skillId) <= 0 && canUse(sl.skillId)) return fire(sl.skillId);
    return 'attack';
  },
};
const heroUnit = () => (EX && S ? EX.party.find((p) => p.char?.uid === G.hero(S!)?.uid) : undefined);
function renderSkbar() {
  const el = document.getElementById('skbar');
  const me = S ? G.hero(S) : null;
  if (!el || !me) return;
  const auto = G.huntState(S!).autoSkill !== false;
  const activeSlots = activeSkillSlots(me);
  const unlocked = skillSlotLimit(me);
  const key = `${auto}|${speed}|${unlocked}|${me.preset ?? 0}|${activeSlots.map((x) => `${x.skillId}:${me.skillLv?.[x.skillId] ?? 1}`).join(',')}`;
  if (key !== skKey) {
    skKey = key;
    el.innerHTML = `<div class="skl"><button class="skauto ${auto ? 'on' : ''}" data-a="skAuto" aria-pressed="${auto}" title="${auto ? '스킬 자동 사용 중 (누르면 직접만)' : '스킬은 누를 때만 (누르면 자동)'}">AUTO ${auto ? 'ON' : 'OFF'}</button><button class="skspd" data-a="speed" data-v="${speed === 2 ? 1 : 2}" aria-label="전투 속도 ${speed}배 (누르면 바꿈)">x${speed}</button></div>
      <div class="skrow">${(me.skillCopies ? SKILL_SLOT_LEVELS : activeSlots.map(() => 1)).map((level, index) => {
        const sl = activeSlots[index];
        if (!sl) return `<button class="skc skc-placeholder" disabled aria-label="${index + 1}번 칸 · ${index >= unlocked ? `레벨 ${level} 해금` : '비어 있음'}"><span aria-hidden="true">${index >= unlocked ? '🔒' : '＋'}</span><em>${index >= unlocked ? `Lv.${level}` : '빈 칸'}</em></button>`;
        const k = SKILLS[sl.skillId];
        return `<button class="skc" data-a="skCast" data-v="${esc(sl.skillId)}" data-sk="${esc(k.name)}" aria-label="${esc(k.name)}" title="${esc(`${k.name} · ${describeSkill(k)}`)}">${skillIcon(sl.skillId)}<span class="skcd"></span><em>Lv.${me.skillLv?.[sl.skillId] ?? 1}</em></button>`;
      }).join('')}</div>
      <div class="skside"><button class="skset" data-a="go" data-to="skills" aria-label="스킬 바꾸기">⚙</button></div>`;
  }
  updSkCd();
}
/** 쿨타임 표시: 남은 초만큼 어둡게 + 숫자 */
setInterval(() => { if (gRun && document.getElementById('skbar')) updSkCd(); }, 100);
function updSkCd() {
  document.querySelectorAll<HTMLElement>('#skbar .skc[data-a=skCast]').forEach((b) => {
    const id = b.dataset.v!, cd = cdSec(SKILLS[id]?.cd), left = skLeft(id);
    b.style.setProperty('--cd', `${cd ? Math.min(100, (left / cd) * 100) : 0}%`);
    b.querySelector('.skcd')!.textContent = left > 0.05 ? `${left >= 10 ? Math.ceil(left) : left.toFixed(1)}s` : '';
    b.classList.toggle('ready', left === 0);
    b.classList.toggle('queued', manualQ === id);
  });
}
let skFlashTimer = 0;
function skFlash(actor: string, skill: string): boolean {
  if (!S || G.hero(S)?.name !== actor) return false;
  const button = document.querySelector<HTMLElement>(`#skbar .skc[data-sk="${CSS.escape(skill)}"]`);
  if (!button) return false;
  clearTimeout(skFlashTimer);
  document.querySelector('#skbar .skc.use')?.classList.remove('use');
  void button.offsetWidth;
  button.classList.add('use');
  skFlashTimer = window.setTimeout(() => button.classList.remove('use'), 320);
  return true;
}
/** 사냥 중에 다른 전투(일일·탑·레이드·결투…)를 시작하면 사냥 판은 정산하고 넘긴다 */
function setEX(ex: Expedition) {
  if (EX && EX !== ex && EX.settings.hunt && S) { playToken++; const old = EX; old.finish('manual'); G.finishExpedition(S, old); }
  liveGold = 0;
  EX = ex;
}
let liveGold = 0;
let idleShown = false;
function viewIdleModal() {
  const p = G.idlePending(S!, Date.now(), Cloud.S2TEST);
  const h = Math.floor(p.hours), m = Math.floor((p.hours - h) * 60);
  return `<div class="modal" data-a="closeModal"><div class="mbox idlem" role="dialog" aria-modal="true" aria-label="방치 보상" data-stop>
    <h2>⏳ 방치 보상</h2><p class="mute">자리를 비운 <b>${h}시간 ${m}분</b> 동안 사냥했어요 (최대 ${G.IDLE_CAP_H}시간)</p>
    <div class="sum"><div><span class="small mute">골드</span><b style="color:var(--gold)">+${fmt(p.gold)}</b></div><div><span class="small mute">경험치</span><b>+${fmt(p.exp)}</b></div><div><span class="small mute">강화석</span><b>+${fmt(p.stones)}</b></div></div>
    <button class="btn" data-a="idleClaim" style="width:100%;margin-top:12px">받기</button></div></div>`;
}
/** 주인공 픽셀 모습: 없으면 직업 기본, 무기·보조는 늘 직업에 맞춤 */
function ensureLook(s: G.GameState) {
  const me = G.hero(s);
  if (!me) return;
  const base = JOBS[me.jobId].base;
  const next = fixLook(me.look ?? defaultLook(base), base);
  if (!me.look || JSON.stringify(next) !== JSON.stringify(me.look)) me.look = next;
  // 시즌 2: 귀환·멈춤 없이 늘 사냥
  G.huntState(s).on = true;
}
const SLOT_SHORT: Record<EquipSlot, string> = { weapon: '무기', hat: '모자', armor: '상의', bottom: '하의', accessory: '목걸이', ring1: '반지', ring2: '반지' };
/** 장비 칸 판 (버섯커식, 영웅 → 장비): 아이콘·등급 테두리·장비 Lv·칸 강화 +N. 누르면 아래에 그 칸 자세히 */
function gearGrid(c: Character, sel: EquipSlot | null) {
  const cell = (sl: EquipSlot) => {
    const e = c.equipment[sl], lv = c.slotEnh?.[sl]?.lv ?? 0;
    return `<button class="gslot ${e ? `r${e.rarity}` : 'gnone'} ${sel === sl ? 'on' : ''}" data-a="charSlot" data-v="${sl}" aria-pressed="${sel === sl}" aria-label="${SLOT_SHORT[sl]}${e ? ` ${esc(EQUIP_BY_ID[e.baseId].name)}` : ' 비어 있음'}">${e ? equipIcon(e, 34) : `<span>${SLOT_SHORT[sl]}</span>`}${e?.ilv ? `<em>Lv.${e.ilv}</em>` : ''}${lv ? `<b>+${lv}</b>` : ''}${e?.star ? `<i class="gstar">${starStr(e.star)}</i>` : ''}</button>`;
  };
  const pet = S ? G.activePet(S) : null;
  return `<div class="ggrid">${EQUIP_SLOTS.map(cell).join('')}<button class="gslot pet" data-a="go" data-to="pets"><span>${pet ? esc(PET_BY_ID[pet.kind].name) : '펫'}</span></button></div>`;
}
/** 홈: 램프 줄 (자동 · 램프 · 진급) */
function lampPanel() {
  const s = S!;
  const g = G.gachaState(s), need = G.gachaNeed(g.lv);
  return `<section class="gearp lamponly" aria-label="석관"><div class="lamprow">
      <button class="lbtn ${lampAuto || lampResume ? 'on' : ''}" data-a="${lampAuto || lampResume ? 'lampAuto' : 'lampAutoSet'}" aria-pressed="${lampAuto || lampResume}">${lampResume ? '장비 선택 대기<small>누르면 정지</small>' : lampAuto ? '자동 열기 중<small>누르면 정지</small>' : '자동 열기'}</button>
      <button class="lamp ${(s.lamp ?? 0) > 0 ? 'ready' : ''}" data-a="lampRub" data-hold="1" aria-label="석관 열기 (남은 ${s.lamp ?? 0}회)"><span class="limg" aria-hidden="true"></span><b>${uiIco('coffin', 's')}${fmt(s.lamp ?? 0)}</b><small>열기</small></button>
      <button class="lxp" data-a="lampOdds" title="석관 레벨별 등급 확률 보기">${g.lv < G.GACHA_MAX ? `<span>석관 Lv.${g.lv}</span><i><i style="width:${pctW(g.exp, need)}"></i></i><small>${g.exp}/${need} · 확률 ▸</small>` : '<span>최대 · 확률 ▸</span>'}</button>
    </div></section>`;
}
let giftMail: Cloud.S2GiftMail[] = [];
let giftMailOwner: string | undefined;
let giftMailLoading = false;
let giftMailError = false;
let giftMailBusy = false;

async function refreshGiftMail() {
  const owner = Cloud.session?.user.id;
  if (!owner) return;
  if (giftMailLoading && owner === giftMailOwner) return;
  if (owner !== giftMailOwner) giftMail = [];
  giftMailOwner = owner;
  giftMailLoading = true;
  giftMailError = false;
  if (screen === 'giftMail') render();
  try {
    const rows = await Cloud.loadS2GiftMail();
    if (Cloud.session?.user.id === owner) giftMail = rows;
  } catch {
    if (Cloud.session?.user.id === owner) giftMailError = true;
  } finally {
    if (giftMailOwner === owner) {
      giftMailLoading = false;
      if (screen === 'giftMail' || screen === 'town') render();
    }
  }
}

function viewGiftMail() {
  const rows = giftMailOwner === Cloud.session?.user.id ? giftMail : [];
  return `<div class="wrap">${backBtn()}<div class="row" style="justify-content:space-between"><h2>우편함</h2>
    <button class="btn ghost sm" data-a="giftMailRefresh" ${giftMailLoading || giftMailBusy ? 'disabled' : ''}>새로고침</button></div>
    ${giftMailError ? '<p class="mute">우편함을 불러오지 못했어요.</p>' : ''}
    ${rows.map((mail) => `<article class="panel"><b>${esc(mail.note)}</b>
      <p class="small mute">운영자 · ${ymd(mail.created_at)}</p>
      <p>${Cloud.S2_GIFT_FIELDS.map(([key, label]) => mail.gift[key] ? `${label} ${fmt(mail.gift[key]!)}` : '').filter(Boolean).join(' · ')}</p>
      <button class="btn sm" data-a="giftMailClaim" data-v="${mail.id}" ${giftMailBusy ? 'disabled' : ''}>받기</button>
    </article>`).join('') || (!giftMailError ? `<p class="mute">${giftMailLoading ? '불러오는 중…' : '받을 우편이 없어요.'}</p>` : '')}
  </div>`;
}

async function claimGiftMail(id: number) {
  if (!S || giftMailBusy) return;
  giftMailBusy = true;
  render();
  try {
    const error = await receiveS2Gift(S, id);
    toast(error ?? '운영자 선물을 받았어요', !!error);
    if (!error) Cloud.logEvent('giftClaim');
    await refreshGiftMail();
  } finally {
    giftMailBusy = false;
    render();
  }
}

function viewEvents() {
  return `<div class="wrap">${backBtn()}<h2>이벤트</h2><div class="panel"><p class="mute">진행 중인 이벤트가 없어요.</p></div></div>`;
}
/** 시즌 2 펫 우리: 콘텐츠가 열렸거나 길잡이 퀘스트를 다 끝냈으면 들어갈 수 있다 */
const petsReachable = (s: G.GameState) => screenOpen('pets') || (Cloud.S2TEST && G.supplyQuestsUnlocked(s));
function huntShortcuts(s: G.GameState) {
  const ready = (['repeat', 'daily', 'weekly'] as const).some((kind) =>
    G.supplyQuestList(s, kind).some((quest) => quest.ready));
  const button = (to: Screen, label: string, icon: string, reward = false, shortLabel = label) =>
    `<button class="hunt-shortcut" data-a="go" data-to="${to}" aria-label="${label}${reward ? ', 받을 보상 있음' : ''}">
      ${icon.startsWith('<') ? `<span class="hs-pic" aria-hidden="true">${icon}</span>` : uiIco(icon)}<span>${shortLabel}</span>${reward ? '<i class="sdot" aria-hidden="true"></i>' : ''}</button>`;
  return `<nav class="hunt-shortcuts" aria-label="사냥 바로가기">
    <div>${button('quests', '퀘스트', 'quest', ready)}${button('ach', '업적', 'hero', G.achReadyCount(s) > 0)}${petsReachable(s) ? (() => { const p = G.activePet(s); return button('pets', '펫 우리', p ? petSprite(p.kind, p.grade, { size: 20 }) : itemSprite('egg', { size: 20 }), false, '펫'); })() : ''}${button('notice', '공지', 'book')}${button('giftMail', '우편함', 'menu', giftMailOwner === Cloud.session?.user.id && giftMail.length > 0)}</div>
    <div>${button('rank', '명예의 전당', 'growth', false, '명예 전당')}${button('weekly', '일일 보스', 'power')}${button('coop', '협동 월드보스', 'dungeon', (coop?.claimable.length ?? 0) > 0, '월드보스')}${button('raid4', '4인 레이드', spriteImg(`mon/${R4_BOSSES[r4BossOfWeek()].sprite}`, 20) ?? 'dungeon', false, '레이드')}${button('summon', '뽑기', 'coffin')}${button('events', '이벤트', 'quest')}</div>
  </nav>`;
}
function homeBits() {
  const quest = questPanel();
  return `${Cloud.S2TEST && !(EX && !EX.settings.hunt) ? huntShortcuts(S!) : ''}${quest ? `<div class="homeq">${quest}</div>` : ''}${lampPanel()}`;
}
/** 램프 문지르기: 장비 1개 → 비교 창 (자동이면 알아서 장착·분해) */
let lampAuto = false, lampT = 0, lampResume = false; // lampResume: 좋은 장비로 잠깐 멈춘 자동 → 고르면 다시
let coffinOpening = false;
function lampRub() {
  const s = S!;
  if (coffinOpening) return;
  const before = s.gacha?.total ?? 0;
  const r = G.lampRoll(s);
  const opened = s.gacha?.total ?? 0;
  if (Cloud.S2TEST && r.ok && opened > before) Cloud.logEvent('coffinOpen', `수동 · 누적 ${opened}회`);
  if (!r.ok) { toast(r.msg!, true); lampAuto = false; render(); return; }
  if (r.lvUp) toast(`🎉 석관 진급! Lv.${r.lvUp}`);

  // 수동: 석관 여는 동작(4칸) 뒤에 비교 창
  const img = document.querySelector<HTMLElement>('.lamp .limg');
  if (img && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    coffinOpening = true; img.classList.add('opening');
    setTimeout(() => { coffinOpening = false; modal = { kind: 'lamp' }; commit(); }, 420);
    return;
  }
  modal = { kind: 'lamp' };
  commit();
}
function lampAutoTick() {
  clearTimeout(lampT);
  if (!lampAuto || !S || screen === 'title') return;
  const s = S;
  if ((s.lamp ?? 0) < 1) { lampAuto = false; toast('석관을 다 열었어요'); commit(); return; }
  if (!modal && !s.lampPending) {
    const n = Math.min(G.lampAutoSet(s).n, s.lamp ?? 0);
    const before = s.gacha?.total ?? 0;
    for (let i = 0; i < n; i++) {
      const r = G.lampAutoOne(s);
      const opened = s.gacha?.total ?? 0;
      if (Cloud.S2TEST && r.ok && opened > before && (opened === 1 || opened % 25 === 0)) Cloud.logEvent('coffinOpen', `자동 · 누적 ${opened}회`);
      if (Cloud.S2TEST && r.equipped) Cloud.logEvent('gearEquip', `자동 · ${EQUIP_BY_ID[r.equipped.baseId].name} · 석관 ${opened}회`);
      if (r.lvUp) toast(`🎉 석관 진급! Lv.${r.lvUp}`);
      if (r.equipped) toast(`장착 · ${EQUIP_BY_ID[r.equipped.baseId].name} (전투력 +${fmt(r.gain ?? 0)})`, false, true);
      if (r.stop) { lampAuto = false; lampResume = true; break; }
      if (!r.ok) { lampAuto = false; break; }
    }
    commit();
  }
  if (lampAuto) lampT = window.setTimeout(lampAutoTick, 450);
}
/** 석관 레벨별 등급 확률 표 */
function viewOddsModal() {
  const g = G.gachaState(S!);
  const names = ['일반', '고급', '희귀', '영웅', '전설', '신화'];
  const rows = Array.from({ length: G.GACHA_MAX }, (_, i) => i + 1).map((lv) => `<tr class="${lv === g.lv ? 'me' : ''}"><th>Lv.${lv}</th>${G.gachaWeights(lv).map((p, k) => p ? `<td class="r${k + 1}">${p}%</td>` : '<td class="zero">—</td>').join('')}<td class="small mute">${lv < G.GACHA_MAX ? fmt(G.gachaNeed(lv)) : '-'}</td></tr>`).join('');
  return `<div class="modal" data-a="closeModal"><div class="mbox oddsm" role="dialog" aria-modal="true" aria-label="석관 등급 확률" data-stop>
    <div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">석관 레벨별 등급 확률</h3><button class="btn ghost sm xbtn" data-a="closeModal" aria-label="닫기">✕</button></div>
    <p class="small mute">지금 Lv.${g.lv} · 석관을 「진급」 횟수만큼 열면 다음 레벨. 장비 레벨은 캐릭 레벨 -2~+1로 나와요.</p>
    <div class="otbl"><table><thead><tr><th>석관</th>${names.map((n, k) => `<th class="r${k + 1}">${n}</th>`).join('')}<th>진급</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div></div>`;
}
/** 석관 장비 비교 (버섯커 키우기 비교 창처럼: 현재 장비 / NEW, 오른 수치는 ▲) */
function viewLampModal() {
  const s = S!, e = s.lampPending;
  if (!e) return '';
  const c = G.lampCompare(s, e);
  const pm = G.priceMult(s), big = new Set(['hp', 'atk', 'mag', 'def', 'res']);
  const sv = (x: Equip | undefined) => { const o: Record<string, number> = {}; if (x) for (const [k, v] of Object.entries(equipStats(x))) o[k] = (v as number) * (big.has(k) ? pm : 1); return o; };
  const now = sv(c.cur), nw = sv(e);
  const keys = [...new Set([...Object.keys(nw), ...Object.keys(now)])];
  const rows = (o: Record<string, number>, other?: Record<string, number>) => keys.map((k) => {
    const v = o[k] ?? 0, d = other ? v - (other[k] ?? 0) : 0;
    return `<div class="lrow"><span>${STAT_LABEL[k as StatKey]}</span><b>${v < 100 && v % 1 ? v.toFixed(1) : fmt(v)}${k === 'crit' ? '%' : ''}</b>${other ? (d > 0 ? '<i class="up">▲</i>' : d < 0 ? '<i class="dn">▼</i>' : '<i></i>') : ''}</div>`;
  }).join('');
  const card = (x: Equip | undefined, label: string, other?: Record<string, number>) => `<div class="lpaper ${label === '새 장비' ? 'new' : ''}"><span class="lrib">${label}</span>
    ${x ? `<div class="lhead"><span class="lico r${x.rarity}b">${equipIcon(x, 40)}<small>Lv.${x.ilv ?? 1}</small></span><b class="iname r${x.rarity}">[${RARITY_NAME[x.rarity]}] ${esc(EQUIP_BY_ID[x.baseId].name)}${x.enhance ? ` +${x.enhance}` : ''}</b>${starTag(x)}</div>
      <div class="lstats">${rows(label === '새 장비' ? nw : now, other)}</div>${potSummary(x) ? `<div class="lpot">${potSummary(x)}</div>` : ''}` : '<p class="lempty">비어 있음</p>'}</div>`;
  return `<div class="modal coffin-side"><div class="mbox lampm2" role="dialog" aria-label="석관 장비">
    <div class="coffin-head"><h3 class="coffin-title">장비 비교 · ${SLOT_SHORT[c.slot]}</h3><button class="btn ghost sm" data-a="closeModal" aria-label="비교 접기">접기</button></div>
    <div class="coffin-compare">${card(c.cur, '현재 장비')}${card(e, '새 장비', now)}</div>
    <p class="lgain ${c.gain > 0 ? 'up' : 'down'}">전투력 ${c.gain > 0 ? '+' : ''}${fmt(c.gain)}</p>
    <div class="lbtns"><button class="lb red" data-a="lampScrap">분해<small>강화석 +${G.dismantleValue(e)}</small></button><button class="lb green" data-a="lampKeep">장착</button></div>
  </div></div>`;
}
/** 석관 자동 열기 설정 (버섯커 키우기 「자동 점등」처럼) */
function viewLampAutoModal() {
  const s = S!, a = G.lampAutoSet(s), lv = G.gachaState(s).lv;
  const rs = ([1, 2, 3, 4, 5, 6] as Rarity[]);
  return `<div class="modal" data-a="closeModal"><div class="mbox lautom" role="dialog" aria-modal="true" aria-label="석관 자동 열기" data-stop>
    <h3 class="lautot">자동 열기</h3>
    <div class="lpaper">
      <div class="lopt"><span>장비 등급</span><div class="lsel">${rs.map((r) => `<button class="r${r} ${a.minR === r ? 'on' : ''}" data-a="lampAutoOpt" data-k="minR" data-v="${r}" aria-pressed="${a.minR === r}">${RARITY_NAME[r]}</button>`).join('')}</div><small>이상만 비교 · 아래 등급은 바로 분해</small></div>
      <div class="lopt"><span>한 번에 여는 수</span><div class="lsel">${G.LAMP_AUTO_N.map((o) => lv >= o.lv ? `<button class="${a.n === o.n ? 'on' : ''}" data-a="lampAutoOpt" data-k="n" data-v="${o.n}" aria-pressed="${a.n === o.n}">${o.n}개</button>` : `<button disabled title="석관 Lv.${o.lv}부터">🔒${o.n}<small>Lv.${o.lv}</small></button>`).join('')}</div></div>
      <label class="lchk"><button class="cb ${a.stop ? 'on' : ''}" data-a="lampAutoOpt" data-k="stop" aria-pressed="${a.stop}" aria-label="더 좋은 장비 비교 후 자동 열기 계속">${a.stop ? '✔' : ''}</button><span>더 좋은 장비를 고른 뒤 자동 열기 계속</span></label>
    </div>
    <p class="lwarn">조건에 맞지 않거나 전투력이 낮은 장비는 자동으로 분해해요</p>
    <div class="lbtns"><button class="lb" data-a="closeModal">닫기</button><button class="lb green" data-a="lampAutoGo" ${(s.lamp ?? 0) < 1 ? 'disabled' : ''}>시작</button></div>
  </div></div>`;
}
const TABS: [Screen, string, string, Screen[]][] = [
  ['town', 'power', '사냥', ['town', 'dungeon']],
  ['hero', 'hero', '영웅', ['hero', 'smith', 'refinery', 'forge']],
  ['training', 'growth', '성장', ['training']],
  ['skills', 'skill', '스킬', ['skills', 'skillSummon', 'skillCodex']],
  ['daily', 'dungeon', '던전', ['daily', 'gate', 'tower', 'carddun', 'raid', 'raid4', 'world', 'weekly', 'duel', 'multi']],
  ['shop', 'shop', '상점', ['shop']],
];
/** 탭 빨간 점: 지금 할 수 있는 게 있으면 */
function tabDot(to: Screen, s: G.GameState, me: Character | null) {
  if (!me) return false;
  if (to === 'hero') return canAdvance(me);
  if (to === 'training') return GROWTH.some((g) => growthBuy(g, s.growth?.[g.key] ?? 0, 1, s.gold, growthBandLimit(s.growth)).n > 0);
  if (to === 'skills') return unlockedSkills(me).some((id) => S2_SKILLS[id] && G.canLevelSkill(s, me, id))
    || (!!me.skillCopies && (s.skillBooks ?? 0) > 0);
  if (to === 'gate' || to === 'daily') return DAILIES.some((d) => G.dailyOpen(s, d) && G.dailyLeft(s, d.id) > 0);
  return false;
}
function tabbar() {
  const me = S ? G.hero(S) : null;
  return `<nav class="tabbar" aria-label="메뉴">${TABS.map(([to, ic, n, grp]) => { const on = grp.includes(screen); const open = screenOpen(to); const dot = open && !!S && tabDot(to, S, me ?? null); return `<button class="${on ? 'on' : ''} ${open ? '' : 'locked'}" data-a="go" data-to="${on ? 'town' : to}" aria-current="${on ? 'page' : 'false'}"><i aria-hidden="true" style="background-image:url(./sprites/ui/ico_${ic}.png)"></i><span>${n}</span>${dot ? '<em class="sdot"></em>' : ''}</button>`; }).join('')}</nav>`;
}
function renderNow() {
  if (pz && screen !== 'plaza') plazaLeave();
  if (!S || screen === 'title') {
    document.body.classList.add('shellon', 'titleon'); bgEx = undefined;
    app.innerHTML = viewTitle();
  } else {
    document.body.classList.add('shellon'); document.body.classList.remove('titleon');
    ensureLook(S);
    ensureShell();
    if (!idleShown) { idleShown = true; if (!modal && G.idlePending(S, Date.now(), Cloud.S2TEST).hours >= 1 / 6) modal = { kind: 'idle' }; }
    renderBattle();
    maybeResume();
    if (screen === 'plaza' && pz && document.getElementById('pzbox')?.isConnected) {
      const t = document.querySelector('.top'); if (t) t.outerHTML = topbar();
      const side = document.getElementById('pzside'); if (side) side.innerHTML = plazaSide();
      renderModal(); renderToast();
      return;
    }
    if (screen === 'raid4' && r4?.phase === 'battle' && r4.st && stageMounted()) {
      const t = document.querySelector('.top'); if (t) t.outerHTML = topbar();
      renderModal(); renderToast(); r4UpdateUI();
      return;
    }
    const home = HOME.has(screen);
  const me = G.hero(S);
  const petQuestsOpen = screen === 'pets' && Cloud.S2TEST && G.supplyQuestsUnlocked(S);
  const body = home ? homeBits()
    : !screenOpen(screen) && !petQuestsOpen ? viewClosed(screen)
    : screen === 'events' ? viewEvents() : screen === 'giftMail' ? viewGiftMail() : screen === 'summon' ? viewSummonHub(S) : screen === 'relics' ? viewRelics(S) : screen === 'skillCodex' && me ? viewSkillCodex(me) : screen === 'skillSummon' && me ? viewSkillSummon(S, me) : screen === 'quests' ? viewSupplyQuests() : screen === 'more' ? viewTown() : screen === 'hero' && me ? viewCharModal(me.uid, 'hero') : screen === 'skills' && me ? viewCharModal(me.uid, 'skills') : screen === 'smith' ? viewSmith() : screen === 'refinery' ? viewRefinery() : screen === 'pets' ? viewPets() : screen === 'ach' ? viewAch() : screen === 'avatar' ? viewAvatar() : screen === 'plaza' ? viewPlaza() : screen === 'forge' ? viewForge() : screen === 'daily' ? viewDaily() : screen === 'raid' ? viewRaid()
    : screen === 'shop' ? viewShop() : screen === 'storage' ? viewStorage() : screen === 'training' ? viewTraining() : screen === 'gate' ? viewGate() : screen === 'tower' ? viewTower() : screen === 'admin' ? viewAdmin() : screen === 'notice' ? viewNotice() : screen === 'cards' ? viewCards() : screen === 'rank' ? viewRank() : screen === 'weekly' ? viewWeekly() : screen === 'coop' ? viewCoop() : screen === 'world' ? viewWorld() : screen === 'multi' ? viewMulti() : screen === 'carddun' ? viewCardDun() : screen === 'duel' ? viewDuel() : screen === 'profile' ? viewProfile() : screen === 'raid4' ? viewRaid4() : screen === 'feedback' ? viewFeedback() : viewResult();
    const sh = document.getElementById('shell')!;
    sh.classList.toggle('open', !home); sh.classList.toggle('full', FULL.has(screen));
    document.getElementById('fgw')!.innerHTML = topbar() + (home ? body : `<section class="sheet" id="sheet">${body}</section>`) + tabbar();
    if (screen === 'raid4' && r4?.phase === 'battle' && r4.st) r4Mount();
    if (screen === 'plaza') plazaMount();
    document.querySelector('.hubtabs .on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }
  renderModal();
  renderToast();
  checkPower();
  renderChat();
  renderInvite();
  renderUpdate();
}

/** 전투력 변동 알림: 마을 화면에서 전투력이 바뀌면 +/− 표시 */
let pwRef: { s: unknown; v: number } | null = null;
let pwPop: { from: number; to: number } | null = null;
let pwTimer = 0;
function checkPower() {
  if (!S || screen === 'title' || screen === 'dungeon') { if (!S) pwRef = null; renderPower(); return; }
  const v = G.statePower(S);
  if (pwRef && pwRef.s === S && pwRef.v !== v) {
    pwPop = { from: pwPop ? pwPop.from : pwRef.v, to: v };
    if (pwPop.from === pwPop.to) pwPop = null;
    clearTimeout(pwTimer);
    pwTimer = window.setTimeout(() => { pwPop = null; renderPower(); }, 2400);
  }
  pwRef = { s: S, v };
  renderPower();
}
function renderPower() {
  document.querySelector('.pwpop')?.remove();
  if (!pwPop || !S || screen === 'title') return;
  const d = pwPop.to - pwPop.from, up = d > 0;
  app.insertAdjacentHTML('beforeend', `<div class="pwpop ${up ? 'up' : 'down'}" role="status"><span class="small">전투력</span> ${fmt(pwPop.from)} → <b>${fmt(pwPop.to)}</b> <em>${up ? '▲' : '▼'} ${up ? '+' : '−'}${fmt(Math.abs(d))}</em></div>`);
}
/** 석관 새 장비: 위쪽 알림 없이 바로 오른쪽 비교 창을 연다.
 * 다른 창이 열려 있으면 그 창을 닫은 뒤에 열고, 「접기」로 닫은 장비는 다시 띄우지 않는다(석관을 누르면 다시 열림). */
let lampHidden = '';
function renderEquipmentAlert() {
  app.querySelector('.equipment-alert')?.remove();
  const item = S?.lampPending;
  if (!item || screen === 'title' || modal || coffinOpening || item.uid === lampHidden) return;
  // 채팅을 치는 중에는 비교 창을 미뤘다가 입력칸에서 나오면 연다
  if (document.activeElement instanceof HTMLInputElement && document.activeElement.closest('.chatbox')) return;
  modal = { kind: 'lamp' };
  lastModalKey = JSON.stringify(modal);
}
function renderModal() {
  const boxY = document.querySelector('.mbox')?.scrollTop;
  const sameModal = modal && lastModalKey === JSON.stringify(modal);
  document.querySelector('.modal')?.remove();
  lastModalKey = modal ? JSON.stringify(modal) : '';
  renderEquipmentAlert();
  if (!modal) return;
  app.insertAdjacentHTML('beforeend', modal.kind === 'char' ? viewCharModal(modal.uid) : modal.kind === 'idle' ? viewIdleModal() : modal.kind === 'lamp' ? viewLampModal() : modal.kind === 'huntMap' ? viewHuntMap() : modal.kind === 'odds' ? viewOddsModal() : modal.kind === 'lampAuto' ? viewLampAutoModal() : modal.kind === 'result' ? viewResultModal() : modal.kind === 'coopBattle' && coopScene ? viewCoopBattle(coopScene) : viewSaveModal());
  if (sameModal && boxY != null) { const b = document.querySelector('.mbox'); if (b) b.scrollTop = boxY; }
}
let lastModalKey = '';

// ───────── 이벤트 ─────────
app.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement;
  // 카드 안 드롭다운을 누를 때 카드 동작(상세 열기)이 같이 일어나지 않게
  if (target.closest('select')) return;
  // 툴팁: 탭으로 열고 닫기 (버튼 안의 태그는 버튼 동작 우선)
  const tipEl = target.closest<HTMLElement>('[data-tip]');
  document.querySelectorAll('.tip-on').forEach((x) => { if (x !== tipEl) x.classList.remove('tip-on'); });
  if (tipEl && !tipEl.closest('button')) { tipEl.classList.toggle('tip-on'); return; }
  const el = target.closest<HTMLElement>('[data-a]');
  if (!el) return;
  if (el.dataset.a === 'closeModal' && target.closest('[data-stop]') && !target.closest('button')) return;
  if (el.tagName === 'SELECT') return;
  const d = el.dataset;
  const s = S;
  curAction = d.a ?? '';
  switch (d.a) {
    case 'retryEntry': if (S2_ENTRY && Cloud.session && !entryLoading) void enterAccount(); break;
    case 'newGame': {
      if (S2_ENTRY && (!Cloud.session || entryLoading || entryFailed || lastSave || S)) break;
      const name = (document.getElementById('heroName') as HTMLInputElement).value.trim().slice(0, 8) || '용사';
      S = G.newGame(name, newJob, Cloud.S2TEST); if (Cloud.S2TEST) Cloud.logEvent('characterCreated', JOBS[newJob].name); G.huntState(S).on = true; ensureLook(S); screen = 'town'; commit(); break;
    }
    case 'pxSet': case 'pxDye': {
      const c = s!.roster.find((x) => x.uid === d.uid);
      if (!c?.look) break;
      const k = d.k as string;
      c.look = d.a === 'pxSet' ? { ...c.look, [k]: d.v ?? '' } : { ...c.look, dye: { ...c.look.dye, [k]: d.v! } };
      skKey = ''; commit(); break;
    }
    case 'pickJob': { const v = (document.getElementById('heroName') as HTMLInputElement | null)?.value; newJob = d.v as BaseJob; render(); const el = document.getElementById('heroName') as HTMLInputElement | null; if (el && v !== undefined) el.value = v; break; }
    case 'continue': S = lastSave; screen = 'town'; commit(); break;
    case 'go': if (Cloud.S2TEST && (d.to === 'avatar' || d.to === 'plaza')) break; selectedDailyId = null; if (d.to === 'forge' && screen === 'raid') forgeSet = RAID_SET;
      screen = d.to as Screen; modal = null; boardConfirm = null;
      if (screen === 'gate') gateRegion = null;
      if (screen === 'weekly') void loadWeekly();
      if (screen === 'notice') void loadNoticesNow();
      if (screen === 'giftMail') void refreshGiftMail();
      if (screen === 'duel') { duelLast = null; loadDuelLog(); }
      if (screen === 'rank' && Cloud.S2TEST) void loadHourlyHall(true);
      render(); window.scrollTo(0, 0); break;
    case 'openChar': confirmDismiss = null; charSlot = null; CHAR_TAB = 'equip'; modal = { kind: 'char', uid: d.uid! }; renderModal(); break;
    case 'charTab': if (Cloud.S2TEST && d.v === 'cos') break; CHAR_TAB = d.v as typeof CHAR_TAB; rr(); break;
    case 'charSlot': charSlot = charSlot === d.v ? null : d.v as EquipSlot; rr(); break;
    case 'openSave': modal = { kind: 'save' }; renderModal(); break;
    case 'closeModal': if (modal?.kind === 'lamp' && s?.lampPending) lampHidden = s.lampPending.uid; modal = null; render(); break;
    case 'setRow': commit(G.setRow(s!, d.uid!, d.v as Row)); break;
    case 'setTarget': commit(G.setTarget(s!, d.uid!, d.v as TargetPref)); break;
    case 'advance': commit(G.advance(s!, d.uid!, d.job as any)); break;
    case 'showUnownedSkills': showUnownedSkills = !showUnownedSkills; rr(); break;
    case 'skillCollectionKind': if (d.v === 'active' || d.v === 'passive') { skillCollectionKind = d.v; rr(); } break;
    case 'gemAskNo': gemAsk = null; render(); break;
    case 'relicDraw': {
      if (askGems(s!, 'relic', Number(d.v), d.gems === '1')) break;
      const result = G.drawRelics(s!, Number(d.v), d.gems === '1');
      if (result.pulls) relicPulls = result.pulls;
      commit(result);
      break;
    }
    case 'skillDraw': {
      if (askGems(s!, 'skill', Number(d.v), d.gems === '1')) break;
      const result = G.drawSkills(s!, d.uid!, Number(d.v), d.gems === '1');
      if (result.pulls) {
        skillPulls = result.pulls;
        if (Cloud.S2TEST) Cloud.logEvent('skillDraw', `${d.v}회 · 누적 ${s?.cnt?.skillDraw ?? 0}회 · 신규 ${result.pulls.filter((p) => p.learned).length}종`);
      }
      commit(result);
      break;
    }
    case 'skillLevelAll': commit(G.levelAllSkills(s!, d.uid!)); break;
    case 'skillLv': commit(G.levelSkill(s!, d.uid!, d.v!)); break;
    case 'skillSel': skillSel = skillSel === Number(d.i) ? null : Number(d.i); rr(); break;
    case 'skillEquip': { const r = G.equipSkill(s!, d.uid!, d.v!, Number(d.i)); skillSel = null; commit(r); break; }
    case 'skillUp': G.moveSkill(s!, d.uid!, Number(d.i), -1); commit(); break;
    case 'skillDown': G.moveSkill(s!, d.uid!, Number(d.i), 1); commit(); break;
    case 'unequipE': commit(G.unequip(s!, d.uid!, d.slot as EquipSlot)); break;
    case 'unequip': commit(G.unequip(s!, d.uid!, d.slot as EquipSlot)); break;
    case 'enhance': commit(G.enhanceEquip(s!, d.e!, useBlessing)); if (s && s.blessings === 0) useBlessing = false; break;
    case 'dismantle': commit(G.dismantle(s!, d.e!)); break;
    case 'toggleBless': useBlessing = (el as HTMLInputElement).checked; render(); break;
    case 'buyPotion': commit(G.buyPotion(s!, d.id!, Number(d.n ?? 1))); break;
    case 'buyBless': commit(G.buyBlessing(s!, Number(d.n ?? 1))); break;
    case 'sell': commit(G.sellEquip(s!, d.e!)); break;
    case 'pickPotion': {
      const id = d.id!;
      if (gatePotions.includes(id)) gatePotions = gatePotions.filter((x) => x !== id);
      else if (gatePotions.length < MAX_POTIONS) gatePotions.push(id);
      else toast(`물약은 최대 ${MAX_POTIONS}종까지`, true);
      render(); break;
    }
    case 'depart': startRun(); break;
    case 'pickFloor': if (s) { s.settings.startFloor = Number(d.v); if (s.settings.targetFloor < s.settings.startFloor) s.settings.targetFloor = Math.min(MAX_FLOOR, s.settings.startFloor + 2); commit(); } break;
    case 'unequipAll': commit(G.unequipAll(s!, d.uid!)); break;
    case 'unequipParty': commit(G.unequipParty(s!)); break;
    case 'autoEquip': commit(G.autoEquip(s!, d.uid!)); break;
    case 'autoEquipParty': commit(G.autoEquipParty(s!)); break;
    case 'buyPack': commit(G.buyPack(s!, Number(d.n))); break;
    case 'buyDeal': commit(G.buyDeal(s!, Number(d.i))); break;
    case 'buyStones': commit(G.buyStones(s!, Number(d.n))); break;
    case 'train': commit(G.train(s!, d.uid!)); break;
    case 'growStep': growthStep = Number(d.v) as typeof growthStep; render(); break;
    case 'growBuy': commit(G.buyGrowth(s!, d.v as GrowthKey, growthStep || 1e9)); break;
    case 'refine': commit(G.refine(s!, d.e!)); break;
    case 'craft': commit(G.craftSet(s!, d.id!)); break;
    case 'forgeSet': forgeSet = d.v!; render(); break;
    case 'forgeJob': forgeJob = d.v as BaseJob; render(); break;
    case 'buyEgg': {
      if (Cloud.S2TEST && askGems(s!, 'pet', Number(d.n ?? 1), d.gems === '1')) break;
      commit(G.buyEggs(s!, Number(d.n ?? 1), Cloud.S2TEST, d.gems === '1'));
      break;
    }
    case 'fbCat': fbCat = d.v as Cloud.FeedbackCat; render(); break;
    case 'balCopy': { const t = adBal?.text ?? ''; void navigator.clipboard?.writeText(t).then(() => say('밸런스 통계를 복사했어요'), () => { window.prompt('복사해서 붙여넣으세요', t); }); break; }
    case 'fbCopy': { const t = fbCopyText(adFb.filter((f) => f.status === 'new')); void navigator.clipboard?.writeText(t).then(() => say('새 요청을 복사했어요'), () => { window.prompt('복사해서 붙여넣으세요', t); }); break; }
    case 'potTable': {
      potTab.open = true; potTab.uid = d.e ?? '';
      const e = d.e ? G.findEquip(s!, d.e)?.e ?? null : null;
      if (e) { const b = EQUIP_BY_ID[e.baseId]; potTab.slot = potSlot(b.slot); potTab.tier = b.tier; potTab.add = d.v === 'add'; }
      render(); if (e) document.querySelector('.pottab')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
    }
    case 'potTableClose': potTab.open = false; potTab.uid = ''; render(); break;
    case 'potSlot': potTab.slot = d.v as PotSlot; potTab.uid = ''; render(); break;
    case 'potAdd': potTab.add = d.v === '1'; render(); break;
    case 'ticketBuy': commit(G.buyTicket(s!, d.v as G.TicketId)); break;
    case 'ticketUse': if (d.v === 'wb') wbTicket(); else commit(G.useTicket(s!, d.v as 'daily')); break;
    case 'jobResetAsk': confirmJobReset = d.uid ?? null; render(); break;
    case 'jobResetNo': confirmJobReset = null; render(); break;
    case 'jobReset': confirmJobReset = null; commit(G.resetJob(s!, d.uid!)); break;
    case 'pzEmo': if (pz?.run && EMOTES.includes(d.v!)) { pz.ch.send('emo', { id: myId(), e: d.v }); pz.run.emote(d.v!); } break;
    case 'pzClose': pzPick = null; render(); break;
    case 'avTab': avTab = d.v as typeof avTab; cosConfirm = null; render(); break;
    case 'avSet': commit(G.setAvatarLook(s!, d.k as never, d.v ?? '')); break;
    case 'cosAsk': cosConfirm = d.v ?? null; render(); break;
    case 'cosCancel': cosConfirm = null; render(); break;
    case 'cosBuy': cosConfirm = null; commit(G.buyCos(s!, d.v!)); break;
    case 'cosWear': commit(G.wearCos(s!, d.t!, d.k as CosKind, d.v || null)); break;
    case 'achClaim': commit(G.claimAch(s!, d.v)); break;
    case 'achMs': commit(G.claimAchMs(s!)); break;
    case 'achCat': achCat = d.v as typeof achCat; render(); break;
    case 'setTitle': commit(G.setTitle(s!, d.v || null)); break;
    case 'petEvolve': commit(G.evolvePet(s!, d.id!)); break;
    case 'upgrade': commit(G.upgradeEquip(s!, d.e!, sfProtect)); if (s && (s.mythEss ?? 0) < G.SF_PROTECT_ESS) sfProtect = false; break;
    case 'toggleSfProtect': sfProtect = (el as HTMLInputElement).checked; render(); break;
    case 'petUse': petSel = null; commit(G.setActivePet(s!, d.id!)); break;
    case 'petSel': petSel = petSel === d.id ? null : d.id!; render(); break;
    case 'petOdds': petOdds = !petOdds; render(); break;
    case 'petGrade': petGradeF = Number(d.v) || 0; petSel = null; render(); break;
    case 'petSellLow': commit(G.sellPetsUpTo(s!, 2)); break;
    case 'petSell': petSel = null; commit(G.sellPet(s!, d.id!)); break;
    case 'refineAdd': commit(G.refineAdd(s!, d.e!)); break;
    case 'refineView': refineView = d.v as GroupView; render(); break;
    case 'bulkR': { const r = Number(d.r) as Rarity; if (bulkR.has(r)) bulkR.delete(r); else bulkR.add(r); render(); break; }
    case 'bulkKeep': bulkKeepEnh = (el as HTMLInputElement).checked; render(); break;
    case 'bulkSell': case 'bulkDis': {
      if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = '한 번 더 누르면 실행'; break; }
      const f = { rarities: [...bulkR], keepEnhanced: bulkKeepEnh };
      commit(d.a === 'bulkSell' ? G.bulkSell(s!, f) : G.bulkDismantle(s!, f)); break;
    }
    case 'towerGo': startTowerRun(); break;
    case 'cardDunGo': startCardDunRun(d.v as CardDunDiff); break;
    case 'authMode': authMode = d.v as 'login' | 'signup'; authErr = ''; render(); break;
    case 'logout': void logout(); break;
    case 'rankKind': rankKind = d.v as Cloud.RankKind; render(); break;
    case 'rankRefresh': if (Cloud.S2TEST) void loadHourlyHall(true); else void loadRanks(true); break;
    case 'chatToggle': chatOpen = !chatOpen; if (chatOpen && chatTab === 'chat') chatUnread = 0; renderChat(); break;
    case 'chatTab': chatTab = d.v as 'chat' | 'friends' | 'online'; if (chatTab === 'chat') chatUnread = 0; renderChat(); break;
    case 'friendAdd': Cloud.requestFriend(d.v!).then(async (e) => { if (e) toast(e, true); else { say('친구 요청을 보냈어요'); friends = await Cloud.loadFriends(); renderChat(); } }); break;
    case 'friendAccept': Cloud.acceptFriend(Number(d.v)).then(async () => { friends = await Cloud.loadFriends(); renderChat(); toast('친구가 됐어요'); }); break;
    case 'friendRemove': Cloud.removeFriend(Number(d.v)).then(async () => { friends = await Cloud.loadFriends(); renderChat(); }); break;
    case 'weeklyStrike': if (Cloud.S2TEST) startPersonalWeeklyRun(); break;
    case 'wbAttack': wbAttack(); break;
    case 'coopStrike': void coopStrike(); break;
    case 'coopBattleSkip': if (coopScene) finishCoopBattle(coopScene); break;
    case 'coopBattleClose': coopScene = null; modal = null; render(); break;
    case 'coopClaim': void coopClaim(d.v!); break;
    case 'coopRefresh': coopGot = null; coopLast = null; void loadCoop(); break;
    case 'wbRefresh': loadWB(true); break;
    case 'wbClaim': wbClaim(Number(d.v)); break;
    case 'mMax': mMax = Number(d.v); render(); break;
    case 'mRooms': refreshRooms(); break;
    case 'mCreate': (async () => { mBusy = true; render(); const r = await Cloud.createRoom(mFloor, mMax); mBusy = false; if (r.error) { toast(r.error, true); render(); return; } await enterRoom(r.id!); })(); break;
    case 'mJoin': (async () => { const e = await Cloud.joinRoom(d.v!); if (e) { toast(e, true); refreshRooms(); return; } await enterRoom(d.v!); })(); break;
    case 'mLeave': (async () => { const host = roomSt?.room.host === Cloud.session?.user.id; await Cloud.leaveRoom(myRoom!, host); myRoom = null; roomSt = null; roomLog = []; Cloud.watchRoom(null, () => {}); refreshRooms(); })(); break;
    case 'mPick': {
      const uid = d.uid!; const isHost = roomSt?.room.host === Cloud.session?.user.id;
      const max = slotsFor(Math.max(roomSt?.members.length ?? 1, 1), isHost);
      if (mPick.includes(uid)) mPick = mPick.filter((x) => x !== uid);
      else if (mPick.length < max) mPick = [...mPick, uid];
      else { toast(`${max}명까지 데려갈 수 있어요`, true); break; }
      render(); mSync(false); break;
    }
    case 'mReady': { const meM = roomSt?.members.find((m) => m.user_id === Cloud.session?.user.id); if (!mPick.length) { toast('캐릭터를 불러오지 못했어요', true); break; } if (S) saveGameNow(S); mSync(!meM?.ready); break; }
    case 'mStart': (async () => { if (!mPick.length) { toast('캐릭터를 불러오지 못했어요', true); return; } mBusy = true; render(); await mSync(true); if (S) await saveGameNow(S); const r = await Cloud.multiCall({ action: 'start', room: myRoom }); mBusy = false; if (r?.error) { toast(r.error, true); render(); return; } refreshRoom(); })(); break;
    case 'mKick': if (myRoom) Cloud.kickMember(myRoom, d.v!).then(() => refreshRoom()); break;
    case 'mDelete': Cloud.deleteRoom(d.v!).then(() => { toast('방을 삭제했어요'); refreshRooms(); }); break;
    case 'mSpeed': if (myRoom) Cloud.setRoomSpeed(myRoom, Number(d.v)).then(() => refreshRoom()); break;
    case 'mInvite': if (myRoom && roomSt) { Cloud.sendInvite(d.v!, myRoom, roomSt.room.floor); say('초대를 보냈어요'); } break;
    case 'mInviteJoin': (async () => { invitePending = null; renderInvite(); const e = await Cloud.joinRoom(d.v!); if (e) { toast(e, true); return; } screen = 'multi'; await enterRoom(d.v!); render(); })(); break;
    case 'mInviteNo': invitePending = null; renderInvite(); break;
    case 'codexGrade': codexGrade = Number(d.v) as Grade | 0; render(); break;
    case 'adTab': adTab = d.v as typeof adTab; render(); adLoad(adTab); break;
    case 'adRefresh': adLoad(adTab, true); break;
    case 'adSort': adSort = d.v as typeof adSort; render(); break;
    case 'adUser': adOpenUser(d.v!); break;
    case 'adClose': adSel = null; render(); break;
    case 'adUTab': adUTab = d.v as typeof adUTab; render(); break;
    case 'noop': break;
    case 'adMute': { const u = adUsers.find((x) => x.id === d.v); if (u) Cloud.adminSet(u.id, !u.muted, u.is_admin).then((e) => { if (e) toast(e, true); else { u.muted = !u.muted; say(u.muted ? '채팅 금지' : '채팅 금지 해제'); render(); } }); break; }
    case 'adAdmin': { const u = adUsers.find((x) => x.id === d.v); if (u) Cloud.adminSet(u.id, u.muted, !u.is_admin).then((e) => { if (e) toast(e, true); else { u.is_admin = !u.is_admin; say(u.is_admin ? '관리자 지정' : '관리자 해제'); render(); } }); break; }
    case 'adDelChat': Cloud.adminDeleteChat(Number(d.v)).then(() => { adChats = adChats.filter((m) => m.id !== Number(d.v)); chatMsgs = chatMsgs.filter((m) => m.id !== Number(d.v)); render(); say('삭제했어요'); }); break;
    case 'reload': if (S) saveGameNow(S).finally(() => location.reload()); else location.reload(); break;
    case 'noticeTab': noticeTab = d.v as typeof noticeTab; render(); break;
    case 'noticeNew': noticeEdit = { kind: 'patch', title: '', body: '', pinned: false }; render(); break;
    case 'noticeCancel': noticeEdit = null; render(); break;
    case 'noticeEditBtn': noticeEdit = { ...notices.find((n) => n.id === Number(d.v)) }; render(); window.scrollTo(0, 0); break;
    case 'noticeDel': if (confirmDel === d.v) { Cloud.deleteNotice(Number(d.v)).then(() => { confirmDel = ''; say('삭제했어요'); loadNoticesNow(); }); } else { confirmDel = d.v!; say('한 번 더 누르면 삭제돼요'); } break;
    case 'autoEnh': curAction = 'autoEnh'; commit(G.autoEnhance(s!, d.e!, Number(d.v), useBlessing)); if (s && s.blessings === 0) useBlessing = false; break;
    case 'cardTab': cardTab = d.v as typeof cardTab; cardSel = null; cardZoom = null; deckOpts = null; render(); break;
    case 'cardSetF': cardSet = d.v!; render(); break;
    case 'lootOpen': lootOpen = !lootOpen; render(); break;
    case 'lootProc': commit(G.processUids(s!, (d.u ?? '').split(',').filter(Boolean), d.v as 'sell' | 'dismantle')); break;
    case 'autoLoot': {
      const a = s!.autoLoot ?? { on: false, rarities: [1, 2] as Rarity[], mode: 'dismantle' as const };
      if (d.v === 'toggle') G.setAutoLoot(s!, { on: !a.on });
      else if (d.v === 'mode') G.setAutoLoot(s!, { mode: d.m as 'sell' | 'dismantle' });
      else { const r = Number(d.r) as Rarity; G.setAutoLoot(s!, { rarities: a.rarities.includes(r) ? a.rarities.filter((x) => x !== r) : [...a.rarities, r] }); }
      commit(); break;
    }
    case 'duelPick': { const u = d.uid!; duelPick = duelPick.includes(u) ? duelPick.filter((x) => x !== u) : duelPick.length >= duelSize ? [...duelPick.slice(1), u] : [...duelPick, u]; render(); break; }
    case 'duelGo': startDuel(d.v!, d.n ?? ''); break;
    case 'profile': openProfile(d.v!); break;
    case 'profOpen': profOpen = profOpen === d.v ? null : d.v!; render(); break;
    case 'profCard': cardZoom = d.v!; render(); break;
    case 'profDuel': if (prof) { screen = 'duel'; duelLast = null; loadDuelLog(); render(); window.scrollTo(0, 0); } break;
    case 'rosterSort': rosterSort = d.v as RosterSort; try { localStorage.setItem('rpg-sort', rosterSort); } catch { /* 저장 불가 */ } render(); break;
    case 'r4Quick': quickMatch(d.v as R4Diff); break;
    case 'r4Ai': r4FillAi(); break;
    case 'r4Create': { const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); r4Open(code, true, d.v as R4Diff); break; }
    case 'r4ClaimNow': if (r4?.result?.pending && S) { r4.result = { ...r4.result, pending: false, lines: G.claimR4(S, r4.diff, r4.result.frac, false, r4.boss) }; commit(); } break;
    case 'r4ClaimSkip': if (r4?.result?.pending) { r4.result = { ...r4.result, pending: false, lines: ['보상을 받지 않았어요 · 오늘 기회가 그대로 남아 있어요'] }; render(); } break;
    case 'r4Leave': r4Leave(); render(); break;
    case 'r4qc': r4Qc(Number(d.v)); break;
    case 'r4Pick': if (r4 && !r4.ready) { r4.pick = d.uid!; r4Track(); render(); } break;
    case 'r4Ready': if (r4) { r4.ready = !r4.ready; if (r4.ready) r4SendChar(); r4Track(); render(); } break;
    case 'abyssPick': abyssPick = Number(d.v); render(); break;
    case 'r4Diff': if (r4?.host) { r4.diff = d.v as R4Diff; r4.ch.send('diff', { diff: r4.diff }); r4Track(); render(); } break;
    case 'r4Start': r4Start(); break;
    case 'r4Skill': r4Choose(d.v ?? ''); break;
    case 'r4Invite': if (r4) { Cloud.sendR4Invite(d.v!, r4.code, r4.diff); say('초대를 보냈어요'); } break;
    case 'r4InviteJoin': if (r4Invite) { const p = r4Invite; r4Invite = null; renderR4Invite(); r4Open(p.code, false, p.diff as R4Diff); } break;
    case 'r4InviteNo': r4Invite = null; renderR4Invite(); break;
    case 'giftMailRefresh': void refreshGiftMail(); break;
    case 'giftMailClaim': void claimGiftMail(Number(d.v)); break;
    case 'mailSend': sendMailItem(d.e!); break;
    case 'mailClaim': claimMails([Number(d.v)]); break;
    case 'mailClaimAll': claimMails(mailbox.map((m) => m.id)); break;
    case 'idleClaim': modal = null; commit(G.claimIdle(s!, Cloud.S2TEST)); break;
    case 'chest': commit(G.claimChest(s!, Number(d.v))); break;
    case 'deckAuto': {
      if (d.v === 'close') { deckOpts = null; render(); break; }
      const o = G.autoDeckOptions(s!);
      if (!o.length) break;
      if (o.length === 1 || !o.some((x) => x.bonuses.length)) { deckOpts = null; commit(G.applyDeck(s!, o[0].deck)); break; }
      deckOpts = o; render(); break;
    }
    case 'deckApply': { const o = deckOpts?.[Number(d.i)]; deckOpts = null; if (o) commit(G.applyDeck(s!, o.deck)); else render(); break; }
    case 'cardZoom': cardZoom = d.v || null; render(); break;
    case 'cardSel': cardSel = cardSel === d.v ? null : d.v!; render(); if (cardSel) document.querySelector('.cdetail')?.scrollIntoView({ block: 'nearest' }); break;
    case 'cardDeck': curAction = 'cardDeck'; commit(G.toggleDeck(s!, d.v!)); break;
    case 'cardAwaken': curAction = 'cardAwaken'; commit(G.awakenCard(s!, d.v!)); break;
    case 'cardOpen': curAction = 'cardOpen'; commit(G.openCardPacks(s!, Number(d.v))); break;
    case 'claimQuest': commit(G.claimQuest(s!, Cloud.S2TEST)); break;
    case 'supplyTab':
      if (d.v === 'repeat' || d.v === 'daily' || d.v === 'weekly') { supplyTab = d.v; render(); }
      break;
    case 'supplyClaim':
      if (d.v === 'repeat' || d.v === 'daily' || d.v === 'weekly') commit(G.claimSupplyQuest(s!, d.v, d.id ?? ''));
      break;
    case 'guideRoute': {
      const route = G.currentQuest(s!, Cloud.S2TEST)?.route;
      if (!route || route !== d.v) break;
      selectedDailyId = route === 'archive' || route === 'crypt' ? route : null;
      screen = selectedDailyId ? 'daily' : route === 'training' ? 'training' : route === 'skills' ? 'skills' : 'town';
      render();
      if (route === 'coffin') document.querySelector<HTMLButtonElement>('.lamp')?.focus();
      break;
    }
    case 'whFilter': whFilter = d.v as WhFilter; render(); break;
    case 'whOpen': whOpen = whOpen === d.e ? null : d.e!; render(); break;
    case 'smithView': smithView = d.v as GroupView; render(); break;
    case 'setMode': if (s) { s.settings.mode = d.v as 'advance' | 'repeat'; commit(); } break;
    case 'raidDiff': raidDiff = d.v as RaidDiff; render(); break;
    case 'raidGo': startRaidRun(); break;
    case 'dailyDetail': {
      const dungeon = DAILY_BY_ID[d.id!];
      if (!dungeon || !dailyAvailable(dungeon, S2_OPEN.dungeon) || !G.dailyOpen(s!, dungeon)) break;
      selectedDailyId = dungeon.id;
      render();
      break;
    }
    case 'dailyStage': dailyStage[d.id!] = Number(d.v); render(); break;
    case 'dailySweep': commit(G.sweepDaily(s!, d.id!, Number(d.v))); break;
    case 'dailyGo': startDailyRun(d.id!, Number(d.v)); break;
    case 'pickRegion': if (s) {
      gateRegion = d.v || null;
      const r = REGIONS.find((x) => x.id === gateRegion);
      if (r?.floors) { s.settings.startFloor = Math.max(r.floors[0], Math.min(r.floors[1], G.maxStartFloor(s))); s.settings.targetFloor = Math.min(r.floors[1], s.settings.startFloor + 2); }
      render(); window.scrollTo(0, 0);
    } break;
    case 'speed': gSet(gRun); speed = Number(d.v) as 1 | 2 | 0; skKey = ''; renderSkbar(); document.querySelectorAll('.speed button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.v === d.v)); break;
    case 'toggleAuto':
      if (EX) {
        EX.settings.auto = (el as HTMLInputElement).checked;
        if (EX.settings.auto && phase === 'between' && lastFloor) afterFloor(lastFloor);
      }
      break;
    case 'nextFloor': if (EX) { EX.next(); playFloor(); } break;
    case 'retreat':
      if (EX && !EX.settings.multi && !EX.settings.duel) {
        // 현재 층의 시뮬레이션 결과는 이미 확정됐고, 화면 재생만 중단한다.
        EX.finish('manual');
        phase = 'done';
        endRun();
      }
      break;
    case 'endRun': endRun(); break;
    case 'resultRetry': modal = null; if (d.v === 'tower') startTowerRun(); else startDailyRun(d.id!, Number(d.v)); break;
    case 'huntStart': if (Cloud.S2TEST && s) Cloud.logEvent('huntStart', G.curTier(s) ? tierLabel(G.curTier(s), G.huntNext(s)) : `${G.maxStartFloor(s)}층`); startHuntRun(); break;
    case 'lampRub': lampRub(); break;
    case 'lampOdds': modal = { kind: 'odds' }; renderModal(); break;
    case 'lampCompare': if (s?.lampPending) { modal = { kind: 'lamp' }; renderModal(); } break;
    case 'lampKeep': case 'lampScrap': {
      const e = s!.lampPending;
      const r = G.lampResolve(s!, d.a === 'lampKeep');
      if (Cloud.S2TEST && r.ok && d.a === 'lampKeep' && e) Cloud.logEvent('gearEquip', `석관 · ${EQUIP_BY_ID[e.baseId].name}`);
      if (r.msg) toast(r.msg, !r.ok, true);
      if (!r.ok) break;
      modal = null;
      if (lampResume) {
        lampResume = false;
        lampAuto = true;
        lampT = window.setTimeout(lampAutoTick, 450);
      }
      commit(); break;
    }
    case 'lampAuto': if (lampResume) { lampResume = false; render(); break; } lampAuto = !lampAuto; if (lampAuto) lampAutoTick(); render(); break;
    case 'lampAutoSet': modal = { kind: 'lampAuto' }; renderModal(); break;
    case 'lampAutoOpt': { const a = G.lampAutoSet(s!); if (d.k === 'minR') a.minR = Number(d.v); else if (d.k === 'n') a.n = Number(d.v); else if (d.k === 'stop') a.stop = !a.stop; saveGame(s!); renderModal(); break; }
    case 'lampAutoGo': modal = null; lampAuto = true; lampAutoTick(); render(); break;
    case 'gearSlot': CHAR_TAB = 'equip'; charSlot = d.v as EquipSlot; screen = 'hero'; render(); break;
    case 'skAuto': { const h = G.huntState(s!); h.autoSkill = h.autoSkill === false; saveGame(s!); renderSkbar(); toast(h.autoSkill ? '스킬 자동 사용' : '스킬은 직접 눌러서만 써요'); break; }
    case 'skCast': {
      const u = heroUnit();
      if (!EX || !u || !u.alive) { toast('사냥 중일 때 쓸 수 있어요', true); break; }
      if (!EX.steppable || EX.settings.multi) { toast('이 전투에서는 자동으로만 써요', true); break; }
      const me = s && G.hero(s);
      if (!me || !activeSkillSlots(me).some((slot) => slot.skillId === d.v)) break;
      if (skLeft(d.v!) > 0) { toast(`쿨타임 ${skLeft(d.v!).toFixed(1)}초`, true); break; }
      manualQ = manualQ === d.v ? null : d.v!; updSkCd(); break;
    }
    case 'huntAutoBoss': {
      const h = G.huntState(s!); h.autoBoss = !h.autoBoss; if (h.autoBoss) h.drop = 0; saveGame(s!);
      // 실시간 사냥: 켜면 바로 다음 층 보스 소환, 끄면 그 층 몹 사냥
      if (EX?.rt) {
        if (h.autoBoss) { EX.settings.huntFarm = false; const nf = G.huntNext(s!); if (EX.floor !== nf) { EX.floor = nf; EX.rt.ctx.floor = nf; } EX.rtSummonBoss(); }
        else EX.rtToFarm();
        rtKey = ''; rtDctl(EX); break;
      }
      // 켜면 바로 보스 층 도전, 끄면 바로 그 층 사냥으로
      if (EX?.settings.hunt && !!EX.settings.huntFarm === h.autoBoss) { playToken++; EX.finish('manual'); const ex = EX; G.finishExpedition(s!, ex); liveGold = 0; EX = null; startHuntRun(); }
      else renderDctl();
      break;
    }
    case 'huntMap': modal = { kind: 'huntMap' }; render(); break;
    case 'huntTier': {
      const next = Number(d.v);
      if (!s || next === G.curTier(s)) break;
      const r = G.setTier(s, next);
      if (!r.ok) { toast(r.msg, true); break; }
      modal = null;
      if (EX?.settings.hunt) {
        playToken++;
        EX.finish('manual');
        G.finishExpedition(s, EX);
        liveGold = 0;
        EX = null;
        startHuntRun();
      } else {
        bgEx = undefined;
        saveGame(s);
        render();
      }
      floorPop(`${TIERS[next].name} 단계`, `${huntLocation(next, G.huntStartFloor(s))}부터`);
      break;
    }
    case 'huntBoss': if (EX?.settings.hunt) { if (Cloud.S2TEST) Cloud.logEvent('huntBoss', `${EX.floor}층`); playToken++; EX.finish('manual'); const ex = EX; G.finishExpedition(s!, ex); liveGold = 0; EX = null; startHuntRun(true); } break;
    case 'copySave': {
      const t = document.getElementById('saveOut') as HTMLTextAreaElement;
      navigator.clipboard?.writeText(t.value).then(() => say('복사했어요'), () => { t.select(); say('코드를 선택했어요. 직접 복사해 주세요'); });
      break;
    }
    case 'importSave': {
      const v = (document.getElementById('saveIn') as HTMLTextAreaElement).value;
      const loaded = importSave(v);
      if (!loaded) { toast('코드를 읽을 수 없어요', true); break; }
      S = loaded; modal = null; screen = 'town'; commit({ ok: true, msg: '불러왔어요' }); break;
    }
    case 'wipe':
      if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = '정말 지울까요? 한 번 더 누르기'; break; }
      wipeSave(); S = null; lastSave = null; modal = null; screen = 'title'; render(); break;
  }
});

app.addEventListener('input', (ev) => {
  const t = ev.target as HTMLInputElement;
  if (t.id === 'chatIn') chatDraft = t.value;
  if (t.id === 'friendIn') friendDraft = t.value;
  if (t.id === 'roomIn') roomDraft = t.value;
  if (t.id === 'adQ') { adQ = t.value; const pos = t.selectionStart; render(); const n = document.getElementById('adQ') as HTMLInputElement | null; if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
});
// 채팅 입력을 마치면 미뤄 둔 새 장비 비교 창을 연다
app.addEventListener('focusout', (ev) => {
  const t = ev.target as HTMLElement;
  if (S?.lampPending && !modal && t.closest?.('.chatbox')) setTimeout(() => { if (!modal && !(document.activeElement instanceof HTMLInputElement && document.activeElement.closest('.chatbox'))) render(); }, 0);
});
app.addEventListener('submit', (ev) => {
  const f = ev.target as HTMLElement;
  if (f.dataset.form === 'auth') { ev.preventDefault(); if (!authBusy) submitAuth(); }
  if (f.dataset.form === 'chat') { ev.preventDefault(); submitChat(); }
  if (f.dataset.form === 'feedback') { ev.preventDefault(); if (!fbBusy) submitFeedback(f as HTMLFormElement); }
  if (f.dataset.form === 'notice') {
    ev.preventDefault();
    const fd = new FormData(f as HTMLFormElement);
    const n = { id: noticeEdit?.id, kind: String(fd.get('kind')), title: String(fd.get('title') ?? '').trim(), body: String(fd.get('body') ?? ''), pinned: fd.get('pinned') === 'on' };
    if (!n.title) { toast('제목을 넣어주세요', true); return; }
    Cloud.saveNotice(n).then((e) => { if (e) toast(e, true); else { noticeEdit = null; say(n.id ? '수정했어요' : '공지를 올렸어요'); loadNoticesNow(); } });
  }
  if (f.dataset.form === 's2gift' && adSel && Cloud.isAdmin) {
    ev.preventDefault();
    const button = f.querySelector<HTMLButtonElement>('button[type=submit]');
    if (!button || button.disabled) return;
    const recipient = adSel;
    const fd = new FormData(f as HTMLFormElement);
    const note = String(fd.get('note') ?? '').trim();
    const gift = Object.fromEntries(Cloud.S2_GIFT_FIELDS.map(([k]) => [k, Number(fd.get(k))]).filter(([, value]) => Number(value) > 0));
    if (!note || !Object.keys(gift).length) { toast('메시지와 보낼 수량을 넣어 주세요', true); return; }
    button.disabled = true;
    void Cloud.sendS2Gift(recipient, note, gift).then((error) => {
      toast(error ?? '시즌 2 우편을 보냈어요', !!error);
      if (!error) (f as HTMLFormElement).reset();
      if (!error && recipient === Cloud.session?.user.id) void refreshGiftMail();
    }).catch(() => toast('우편 발송 결과를 확인할 수 없어요', true)).finally(() => { button.disabled = false; });
  }
  if (f.dataset.form === 'adgift' && adSel) {
    ev.preventDefault();
    const fd = new FormData(f as HTMLFormElement);
    const g = Object.fromEntries(['gold', 'stones', 'blessings', 'refineStones', 'cores', 'scales', 'runes', 'mythEss', 'cardPacks'].map((k) => [k, Math.max(0, Math.floor(Number(fd.get(k)) || 0))])) as { gold: number; stones: number; blessings: number; refineStones: number; cores: number; scales: number; runes: number; mythEss: number; cardPacks: number };
    if (!Object.values(g).some((v) => v > 0)) { toast('지급할 수량을 넣어주세요', true); return; }
    const who = adUsers.find((u) => u.id === adSel)?.username ?? '';
    Cloud.adminGift(adSel, g).then((e) => { if (e) toast(e, true); else { say(`${who}에게 지급 완료`); if (adSel === Cloud.session?.user.id) say('내 계정에 지급했어요. 새로고침하면 반영돼요'); adOpenUser(adSel!); adLoad('users', true); } });
  }
  if (f.dataset.form === 'adreset' && adSel) {
    ev.preventDefault();
    const fd = new FormData(f as HTMLFormElement);
    const o = { daily: fd.get('daily') === 'on', raid: fd.get('raid') === 'on', r4: fd.get('r4') === 'on', wb: fd.get('wb') === 'on' };
    if (!Object.values(o).some(Boolean)) { toast('초기화할 항목을 골라주세요', true); return; }
    const who = adUsers.find((u) => u.id === adSel)?.username ?? '';
    Cloud.adminResetTries(adSel, o).then((e) => { if (e) toast(e, true); else { say(`${who} 도전 횟수 초기화 완료 (접속 중이면 새로고침)`); adOpenUser(adSel!); } });
  }
  if (f.dataset.form === 'pzsay') {
    ev.preventDefault();
    const inp = document.getElementById('pzin') as HTMLInputElement; const v = inp.value.trim().slice(0, 60);
    if (!v || !pz?.run) return;
    if (Date.now() - pzSayAt < 1200) { toast('조금 천천히 말해 주세요', true); return; }
    pzSayAt = Date.now();
    pz.ch.send('say', { id: myId(), text: v }); pz.run.say(v);
    pzLog = [...pzLog, `${Cloud.username}: ${v}`].slice(-6);
    inp.value = ''; inp.blur();
    const side = document.getElementById('pzside'); if (side) side.innerHTML = plazaSide();
  }
  if (f.dataset.form === 'room') {
    ev.preventDefault();
    const inp = document.getElementById('roomIn') as HTMLInputElement; const v = inp.value; if (!v.trim() || !myRoom) return;
    inp.value = ''; roomDraft = '';
    Cloud.sendChat(v, `room:${myRoom}`).then((e) => { if (e) { toast(e, true); inp.value = v; roomDraft = v; } });
  }
  if (f.dataset.form === 'friend') { ev.preventDefault(); submitFriend(); }
  if (f.dataset.form === 'r4join') { ev.preventDefault(); const v = ((document.getElementById('r4code') as HTMLInputElement).value || '').trim().toUpperCase(); if (v.length === 6) { r4CodeDraft = ''; r4Open(v, false); } else toast('방 코드 6자리를 넣어주세요', true); }
});
app.addEventListener('change', (ev) => {
  const sel = ev.target as HTMLSelectElement;
  if (sel.dataset?.m === 'floor') { mFloor = Number(sel.value); return; }
  if (sel.dataset?.av === 'beard' && S) { commit(G.setAvatarLook(S, 'beard', (sel as unknown as HTMLInputElement).checked)); return; }
  if (sel.dataset?.change === 'r4Abyss' && r4?.host && sel.value && R4[sel.value]) { r4.diff = sel.value as R4Diff; r4.ch.send('diff', { diff: r4.diff }); r4Track(); render(); return; }
  if (sel.dataset?.change === 'fbStatus') { const id = Number(sel.dataset.id); void Cloud.setFeedback(id, { status: sel.value as Cloud.FeedbackStatus }).then((e) => { if (e) toast(e, true); else { const f = adFb.find((x) => x.id === id); if (f) f.status = sel.value as Cloud.FeedbackStatus; } }); return; }
  if (sel.dataset?.change === 'setTarget' && S) { commit(G.setTarget(S, sel.dataset.uid!, sel.value as TargetPref)); return; }
  if (sel.dataset?.change === 'rosterSort') { rosterSort = sel.value as RosterSort; try { localStorage.setItem('rpg-sort', rosterSort); } catch { /* 저장 불가 */ } render(); return; }
  if (sel.dataset?.change === 'potTier') { potTab.tier = Number(sel.value); potTab.uid = ''; render(); return; }
  if (sel.dataset?.ad === 'kind') { adKind = sel.value; adLoad('log', true); return; }
  const el = ev.target as HTMLElement;
  const key = el.dataset.g as keyof ExpeditionSettings | undefined;
  if (key && S) {
    const st = S.settings as any;
    if (el instanceof HTMLInputElement && el.type === 'checkbox') st[key] = el.checked;
    else if (key === 'auto') st.auto = (el as HTMLSelectElement).value === '1';
    else st[key] = Number((el as HTMLSelectElement).value);
    if (key === 'startFloor' && st.targetFloor < st.startFloor) st.targetFloor = Math.min(MAX_FLOOR, st.startFloor + 2);
    commit();
    return;
  }
  if (el.dataset.a === 'equipToSel' && S) {
    const v = (el as HTMLSelectElement).value;
    if (v) commit(G.equipTo(S, el.dataset.e!, v));
    return;
  }
  if (el.dataset.a === 'equipSel' && S) {
    const v = (el as HTMLSelectElement).value;
    if (v) {
      const result = G.equip(S, el.dataset.uid!, v, el.dataset.slot as EquipSlot | undefined);
      if (Cloud.S2TEST && result.ok) Cloud.logEvent('gearEquip', result.msg ?? '');
      commit(result);
    }
  }
});

app.addEventListener('toggle', (ev) => {
  const el = ev.target as HTMLElement;
  if (el.hasAttribute?.('data-bulk')) bulkOpen = (el as HTMLDetailsElement).open;
  if (el.hasAttribute?.('data-todo')) todoOpen = (el as HTMLDetailsElement).open;
  if (el.hasAttribute?.('data-autorf')) autoOpen = (el as HTMLDetailsElement).open;
  if (el.hasAttribute?.('data-drops')) dropOpen = (el as HTMLDetailsElement).open;
  if (el.dataset?.fold === 'gateOpts') gateOpts = (el as HTMLDetailsElement).open;
  if (el.dataset?.fold === 'gateInfo') gateInfo = (el as HTMLDetailsElement).open;
}, true);

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && modal) {
    if (modal.kind === 'coopBattle' && coopScene?.phase !== 'done' && coopScene) finishCoopBattle(coopScene);
    else { if (modal.kind === 'coopBattle') coopScene = null; modal = null; render(); }
  }
});

// ───────── 시작 ─────────
/** 새 버전 알림 (서버 버전에서만): 5분마다 version.json 확인 */
let newVersion = false;
function checkVersion() {
  if (!CLOUD) return;
  fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json()).then((v) => {
    if (v?.build && v.build !== __BUILD__ && !newVersion) { newVersion = true; renderUpdate(); }
  }).catch(() => {});
}
function renderUpdate() {
  document.querySelector('.updbar')?.remove();
  if (newVersion) app.insertAdjacentHTML('beforeend', '<button class="updbar" data-a="reload">✨ 새 버전이 나왔어요 · 눌러서 새로고침</button>');
}
setInterval(checkVersion, 300000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });

async function boot() {
  render();
  await initRemote();
  await enterAccount();
  startSocial();
}
boot();
