# 공동 개발 작업 현황

작업 시작 시 담당, 브랜치, 수정 범위를 적고 `진행 중`으로 갱신한다. PR을 열면 `검토 대기`, 병합 후에는 `완료`로 표시한다. 진행할 수 없으면 `차단`으로 표시하고 이유와 다음 조치를 적는다. 아직 맡지 않은 작업은 `대기`로 등록한다.

| 작업 | 담당 | 범위 | 상태 | 브랜치 또는 PR |
| --- | --- | --- | --- | --- |
| 시즌 2 펫 우리 개편 | Claude Code | 동행 펫 한 줄 띠·소환 한 줄·가방 등급 필터와 4칸 격자 | 진행 중 (배포 대기) | `claude/s2-pet-pen-1797243514` |
| 시즌 2 전투 이펙트 강화 | Codex | 일반 전투·레이드 스킬과 평타 연출 | 검토 대기 | `codex/s2-combat-effects` |
| 시즌 2 유물 뽑기권·다이아 채우기 | Claude Code | 유물 뽑기권·유물의 성소·뽑기 다이아 확인·다이아 교환 삭제·상단 다이아 | 완료 | #155 (season2), #156 공지 |
| 시즌 2 사냥 지도 | Codex | 난이도 순서·해금 조건·현재 위치·지역 경로 | 검토 대기 | `codex/s2-hunt-map` |
| 공동 개발 문서 설정 | Codex | `AGENTS.md`, `CLAUDE.md`, `docs/HANDOFF.md`, `docs/TASKS.md` | 완료 | `codex/ai-collaboration` (#1) |
| 대기 브랜치 일괄 배포 (2D 전투 무대, 4인 레이드 심연, 프리셋 장비, 스킬 이펙트) | Claude Code | `src/ui/stage2d.ts`, `src/ui/skillfx.ts`, `src/ui/r4stage.ts`, `src/ui/main.ts`, `src/state/game.ts`, `src/data/raid4.ts`, `src/data/cosmetics.ts`, `src/data/achievements.ts`, `src/ui/style.css`, 공지 migration | 완료 | `claude/deploy-pending` (#2) |
| Claude 작업 시작·재개 규칙 문서 (Codex 이미지 확인) | Claude Code | `docs/CLAUDE_RESUME.md`, `CLAUDE.md` | 완료 | `claude/resume-rules` (#3) |
| 2D 전투 무대 전열·후열 배치 (일반 전투·결투·4인 레이드) | Claude Code | `src/ui/stage2d.ts`, `src/ui/r4stage.ts`, `src/ui/main.ts`, `src/core/combat.ts`, `src/core/types.ts`, `src/core/raid4battle.ts` | 완료 | `claude/stage-rows` (#4) |
| 4인 레이드 무대에 전투 그림 적용 | Claude Code | `src/ui/main.ts`(`unitIcon`), `src/ui/r4stage.ts`, `src/ui/stage2d.ts`, `src/ui/style.css` | 완료 | `claude/r4-art` (#11) |
| 일반 전투 무대 스킬 이펙트 (레이드 이펙트 공용화) | Claude Code | `src/ui/r4stage.ts`, `src/ui/stage2d.ts`, `src/ui/main.ts` | 완료 | `claude/stage-fx` (#12) |
| 알려진 문제 수정: 전투 중 MP 갱신, 모바일 2D 무대 겹침 | Claude Code | `src/core/types.ts`, `src/core/combat.ts`, `src/ui/stage2d.ts`, `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/known-fixes` (#16) |
| AGENTS.md 배포 규칙 추가 (Codex 인수인계) | Claude Code | `AGENTS.md` | 완료 | `claude/deploy-rules` (#19) |
| 화면 간소화 1차 (마을·길드·대장간) | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/ui-simple` (#26) |
| 편성 프리셋 「사용 중」 하나만 표시 | Claude Code | `src/state/game.ts`, `src/ui/main.ts` | 완료 | `claude/preset-active` (#27) |
| 화면 간소화 2차 (파티 편성·단원 상세) | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/ui-simple-2` (#28) |
| 개선 요청 탭 (모아두기만, 자동 처리는 나중) | Claude Code | `supabase/migrations/20261209000036_feedback.sql`, `src/net/cloud.ts`, `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/feedback` (#29) |
| 밸런스 통계 (관리자 탭 + 복사) | Claude Code | `supabase/migrations/20261209000037_admin_balance.sql`, `src/net/cloud.ts`, `src/ui/balanceStats.ts`, `src/ui/main.ts` | 완료 | `claude/balance-stats` (#30) |
| 랜덤 디펜스 디자인 재작업 (11/26 배포 후 롤백) | Claude Code | `src/core/defense.ts`, `src/ui/defense.ts` | 취소 (12/09 사용자 결정: 하지 않음) | `feat/defense` |
| 전투 그림 스펙·요청 목록 작성 | Claude Code | `docs/ART_SPEC.md`, `docs/art/`, `docs/CLAUDE_RESUME.md` | 완료 | `claude/art-spec` (#5) |
| 전투 그림 제작·업로드 (1단계: 기본 직업 4 + 지하묘지 몬스터 6) | Codex | `public/sprites/` (그림 파일만) | 완료 | `codex/art-1` (#6, `claude/art-apply-1`에 포함해 병합) |
| 전투 그림 게임 적용 1단계 (일반 전투·결투 무대) | Claude Code | `scripts/sprites.py`, `src/data/spriteManifest.ts`, `src/ui/stage2d.ts`, `src/ui/main.ts`, `src/ui/style.css`, `docs/ART_SPEC.md` 상태 칸 | 완료 | `claude/art-apply-1` (#7) |
| 전투 그림 제작·업로드 2단계 (나머지 직업 32종, idle+atk) | Codex | `public/sprites/job/` (그림 파일만) | 완료 | `codex/art-2` ([#8](https://github.com/kimseokjun/text-rpg/pull/8), `claude/art-apply-2`에 포함해 병합) |
| 전투 그림 게임 적용 2단계 (직업 32종) | Claude Code | `scripts/sprites.py`, `src/data/spriteManifest.ts`, `src/ui/stage2d.ts`, `docs/ART_SPEC.md` | 완료 | `claude/art-apply-2` (#10, #8·#9 포함) |
| 전투 그림 제작·업로드 3A단계 (봉인의 신전~용암 대공동, 35장) | Codex | `public/sprites/mon/` | 완료 | `codex/art-3a` ([#13](https://github.com/kimseokjun/text-rpg/pull/13), `claude/art-apply-3`에 포함해 병합) |
| 전투 그림 제작·업로드 3B단계 (거미 여왕의 둥지~봉인의 핵, 28장) | Codex | `public/sprites/mon/` | 완료 | `codex/art-3b` ([#14](https://github.com/kimseokjun/text-rpg/pull/14), `claude/art-apply-3`에 포함해 병합) |
| 전투 그림 제작·업로드 3C단계 (마왕성·마왕방, 44장) | Codex | `public/sprites/mon/` | 완료 | `codex/art-3c` ([#17](https://github.com/kimseokjun/text-rpg/pull/17), `claude/art-apply-3`에 포함해 병합) |
| 전투 그림 게임 적용 3단계 (몬스터 92종) | Claude Code | `scripts/sprites.py`, `src/data/spriteManifest.ts`, `src/ui/stage2d.ts`(`MON_SIZE`), `docs/ART_SPEC.md` | 완료 | `claude/art-apply-3` (#18, #13·#14·#15·#17 포함) |
| 절대영도 대쉬와 직업 그림 비율 수정 | Codex | `src/ui/dodge.ts`, `src/ui/style.css`, 공지 migration | 완료 | `codex/dodge-dash` (#20) |
| 절대영도 좌우 방향 표시 수정 | Codex | `src/ui/style.css`, 공지 migration | 완료 | `codex/dodge-facing` (#21) |
| 전투 그림 제작·게임 적용 4단계 (특수 몬스터 20종) | Codex | `public/sprites/mon/`, `src/data/spriteManifest.ts`, `src/ui/stage2d.ts`, `src/ui/main.ts`, `src/ui/style.css`, `docs/ART_SPEC.md`, 공지 migration | 완료 | `codex/art-4` (#22) |
| 모바일 로그인 및 마을 메뉴 | Codex | `src/ui/main.ts`, `src/ui/style.css`, 공지 migration | 롤백 | `codex/mobile-ui` (#23) |
| 상단 로그아웃 및 전투 중 귀환 | Codex | 화면, 클라우드 저장 및 공지 migration | 검토 대기 | `codex/logout-retreat` |
| 시즌 2 픽셀 캐릭터 규격·샘플 요청 목록 | Claude Code | `docs/ART_SPEC.md` 8장, `docs/TASKS.md`, `docs/HANDOFF.md` | 완료 | `claude/season2-pixel-spec` (#31) |
| 시즌 2 픽셀 샘플 제작·업로드 (부위 22 + 몬스터 3) | Codex | `public/sprites/px/` (그림 파일만) | 완료 | `codex/px-1` (#32) |
| 시즌 2 픽셀 아바타 조합·염색 렌더러 + 커마 실험실(px.html, 배포 안 됨) | Claude Code | `src/ui/pxAvatar.ts`, `src/ui/pxLab.ts`, `px.html`, `docs/ART_SPEC.md` 8-7 상태 | 검토 대기 | `claude/season2-avatar` (#33) |
| 시즌 2 본작업 (2단계: 용병 제거부터, 오픈 날까지 main 병합 안 함) | Claude Code | `src/state/game.ts`, `src/ui/main.ts`, `src/data/*` | 진행 중 | `claude/season2` |

Claude Code의 작업은 배정 시 행을 추가하고 `claude/<작업명>` 브랜치를 기록한다. 두 AI가 동시에 작업할 때는 각자의 행을 갱신한다.
| 시즌 2 UI 키트·스킬 아이콘 그림 (ART_SPEC 9·10절) | Codex | `public/sprites/ui/`, `public/sprites/skill/` (그림 파일만) | 검토 대기 (그림은 `claude/season2`에 포함해 적용, 시즌 2와 함께 병합) | `codex/s2-ui-kit` (#34) |
| 시즌 2 UI 키트 적용 + 픽셀 폰트·테두리 정리 | Claude Code | `src/ui/main.ts`, `src/ui/style.css`, `package.json`(galmuri) | 완료 (1차) | `claude/season2` |
| 시즌 2 석관 그림 (ART_SPEC 10-6) | Codex | `public/sprites/ui/coffin*` (그림 파일만) | 완료 (`claude/season2`에 적용, PR은 시즌 2 병합 때 닫기) | `codex/coffin-art` (#37) |
| 시즌 2 성장 스탯 아이콘 (ART_SPEC 10-7) | Codex | `public/sprites/ui/st_*.png` (그림 파일만) | 완료 (`claude/season2`에 적용, PR은 시즌 2 병합 때 닫기) | `codex/stat-icons` (#38) |
| 시즌 2 장비 아이콘 63종 (ART_SPEC 10-8) | Codex | `public/sprites/eq/*.png` (그림 파일만) | 완료 (`claude/season2`에 적용, PR은 시즌 2 병합 때 닫기) | `codex/eq-icons` (#39) |
| 시즌 2 숫자 인플레이션·성장 카드·스킬 연출·스킬 6칸+프리셋 | Claude Code | `src/core/inflate.ts`, `src/core/*`, `src/state/game.ts`, `src/ui/*` | 완료 (테스트 서버) | `claude/season2` |
| 시즌 2 공통 UI 개편 | Codex | 사냥 HUD·탭, 성장·영웅·스킬, 석관 비교 | 검토 대기 | `codex/s2-ui-refresh` |
| 시즌 2 스킬 책·석관 일일 던전 개방 | Codex | 일일 던전 목록과 정산, 던전 탭 | 통합 PR | `codex/s2-reward-dungeons` |
| 시즌 2 던전 목록 개편 | Codex | 던전 카드와 단계 상세 | 검토 대기 | `codex/s2-dungeon-hub` |
| 시즌 2 초반 가이드·꾸미기 메뉴·시간별 전투력 순위 | Codex | 안내 목표 6개, 시즌 2 UI·저장, Supabase 집계 | 검토 대기 | `codex/s2-guide-hall` · `codex/s2-hourly-hall-db` |
| 시즌 2 전투 연출과 정보 배치 | Codex | 대표 스킬, 연타 표시, 사냥 HUD, 던전 카드 | 검토 대기 | `codex/s2-combat-readability` |
| 시즌 2 일일 던전 순차 개방 | Codex | 단계 조건과 잠금 안내 | 검토 대기 | `codex/s2-dungeon-unlock` |
| 시즌 2 성장·던전 안내와 주간 보스, 스킬 연출 | Codex | 성장 진행도, 단계 보상, 주간 공동 보스, 전투 연출 | 검토 대기 | `codex/s2-weekly-polish` · `codex/s2-weekly-boss-db` |
| 시즌 2 스킬 소환과 중복 카드 강화 | Codex | 스킬 획득·강화·보관함, 기존 저장 전환 | 검토 대기 | `codex/s2-skill-draw` |
| 시즌 2 퀘스트 재화 수급 | Codex | 반복·일일·주간 퀘스트, 다이아 교환, 펫 소환 | 검토 대기 | `codex/s2-quest-rewards` |
| 시즌 2 액티브·패시브 스킬 등급과 스킬·펫 천장 | Codex | 68종 카드·패시브 자동 적용·전설 보장 | 검토 대기 | #67 (퀘스트 보급 포함) |
| 시즌 2 주간 보스 개인화 및 전투 화면 | Codex | 전투 엔진, 개인 주간 진행 저장, 던전 UI | 검토 대기 | `codex/s2-personal-boss` |
| 시즌 2 재료 던전 개방과 스킬 소환 화면 분리 | Codex | 일일 던전·스킬·교환 UI | 검토 대기 | `codex/s2-dungeon-summon` |
| 시즌 2 방치 보상 조정 | Codex | 방치 골드·경험치·강화석 | 검토 대기 | `codex/s2-offline-rewards` |
| 시즌 2 모바일 사냥 HUD 겹침 | Codex | 목표 안내·스킬 줄·석관 배치 | 검토 대기 | `codex/s2-mobile-hud` |
| 시즌 2 사냥 바로가기 | Codex | 전투 화면 바로가기·업적·퀘스트 | 검토 대기 | `codex/s2-hunt-shortcuts` |
| 시즌 2 일일 보스 표기 정리 | Codex | 사냥 바로가기·던전·보스 전투 화면 | 검토 대기 | `codex/s2-daily-boss-label` |
| 시즌 2 진행 초기화 | Codex | 세이브·랭킹·이전 저장본 차단 | 검토 대기 | `codex/s2-progress-reset` |
| 시즌 2 공지 분리 | Codex | 공지 화면·관리·저장 | 검토 대기 | `codex/s2-notices` |
| 시즌 2 뽑기 화면 | Codex | 사냥 바로가기·스킬 및 펫 소환 | 검토 대기 | `codex/s2-summon-hub` |
| 시즌 2 스킬 소환 도감 | Codex | 소환 화면·카드 목록 | 검토 대기 | `codex/s2-skill-dex` |
| 시즌 2 뽑기 레벨 | Codex | 스킬·펫 소환 단계와 강화 시뮬레이션 | 검토 대기 | `codex/s2-summon-level` |
| 시즌 2 초반 상위 등급 스킬 | Codex | 소환 카드 16종 및 사용 조건 | 검토 대기 | `codex/s2-tier-skill-expansion` |
| 시즌 2 일반~영웅 강화 구간 | Codex | 스킬 32종 추가·등급별 중복 비용 | 검토 대기 | `codex/s2-skill-progression` |
| 시즌 2 스킬 설명 턴 표기 → 초 | Claude Code | `src/data/skills.ts`(`describeSkill`), `src/data/s2skills.ts`, `src/core/dungeon.ts`, `AGENTS.md` | 완료 | `claude/project-thread-nv58kl` (#95, 배포 #96) |
| 시즌 2 업적 정리·봉인된 서고 단계 보상 | Claude Code | `src/data/achievements.ts`, `src/data/daily.ts` | 완료 | #98 (배포 #99) |
| 시즌 2 채팅 말풍선 세로 깨짐 | Claude Code | `src/ui/style.css` | 완료 | `claude/s2-chat-bubble-179722159331155` |
| 시즌 2 던전 몬스터 날아가기·바로가기 숨김·결과 창 | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/s2-dungeon-result-179722221816690` |
| 시즌 2 새 장비 바로 비교 창·던전 배속/귀환 버튼 제거 | Claude Code | `src/ui/main.ts` | 완료 | `claude/s2-equip-direct-179722264510270` |
| 시즌 2 스킬칸 해금·쿨타임 | Codex | 전투 및 관리 슬롯·스킬 설명 | 검토 대기 | `codex/s2-skill-slot-unlocks` |
| 시즌 2 스킬 이펙트 48종·연출 보강 | Claude Code | `src/ui/skillfx.ts`, `src/ui/r4stage.ts`, `src/ui/style.css` | 완료 | `claude/s2-skill-fx-179722321722880` |
| 시즌 2 소환 대상 제한 | Codex | 현재 차수·레벨에 맞는 소환 및 천장 | 검토 대기 | `codex/s2-eligible-draws` |
| 시즌 2 채팅 포커스·닫기 버튼 위치·동행 펫 | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/s2-chat-pet-179722395513604` |
| 시즌 2 이벤트·운영자 우편 | Codex | 사냥 바로가기·우편 발송과 수령 | 검토 대기 | `codex/s2-events-mail` |
| 시즌 2 메뉴 정리(퀘스트·업적·펫 밖으로, 창고 유지) | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/s2-menu-179722501026817` |
| 시즌 2 성장 활동 기록 | Codex | 성장·사냥·경제 로그 및 관리자 조회 | 검토 대기 | `codex/s2-activity` |
| 시즌 2 정보·보상 알림 끄기 | Claude Code | `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/s2-no-toast-1797225480` |
| 시즌 2 층 돌파 보상·스킬 설명 표시 | Claude Code | `src/state/game.ts`, `src/ui/main.ts`, `src/ui/style.css` | 완료 | `claude/s2-floor-reward-skilldesc-1797226158` |
| 시즌 2 협동 월드보스 | Claude Code | `src/data/coopBoss.ts`, `src/net/cloud.ts`, `src/state/game.ts`, `src/ui/main.ts`, main의 `supabase/migrations/…_s2_coop_boss.sql` | 완료 | `claude/s2-coop-boss-1797226684` |
| 시즌 2 4인 레이드 (층 기준 보스·시즌 2 재화) | Claude Code | `src/data/raid4.ts`, `src/core/raid4battle.ts`, `src/state/game.ts`, `src/ui/main.ts`, `src/data/s2open.ts`, `src/net/cloud.ts`, `src/cli/r4s2sim.ts`, `src/cli/r4s2tune.ts` | 완료 | `claude/s2-raid4-1797227230` |
| 시즌 2 난이도 단계 (지옥 → 악몽 → 종말, 단계마다 70층) | Claude Code | `src/data/tiers.ts`, `src/core/dungeon.ts`, `src/core/raid4battle.ts`, `src/state/game.ts`, `src/state/save.ts`, `src/net/cloud.ts`, `src/ui/main.ts`, `src/ui/style.css`, 랭킹 칸 migration | 완료 | `claude/s2-tiers-1797228870` (#135), main #136 |
| 시즌 2 4인 레이드 층 = 최고 파티원 기준, 난이도 층 보정 | Claude Code | `src/data/raid4.ts`, `src/ui/main.ts` | 완료 | `claude/s2-raid-maxfloor-1797230261` (#138), main #139 |
| 시즌 2 레벨 100 제한 해제 (전직 단계 상한 유지) | Claude Code | `src/core/character.ts`, `src/core/power.ts`, `src/core/stats.ts`, `src/state/game.ts`, `src/ui/main.ts` | 완료 | `claude/s2-levelcap-1797229796` (#138), main #139 |
| 시즌 2 성장 스탯 최대 Lv.600 | Claude Code | `src/data/growth.ts`, `src/state/game.ts`, `src/ui/main.ts` | 완료 (#143, #144) | `claude/s2-growth-cap-1797230806` |
| 시즌 2 퀘스트 보상 고정값 + 골드 비용 초반 할인 | Claude Code | `src/data/questRewards.ts`, `src/state/game.ts`, `src/ui/main.ts`, `AGENTS.md` | 완료 (#145 → season2, #146 공지 20261214081649) | `claude/s2-quest-fixed-1797232011` |
| 시즌 2 골드 비용 고정 곡선 (누구나 같은 값) | Claude Code | `src/data/costs.ts`, `src/data/growth.ts`, `src/data/items.ts`, `src/state/game.ts`, `src/ui/main.ts`, `AGENTS.md` | 완료 (#152 → season2, #153 공지 20261214081652) | `claude/s2-fixed-costs-1797234227` |
| 시즌 2 보상에서 시즌 1 아이템 빼기 | Claude Code | `src/data/achievements.ts`, `src/state/game.ts`, `src/ui/main.ts`, `src/core/dungeon.ts`, `src/data/daily.ts` | 완료 (배포) | `claude/s2-no-s1-rewards-1797233598` |
| 시즌 2 강화 +20 · 스타포스 6~10성 · 유물 | Claude Code | `src/data/items.ts`, `src/data/relics.ts`, `src/core/stats.ts`, `src/core/town.ts`, `src/data/daily.ts`, `src/state/game.ts`, `src/ui/main.ts` | 완료 (#143, #144) | `claude/s2-growth-cap-1797230806` |
| 시즌 2 월드보스 전투 장면 | Codex | 협동 월드보스 도전 재생 및 결과 | 검토 대기 | `codex/s2-world-boss-replay` |
| 시즌 2 멀티레이드 기여도 | Codex | 피해·보호막·회복 집계 및 결과 | 검토 대기 | `codex/s2-raid-contribution` |
