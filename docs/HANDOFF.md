# 개발 인수인계

작업 완료 시 최신 항목을 위에 추가한다. 날짜, 담당, 기준 커밋, 브랜치 또는 PR, 변경 사항, 검증 명령과 결과, 다음 작업을 남긴다. 실패하거나 실행하지 못한 검증에는 이유를 적는다.

## 2026-12-09 · 시즌 2 픽셀 샘플 25종

- 담당 및 브랜치는 Codex, `codex/px-1`. 기준은 `origin/main`의 `9683a20`이다.
- `public/sprites/px/`에 ART_SPEC 8-7의 캐릭터 부위 22종과 몬스터 3종을 추가했다. 외부 에셋과 생성 이미지를 사용하지 않았다.
- 재생성 명령은 `python3 scripts/px/generate.py`다. Pillow로 원본 픽셀에 직접 그리며 캐릭터 부위는 공통 (24,45) 발 기준점과 프레임별 머리·어깨·손·발 좌표를 사용한다. 몸 B는 어깨 폭을 줄이고 몸의 맨 위를 1px 낮췄다.
- 처음에는 몸 A·짧은 머리·튜닉·검의 11프레임을 8배 nearest 합성해 손과 무기 위치를 확인했다. [미리보기](art/px_preview.png)에 체형 2종 × 머리 조합 3종 × 옷 2종을 idle·run·atk에서 8배로 담았다.
- PNG 25장의 규격 검사에서 528×48 캐릭터 시트 22장, 288×48 몬스터 시트 2장, 576×96 보스 시트 1장을 확인했다. 파일 ID, 빈 프레임, 프레임 경계, 알파 0/255, 염색·피부 팔레트 및 시트 색 수 검사와 `git diff --check`가 통과했다. 확인한 범위에서 남은 규격 이탈은 없다.
- `npm run typecheck`와 `npm run build`가 통과했다. `npm run smoke`의 tsx CLI가 환경의 IPC 소켓 제한으로 중단되어 같은 진입점을 `node --import tsx src/cli/smoke.ts`로 실행해 통과했다.
- 사용자 레퍼런스를 반영해 머리카락의 명암 덩어리와 외곽, 눈과 표정, 옷의 봉제선·접힘·장식, 해골과 슬라임의 얼굴을 다시 그렸다. 미리보기에서만 와인색 배경 위에 저채도 염색 예시를 표시한다. 게임용 PNG의 염색 부위는 지정 회색 팔레트를 따른다.
- 두 번째 피드백 후 별도 AI 콘셉트에서 전사의 넓은 칼라와 짧은 외투, 마법사의 비대칭 후드·벌어진 로브·갈고리 지팡이를 잡았다. 콘셉트 픽셀을 시트에 붙이지 않고 48×48 격자에서 몸·눈·머리·상의·후드·지팡이를 다시 그렸다. 팔레트, 투명도, 25장 크기와 프레임 경계를 재검증했다.
- 얼굴 중심 피드백을 반영해 눈 두 개와 입, 볼, 앞머리와 칼라 위치를 조정했다. 후드의 얼굴 안쪽을 넓히고 전체 조합 미리보기에는 후드 착용 예시를 한 조합만 넣었다. 눈·입 레이어 3종이 후드와 11프레임 모두 겹치지 않는 것을 확인했다.
- 최신 참고 이미지에 맞춰 정면에 가까운 3/4 얼굴을 다시 그렸다. 턱과 양 볼을 넓히고 눈동자와 무기는 오른쪽을 향하게 했다. 상의의 턱 위치와 무기 대기 자세를 조정하고, 머리색의 대비는 미리보기 염색에서만 적용했다.
- 승인된 3인 시안에서 머리 윤곽을 분리하고 48px 격자에 맞춰 회색 3단계와 외곽선으로 환원했다. 재생성에 필요한 픽셀은 scripts/px/concept_hair.py에 보관한다. 백발 검사(short·basic·sword1), 민트 등불지기(bang·smile·lantern), 남색 기록사(page·sharp·folio)의 11프레임을 생성했다. 기존 25종에 단발 변형과 등불·책 3장을 더했다. 전체 28장의 크기, 이진 알파, 프레임 내용과 염색 팔레트를 검사했다.
- 다음 작업은 Claude Code의 시즌 2 레이어 조합 및 실제 게임 화면 검증이다.

## 2026-12-10 · 시즌 2 보스 1인 기준 조정

- 브랜치 `claude/season2`.
- 결계: 수하가 살아있으면 -70% → 수하 1명당 -25% (최대 -60%). 광폭: 라운드마다 +12% → +6%. 치유사 수하: 보스 HP 9% → 4%.
- 혼자 싸우는 캐릭터는 기절·침묵 걸릴 확률 절반.
- 곡선 탐색 하한을 0.03으로 넓혀 76~80층도 맞춤. curve → job → curve → shape 다시 돌림.
- 결과(16~24판): 일반 층 3~78층 직업별 50~100% (대부분 63~94%). 보스는 전보다 고르지만 아직 직업별 30~100% 차이가 남는다 (예: 55층 성직자, 45·70층 궁수, 80층 성직자 시간 초과).
- 남은 일: 약한 조합 보스는 보스별로 기믹을 손보거나, 직업마다 보스용 스킬 하나씩 보강.

## 2026-12-09 · 시즌 2 밸런스 새로 짜기 (네 직업 모두 딜러)

- 브랜치 `claude/season2`. 시즌 1 밸런스(4인 파티 기준 몬스터 + 혼자 보정 `SOLO`)를 버렸다.
- 몬스터: `S2_MON`(combat.ts, 1인 기준 HP×0.11·피해×0.15) × 층별 배율 `S2_CURVE` × 보스 층 모양 `S2_SHAPE`(HP×r, 피해÷r) — `src/data/s2curve.ts`는 `src/cli/s2tune.ts`가 만든다.
- 직업: 시즌 1 갈래 성향 배율을 버리고 `S2_LINES[].apt`(네 직업 모두 딜러 기준 성향) × 차수마다 +6% × 차수별 직업 배율 `bal[5]`.
- 자동 타겟: 남은 HP가 가장 적은 적부터 (혼자라 잡몹부터 줄인다). 보스만 치다 잡몹에게 죽던 마법사·궁수 문제 해결.
- 성직자 회복·보호막 하향(치유 30→18%, 보호막 25→18%, 축복의 비 15→10%, 수호 천사 35→25%, 흡혈 30→20%).
- 튜너: `npx tsx src/cli/s2tune.ts show|curve|job|shape [N] [목표%]`. 순서: curve → job → curve → shape.
- 결과(표준 캐릭터, 24판): 일반 층 3~73층은 직업별 대부분 55~95% (목표 75%). 보스 층은 직업 상성이 크게 갈린다(예: 55층 마법사 0%·궁수 100%). 78층 근처(Lv90대)는 모든 직업이 낮다.
- 남은 일: 보스를 1인 기준으로 다시 설계(잡몹 결계·광폭 같은 4인 기믹), 5차(Lv90+) 구간, 자동 사냥 수입·골드 성장 비용 곡선.
- 검증: typecheck·build·smoke 통과, Chrome에서 전사·궁수 새 게임 자동 사냥 25초 (5~6층, 보스 패배 후 파밍 전환), 오류 없음.

## 2026-12-09 · 시즌 2 본작업 1차 (멀티 전까지)

- 담당 및 브랜치는 Claude Code, `claude/season2` (오픈 날까지 main 병합 안 함, 브랜치 push만)
- 기준 커밋은 PR #33 병합 후 `origin/main`.
- 용병 제거: 모집판·파티 편성·프리셋·길드·신전·용병 도감·친구 용병 제거, `PARTY_MAX=1`. 옛 저장은 주인공만 남기고 다른 단원 장비는 가방으로.
- 낚시·숙련도 제거(광장 연못은 장식, 낚시 꾸미기는 시즌 1 보상). 결투 1:1, 4인 레이드는 내 캐릭터로 바로 입장.
- 스킬 새로 짬: `src/data/s2skills.ts` (직업별 액티브 10·패시브 5, 한 줄 전직, 장착 4칸, MP 대신 재사용 대기 `cd`). 옛 갈래 직업은 같은 차수 새 직업으로 변환(`s2JobOf`). 전투 엔진에 쿨타임(`Combatant.cds`)과 스킬 레벨 배율(`leveled`, 레벨당 +8%) 추가.
- 혼자 보정 `SOLO` (dungeon.ts, 결투 제외) HP+500% 피해+450% 방어+200%: 임시값. `src/cli/solosim.ts`로 직업별 비교.
- 골드 성장 `src/data/growth.ts` (훈련소 자리, ×1·×10·×100·최대), 큰 숫자 만·억·조·경 표시.
- 자동 사냥: `startHunt`/`afterHunt` (game.ts) + main.ts `startHuntRun`. 결과 화면 없이 이어가고, 보스에게 지면 10판 파밍 뒤 재도전, 파밍에서도 지면 한 층씩 내려감. 보험료 없음.
- 시작 직업 고르기, 펫 전투 보조(`BattleContext.pet`, 라운드 끝 공격), 스킬 책(보스 처치 1권)·스킬 레벨.
- 검증: `npm run typecheck`·`build`·`smoke` 통과. Chrome에서 새 게임(마법사)→자동 사냥 30~40초(8~9층, 보스 패배 후 파밍 전환)→성장 구매·스킬 탭 확인, 콘솔 오류 없음.
- 남은 문제: 직업 밸런스. 43층 혼자 클리어율 전사 50%·마법사 0%·궁수 10%·성직자 100%(10판 기준). 스테이지 수입·성장 비용이 정해진 뒤 시뮬로 다시 맞춘다. 펫 공격 연출(2D 이펙트)과 `day` 카운터(사냥 한 판마다 +1)도 정리 필요.

## 2026-12-09 · 시즌 2 픽셀 아바타 렌더러

- 담당 및 브랜치는 Claude Code, `claude/season2-avatar`
- 기준 커밋은 PR #32 병합 후 `origin/main`.
- `src/ui/pxAvatar.ts`: 부위 시트(528×48, 11프레임)를 ART_SPEC 8-3 순서로 겹치고, 회색 3단계·피부 3단계를 고른 색의 밝음·기본·어둠(`ramp`)으로 바꾼다. `composeFrame`·`composeAnim`·`motion`(달리기 통통, 공격 내딛기, 맞음 밀림)과 머리카락 정리(`cleanSheet`: 외톨이 픽셀 제거 + 명암 다수결)가 있다.
- `px.html` + `src/ui/pxLab.ts`: 커마 실험실. 부위·염색·동작·정리 전후·배율을 바꿔 본다. Vite 빌드 입력이 `index.html`뿐이라 게임 배포에는 들어가지 않는다(`npm run dev` 후 `/px.html`).
- Codex 샘플은 정렬·규격이 맞다. 머리카락이 자글자글한 점은 `cleanSheet`로 보완했고, 원본 PNG는 그대로다. 결과가 좋으면 나중에 원본에 굽는다.
- `docs/ART_SPEC.md` 8-7 상태를 `업로드됨`으로, `docs/TASKS.md`의 #31·#32를 `완료`로 갱신했다.
- 검증: `npm run typecheck` 통과, `npm run build` 통과(px.html 미포함 확인), Chrome에서 실험실 열어 콘솔 오류 없음·동작 전환·정리 전후 화면 확인.

## 2026-12-09 · 시즌 2 픽셀 캐릭터 규격

- 담당 및 브랜치는 Claude Code, `claude/season2-pixel-spec`
- 기준 커밋은 `origin/main` (`782a69c`, PR #30 병합).
- 배경: 시즌 2는 용병을 없애고 캐릭터 1명을 키우고 꾸미는 방치형 자동 사냥 구조다(기획서 「시즌 2: 혼자 키우는 모험가」). 커마를 위해 캐릭터를 부위별 조각으로 겹쳐 그린다.
- 변경: `docs/ART_SPEC.md`에 8장(48×48 도트, 기준점, 부위 11종과 겹치는 순서, 회색 3단계 염색 규칙, 11프레임 시트, 파일 위치, 1단계 샘플 25종)을 추가했다. 시즌 1 규격(1~7장)은 그대로 둔다.
- `docs/TASKS.md`: 랜덤 디펜스 재작업은 사용자 결정으로 취소. Codex 작업 `시즌 2 픽셀 샘플 제작·업로드`를 대기로 등록했다.
- Codex에게: 8-7의 샘플을 `codex/px-1`로 올리면 Claude Code가 조합 코드로 맞는지 확인한다. 규격이 안 맞으면 8장을 고친 뒤 나머지를 요청한다.
- UI 픽셀화(한글 픽셀 폰트, 각진 테두리, 도트 아이콘)는 Claude Code가 시즌 2 화면을 만들 때 함께 한다. 그림이 없어도 시작할 수 있다.
- 검증: 문서만 바뀌었다. `git diff --check` 통과, 링크·경로 확인. 게임 코드 변경이 없어 typecheck·smoke·build는 실행하지 않았다. 공지 migration도 없다.

## 2026-12-09 · 밸런스 통계 (관리자 탭)

- 담당 및 브랜치는 Claude Code, `claude/balance-stats`
- 기준 커밋은 PR #29 병합 후 `origin/main`.
- 목적: 밸런스 개선 요청을 데이터와 함께 판단하려고(AGENTS.md 「개선 요청 처리」). 관리자가 「📋 통계 복사」로 AI에게 전달한다.
- 서버: `admin_all_saves(p_days)` RPC(관리자만)를 추가했다. 최근 N일 안에 저장한 플레이어의 저장 데이터를 돌려준다. 공지 migration `000038`도 있다.
- 로그: `endRun`의 던전·탑·일일·레이드 로그 끝에 `|f=층|s=종료 이유|p=전투력` 태그를 붙인다. 이전 로그에는 없어서 던전 표는 이번 배포 이후 판부터 채워진다.
- `src/ui/balanceStats.ts`의 `computeBalance()`: 저장(`G.migrate`)과 로그를 아이디 없이 집계한다.
  - 활동, 최고 층 10층 구간별 진행도(전투력·단원 수·레벨·탑)
  - 구간별 재화 중간값, 성장(강화·잠재 등급·전직 차수)
  - 던전 끝난 층별 전멸·시간 초과 비율과 전멸 TOP 층, 무한 탑 막힌 층, 일일 던전 성공률
  - 4인 레이드 난이도별 성공률·실패 시 남은 HP, 하루 평균 행동
  - 결과는 표와 복사용 텍스트(`text`) 두 가지다.
- 관리자 대시보드 「밸런스 통계」 탭(최근 14일, `BAL_DAYS`).
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - `tsx`로 오프라인 저장 2개와 가짜 로그 5건을 넣어 `computeBalance` 출력을 확인했다.
  - 실제 Supabase RPC는 이 환경에서 확인하지 못했다(배포 후 관리자 탭으로 확인).

## 2026-12-09 · 개선 요청 탭

- 담당 및 브랜치는 Claude Code, `claude/feedback`
- 기준 커밋은 PR #28 병합 후 `origin/main`.
- 사용자 요청: 플레이어 개선 요청을 우선 모아두기만 한다. 자동 처리(AI가 읽고 고쳐서 배포)는 나중에 한다.
- 서버(`supabase/migrations/20261209000036_feedback.sql`)
  - `public.feedback` 테이블: 종류 `ui|balance|bug|idea|etc`(필수 선택), 제목 2~60자, 본문 2~1000자, 상태 `new|seen|done|rejected`, `reply`.
  - RLS: 본인 것만 읽기(관리자는 전체), 본인 이름으로만 쓰기, 상태 변경·삭제는 관리자만.
  - 트리거 `feedback_guard`: 한국 시간 하루 5건 제한, `username`은 서버에서 채운다. 공지 1건도 같은 파일에 있다.
- 클라이언트
  - `Cloud.sendFeedback`·`loadFeedback(all)`·`setFeedback`을 추가했다.
  - 화면 `feedback`(마을 아이콘 줄 「개선 요청」, 로그인 시만 보임)에 종류 선택, 본문, 내가 보낸 요청과 상태가 있다.
  - 관리자 대시보드에 「개선 요청」 탭을 추가했다. 최근 300건이고, 상태는 드롭다운으로 바꾼다. 「새 요청 복사」는 `#id [종류] 제목` + 본문 형식으로 클립보드에 넣는다.
- 처리 규칙을 `AGENTS.md` 「개선 요청 처리」에 추가했다. 화면·버그는 AI가 판단해 바로 배포하고, 밸런스는 데이터와 함께 사용자와 상의한다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - 이 환경에서는 Supabase에 접속할 수 없어 실제 저장·RLS·하루 제한은 확인하지 못했다. 배포 후 실제로 1건 보내 확인이 필요하다.
- 나중 작업(보류): 요청을 GitHub 이슈로 옮기는 Actions(사용자 Actions 사용량 문제로 보류), 주기적으로 읽고 처리하는 예약 작업, 밸런스 통계 수집.

## 2026-12-09 · 화면 간소화 2차 (파티 편성·단원 상세)

- 담당 및 브랜치는 Claude Code, `claude/ui-simple-2`
- 기준 커밋은 PR #27 병합 후 `origin/main`.
- 파티 편성(`viewParty`)
  - 안내문(전열/후열 효과·장비 교체 팁)은 `?`로 옮겼다. 회복 담당 경고는 성직자가 없을 때만 보인다. 자동 장착·장비 해제는 제목 옆 작은 버튼이다.
  - 편성 프리셋(`presetBar(true)`)을 칩 한 줄로 바꿨다. 칩을 누르면 불러오고, `⋯`(`presetMenu`)로 저장(덮어쓰기 확인)·이름·삭제를 한다. 빈 칸은 「+ 지금 편성 저장」 하나(첫 빈 칸)다.
  - `pcard`: 카드 전체가 `openChar`다. 파티 카드는 열 토글 버튼(`setRow`)과 공격 대상 `<select data-change="setTarget">`, 빼기 `✕`(`.pcx`)를 둔다. 대기 카드는 넣기 `+`만 있고 특성 태그를 숨긴다.
  - 클릭 처리기 맨 앞에서 `select` 안의 클릭은 무시한다(카드의 상세 열기가 같이 일어나지 않게).
- 단원 상세: 「장비 칸을 누르면…」 안내 줄을 없앴다. 자동 장착 설명은 `?`로 합쳤다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 PC·모바일 파티 편성을 확인했다. 프리셋 저장 2번 → `⋯` 메뉴를 확인했다. 공격 대상 드롭다운 변경 시 값은 바뀌고 상세 창은 열리지 않았다.

## 2026-12-09 · 편성 프리셋 「사용 중」 하나만 표시

- 담당 및 브랜치는 Claude Code, `claude/preset-active`
- 기준 커밋은 PR #26 병합 후 `origin/main`.
- 문제: 「사용 중」을 현재 편성과 내용이 같은지로만 판단했다. 그래서 같은 편성을 저장한 프리셋이 여러 개면 모두 「사용 중」으로 표시됐다.
- 수정: `GameState.presetActive`(마지막으로 불러오거나 저장한 칸)를 추가했다. `savePreset`·`loadPreset`에서 설정한다. 그 칸이 현재 편성과 맞을 때만 「사용 중」이다. 값이 없는 예전 저장은 맞는 칸 중 첫 칸만 표시한다. 편성을 바꾸면 어느 칸도 「사용 중」이 아니다.
- 서버 공지 migration은 `20261209000034_notice_preset_active.sql`이다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - `tsx`로 저장 2번 후 1번 불러오기 시 `presetActive`가 바뀌는 것을 확인했다.
- 참고: Supabase 접근 토큰이 만료돼 12/09 서버 배포가 한 번 실패했다. 사용자가 새 토큰(만료일 있음)을 `SUPABASE_ACCESS_TOKEN`에 넣은 뒤 성공했다. `Invalid access token` 실패는 토큰 만료다.

## 2026-12-09 · 화면 간소화 1차 (마을·길드·대장간)

- 담당 및 브랜치는 Claude Code, `claude/ui-simple`
- 기준 커밋 `0494bda` (PR #25 병합 후 `origin/main`).
- 사용자 요청: 버튼과 화면 안 내용이 너무 많아 간소화한다. 기능은 없애지 않고 배치만 바꾸고 접는다.
- 마을(`viewTown`)
  - 큰 버튼은 모험·모험가 길드·대장간·잡화점 4개다. 나머지(카드 보관함·펫·광장·용병단장·업적·창고·명예의 전당·관리자·저장)는 아이콘 줄(`.minis`)로 옮겼다.
  - 전직 알림 배너를 없애고 길드 버튼의 `⚡ 전직 N` 배지로 바꿨다. 업적·창고·카드는 받을 것이 있으면 빨간 점을 단다.
  - 다음 목표를 한 줄로 줄였다(설명은 마우스를 올리면 보임). 오늘의 할 일은 기본으로 접고, 요약에 점수와 받을 보상 수를 보인다.
  - 출전 파티는 얼굴 버튼 줄로 바꿨다. 마을 소식은 접는 칸으로 옮겼다. 저장 관리는 아이콘 줄의 「저장」으로 옮겼다.
- 길드: 설명 글은 `?` 도움말로, 자동 교체는 접는 칸(요약에 등급·횟수)으로 바꿨다. 정렬 버튼 6개는 `<select data-change="rosterSort">`로, 단원 카드의 용병 소개 글은 상세 화면에만 보인다.
- 대장간: 재료 줄(`matBar`)은 지금 탭에 쓰는 재료와 골드만 보인다. 설명은 `?`로 옮겼고, 승급 줄은 강화석·골드가 충분할 때만 보인다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright(오프라인 저장)로 마을·길드·대장간을 PC 1100px과 모바일 390px에서 확인했다.
- 다음 후보: 모험 입구·파티 편성·단원 상세 화면도 같은 방식으로 정리하는 것(사용자 확인 후).

## 2026-11-27 · 상단 로그아웃 및 전투 중 귀환

- Codex가 `codex/logout-retreat`에서 `718d5ad`를 기준으로 작업했다.
- 던전과 협동 방을 나온 뒤 상단에서 로그아웃할 수 있다. 클라우드 저장이 끝난 뒤 현재 기기 세션을 종료하며, 저장이 실패하면 게임 화면에 머문다. 자동 저장과 즉시 저장은 순서대로 서버에 반영한다.
- 혼자 진행하는 던전의 전투 화면 위에 귀환 버튼을 추가했다. 현재 층 결과는 이미 확정되어 있으므로 연출을 끝내고 기존 결과·보상 정산으로 이동한다. 다음 층 자동 진행은 중단되며 전멸·시간 초과 판정은 유지된다.
- 타입 검사, 스모크 테스트, 클라우드 모드 빌드, `git diff --check` 통과. Playwright로 모바일·PC 귀환, 저장 후 로그아웃, 저장 실패 시 로그아웃 보류를 확인했다. 인증과 저장은 모의 응답을 사용했다.

## 2026-11-27 · 모바일 로그인 및 마을 메뉴 롤백

- Codex가 `codex/revert-mobile-ui`에서 PR #23의 화면 변경을 되돌렸다. `src/ui/main.ts`와 `src/ui/style.css`가 적용 전 `ee69cdc`와 일치함을 확인했다.
- 기존 공지 migration은 보존하고 모바일 UI 공지만 제거하는 후속 migration을 추가했다.
- 타입 검사, 스모크 테스트, 클라우드 모드 빌드, `git diff --check`가 통과했다. 빌드에 Vite 청크 크기 경고가 표시됐다.

## 2026-11-27 · 모바일 로그인 및 마을 메뉴

- Codex가 `codex/mobile-ui` 브랜치에서 `ee69cdc`를 기준으로 작업했다.
- 화면 폭 600px 이하에서 로그인·회원가입 폼을 간결하게 표시한다. 기존 저장이 있으면 계정 로그인이나 세션 복원 후 마을로 진입한다. 첫 계정은 주인공 이름을 정하거나 저장을 가져온 후 시작한다.
- 마을 우측 상단에 콘텐츠 메뉴를 두고 첫 화면에는 마을 풍경, 전투력·골드, 목표와 접힌 일일 보상을 배치했다. 공지 migration을 추가했다.
- Playwright에서 인증 응답을 모의해 320×568 회원가입·캐릭터 생성, 390×730 기존 저장 로그인, 양쪽의 마을 메뉴·던전 이동과 새로고침 후 복원, 1100px PC 시작 화면을 확인했다. 운영 Supabase 계정으로는 테스트하지 않았다.
- `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check` 통과. 빌드에 Vite 청크 크기 경고가 표시됐다.

## 2026-11-26 · 전투 그림 4단계 제작 및 게임 적용

- 담당은 Codex, 작업 브랜치는 `codex/art-4`, 기준 커밋은 `fbf39ff`이다.
- 4인 레이드 보스·촉수, 벨리알 세 형태, 일일 던전과 보물 고블린의 기본 20장과 공격 11장을 추가했다. 원본은 1024×1024 투명 PNG이며, `python3 scripts/sprites.py`로 WebP 31장과 manifest 항목 20개를 만들었다.
- `MON_SIZE`에 작은 몬스터 5종 및 큰 몬스터 3종의 표시 비율을 추가했다. 일일 던전의 큰 몬스터가 겹치는 문제를 줄이기 위해 가로 위치를 벌렸고, 모바일 4인 레이드 보스의 공격 그림이 잘리지 않도록 화면 폭별 축소를 적용했다.
- `ART_SPEC.md`의 4단계 20항목을 적용됨으로 갱신했다. 공지 migration은 `20261126000029_notice_art4.sql`이다.
- `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다. 빌드에 Vite 청크 크기 경고가 표시됐다.
- Playwright로 황금 금고·제련의 광맥·강철 채석장·경험의 탑에 입장해 PC와 390px에서 새 몬스터 12종의 위치와 크기를 확인했다.
- 임시 페이지에서 실제 레이드 아이콘과 `mountStage`·`playEvents`를 사용해 1100px·390px·320px에서 세 보스의 기본–공격–기본 전환 및 촉수 표시를 확인했다. 임시 파일은 커밋에서 제외했다. 실시간 4인 레이드 연결은 검증하지 않았다.

## 2026-11-26 · 절대영도 좌우 방향 표시 수정

- 담당은 Codex, 작업 브랜치는 `codex/dodge-facing`, 기준 커밋은 `1471c1c`이다.
- 절대영도에서 레이드 아이콘 래퍼의 기존 반전을 해제해 방향 입력의 반전만 적용한다. 내 캐릭터와 유령 캐릭터에 동일하게 적용된다. 공지 migration을 추가했다.
- 실제 레이드 아이콘과 같은 래퍼를 넣은 임시 페이지에서 Chromium 키보드·모바일 패드 좌우 입력 및 유령 표시를 검증했다. 실시간 레이드에는 접속하지 않았다.
- `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check` 통과. 빌드에 Vite 청크 크기 경고가 표시됐다.

## 2026-11-26 · 절대영도 대쉬와 직업 그림 비율 수정

- 담당은 Codex, 작업 브랜치는 `codex/dodge-dash`, 기준 커밋은 `eaa6240`이다.
- Shift와 모바일 대쉬 버튼으로 지상·공중에서 마지막 좌우 입력 방향으로 대쉬한다. 기본 방향은 오른쪽이고, 무적은 0.25초, 재사용 대기시간은 1.5초다. 대쉬 중 반투명 효과와 쿨타임 중 버튼 비활성화를 추가했다.
- 기존 `onPos` 위치 전송에 대쉬 상태와 방향을 추가해 유령 캐릭터에도 표시한다. 얼음 생성 간격 계산의 기본값을 0.95초에서 0.90초로 조정했다.
- 절대영도에 한해 스프라이트 원본 비율을 적용하고 공격 자세 그림을 숨겼다. 공지 migration은 `20261126000027_notice_dodge_dash.sql`이다.
- `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check` 통과. 빌드에 Vite 청크 크기 경고가 표시됐다.
- 임시 절대영도 페이지에서 Chromium PC·모바일로 방향·지상 및 공중 입력·쿨타임·유령 표시·그림 비율·결과 표시를 확인했다. 같은 얼음 충돌에서 대쉬로 피격이 방지되는 것도 확인했다. 임시 페이지는 커밋에서 제외했다.
- 위치 수신은 임시 페이지에서 검증했다. Supabase 실시간 4인 레이드와 전체 난이도 변화는 확인하지 못했다.

## 2026-11-26 · AGENTS.md 배포 규칙 (Codex 인수인계)

- 담당 및 브랜치는 Claude Code, `claude/deploy-rules`
- 기준 커밋 `af010ac` (PR #18 병합 후 `origin/main`).
- `AGENTS.md`에 「배포 규칙」 절을 추가했다. 지금까지 대화로만 지켜온 규칙을 문서로 옮긴 것이다.
  - 병합이 곧 배포이고, 사용자가 요청할 때만 병합한다.
  - 공지 migration을 추가한다. 적용된 migration은 지우지 않는다.
  - Supabase CLI 다운로드 횟수 제한 실패는 재실행한다.
  - 그림 변환 스크립트를 쓴다. 시트 「패치 기록」은 Claude Code가 맡는다.
- 사용자가 주간 사용량 때문에 남은 개발을 Codex에 맡길 수 있다. Codex에 넘기기 좋은 다음 작업:
  1. 절대영도(`src/ui/dodge.ts`): 회피 수단 추가(대쉬 0.25초 무적·쿨 1.5초 또는 2단 점프 — 사용자 결정 대기). 미니게임에서 직업 그림이 세로로 늘어나는 버그도 고쳐야 한다. 원인은 `.dg-spr img{width:100%}`와 `spriteImg`의 고정 height다. 미니게임에서는 비율을 유지하고 `.s2atk`를 숨긴다.
  2. 전투 그림 4단계(`docs/ART_SPEC.md` 단계 4, 20항목): 레이드 보스 `abyssKing`·`frostLord`·`bloodEmpress`, 일일 던전·특수 몬스터.
- Claude Code가 다음에 할 일: Codex가 배포한 변경을 「패치 기록」 시트에 옮기기(98행까지 기록됨).
- 문서만 바꿨다. `git diff --check`를 확인했다.

## 2026-11-26 · 전투 그림 3단계 게임 적용 (몬스터 92종)

- 담당 및 브랜치는 Claude Code, `claude/art-apply-3`. Codex의 `codex/art-3a`(#13), `codex/art-3b`(#14), `codex/art-3c`(#17), `codex/art-3-tracking`(#15)을 병합해 포함했다.
- 기준 커밋 `379c0cd` (PR #16 병합 후 `origin/main`).
- 변경 사항
  - 3단계 92종(보스 15종은 공격 자세 포함) webp와 `src/data/spriteManifest.ts`를 생성했다. 이제 134종이고 webp 합계는 6.1MB다(전투에 나온 그림만 내려받는다).
  - `scripts/sprites.py`: 원본이 바뀌지 않은 그림은 기존 manifest 값을 쓰고 건너뛴다. 전체 변환은 약 7분, 건너뛰면 약 30초다.
  - `src/ui/stage2d.ts`의 `MON_SIZE`: 작은 짐승·벌레·정령(0.6~0.88)과 골렘·거인류(1.1~1.2) 크기를 정했다.
  - `docs/ART_SPEC.md`: 3단계 92항목을 `적용됨`으로 바꿨다. 남은 `요청`은 4단계 20항목이다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 7·15·20·25·30·35·40·45·50층을 확인했다. 지역 보스와 졸개가 모두 그림으로 나오고(도트 대체 없음), 크기가 자연스럽다.
  - 51층 이후(마왕성·마왕방)는 테스트 저장으로 입장 경로를 만들지 못해 화면 확인을 하지 못했다. 그림 파일과 manifest 항목은 확인했다.
- 다음: 4단계(레이드·일일 던전·특수 20항목).

## 2026-11-26 · 전투 중 MP 갱신 · 모바일 무대 겹침

- 담당 및 브랜치는 Claude Code, `claude/known-fixes`
- 기준 커밋 `d3a722f` (PR #12 병합 후 `origin/main`).
- 변경 사항
  - MP: `skill` 이벤트에 쓴 뒤 남은 `mp`·`maxMp`를 실었다(MP가 있는 유닛만, `src/core/types.ts`·`src/core/combat.ts`의 `useSkill`). `applyEvent`가 `statusMp()`로 상태창 MP 막대와 숫자를 바로 줄인다. 패시브 회복처럼 이벤트 없이 바뀌는 MP는 기존처럼 층이 끝날 때 맞춰진다.
  - 모바일(≤600px) 무대: `.s2`를 정사각형(`aspect-ratio: 1/1`)으로 바꿨다. 줄 배치는 `COL_Y_M`(세로 간격 넓힘)과 `COL_X_M`(앞줄끼리 더 떨어지게)을 쓰고, 엇갈림도 2배로 했다. PC 배치는 그대로다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright 모바일(390px)로 지하묘지 2층·5층 보스에서 이름표·그림이 겹치지 않는 것을 확인했다. 전투 도중 상태창 MP가 줄어드는 것도 확인했다(168→160 등).

## 2026-11-26 · 일반 전투 무대 스킬 이펙트

- 담당 및 브랜치는 Claude Code, `claude/stage-fx`
- 기준 커밋 `b257803`. 같은 시각에 열린 `claude/r4-art`(PR #11)와 `src/ui/r4stage.ts`·`src/ui/main.ts`를 함께 고친다. 병합 순서는 상관없지만 두 번째 병합 때 충돌을 확인한다.
- 변경 사항
  - `src/ui/r4stage.ts`: 이펙트 함수들(`center`·`fxEl`·`lunge`·`shake`·`areaFx`·`selfFx` 등)이 모듈의 `host` 대신 `fxH()`·`fxLayer()`·`SPR()`·`sideOf()`를 쓰게 바꿨다. 기본값은 레이드 무대 그대로다.
  - `stageSkillFx(stage, skill, actor, targets, opts)`를 추가했다. 그리는 동안만 무대를 바꾼다(`FX`). 레이드와 같은 `fxFor()` 표를 쓴다.
  - `src/ui/stage2d.ts`: `fxSkill(skill, actor, targets, opts)`를 추가했다. 이름으로 유닛을 찾고, 편은 `.s2u.p`/`.s2u.e`로 나눈다.
  - `src/ui/main.ts`의 `playFloor`: `skill` 이벤트에서 다음 공격 전까지의 피해(없으면 회복) 대상을 모아 이펙트를 재생하고 기다린다(최대 1.5초). 2배속은 짧게, 스킵은 재생하지 않는다. 기본 공격은 기존 돌진만 있다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 지하묘지 3층에서 메테오(낙하·폭발)와 늑대 소환 이펙트를 확인했다.
  - 레이드 무대는 가짜 상태 임시 페이지(커밋 안 함)에서 메테오 이펙트가 그대로 나오는 것을 확인했다.
## 2026-11-26 · 4인 레이드 무대 전투 그림 적용

- 담당 및 브랜치는 Claude Code, `claude/r4-art`
- 기준 커밋 `b257803` (PR #10 병합 후 `origin/main`). 시작 시 Codex의 새 그림·열린 PR이 없음을 확인했다.
- 변경 사항
  - `src/ui/main.ts`의 `unitIcon`: 파티는 직업 그림(없으면 같은 계열 1차 → 도트), 보스·졸개는 `mon/<mid>` 그림(없으면 도트)을 쓴다. 파티는 왼쪽에 서므로 `.r4face.flip`으로 좌우를 뒤집는다. 36px 이하(순서 막대)는 도트를 그대로 쓴다.
  - 크기는 예전 도트 크기 기준이다. 파티 ×1.7, 보스 ×1.45, 졸개 ×1.8. 모바일은 `.r4stage2 --k: .55`.
  - `src/ui/r4stage.ts`: 공격·스킬 순간 `.r4face`에 `atking`을 붙여 공격 자세를 보인다(보통 650ms, 빠르게 300ms).
  - `src/ui/stage2d.ts`의 `spriteImg`: `var(--k, 1)`로 무대 밖에서도 크기가 잡힌다. 공격 자세 CSS를 `.atking` 공용 규칙으로 바꿨다.
  - 전투 꾸미기(오라·이름표·등장 효과)는 기존 레이드 표시를 그대로 둔다. 망토는 그림에 표시하지 않는다(사용자 결정: 전투 꾸미기 작업 안 함).
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - 실시간 서버 없이 `mountStage`·`playEvents`를 가짜 상태로 띄우는 임시 페이지(커밋 안 함)를 만들었다. 거기서 파티 공격·보스 공격 자세와 PC·모바일 크기를 확인했다.
- 남은 점: 4인 레이드 보스 3종(`abyssKing`·`frostLord`·`bloodEmpress`)은 4단계 그림이 올 때까지 도트다.

## 2026-11-26 · 전투 그림 2단계 게임 적용

- 담당 및 브랜치는 Claude Code, `claude/art-apply-2`. Codex의 `codex/art-2`(#8, 그림 64장)와 `codex/art-2-tracking`(#9, TASKS 상태)을 병합해 포함했다.
- 기준 커밋 `db1c4e1` (PR #7 병합 후 `origin/main`).
- 변경 사항
  - `scripts/sprites.py`: 2단계부터 공격 자세 원본이 기본 자세와 같은 배율이다. 그래서 같은 비율로 줄이고, 원본에서 오른쪽·아래 끝 위치 차이를 `ar`·`ab`(webp 픽셀)로 기록한다. 1단계 5종(`LEGACY_FIT`)은 기존 보정(0.92배, 오른쪽 아래 정렬)을 그대로 쓴다.
  - `src/ui/stage2d.ts`: 공격 자세 `<img>`에 `right`·`bottom` 오프셋을 적용한다.
  - `docs/ART_SPEC.md`: 직업 32항목을 `적용됨`으로 표시하고, 같은 배율 규칙을 4절에 적었다.
  - webp는 42종 2.6MB다(전투에 나온 그림만 내려받는다).
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 파티 직업을 아이기스 군주·대마도사·성인·용기사로 바꿔 지하묘지 2층에서 기본 자세와 공격 자세를 확인했다. 두 자세의 크기와 위치가 맞는다.
- 남은 점: 4인 레이드 무대는 아직 도트다. 다음 그림 단계는 3단계(지역별 몬스터)다.

## 2026-11-26 · 전투 그림 1단계 게임 적용

- 담당 및 브랜치는 Claude Code, `claude/art-apply-1` (`codex/art-1` PR #6을 병합해 포함)
- 기준 커밋 `ad8eccc` (PR #5 병합 후 `origin/main`).
- 변경 사항
  - `scripts/sprites.py` 추가: `public/sprites/*/*.png` 원본(1024)을 그림 영역만 잘라 높이 256 webp로 만들고 `src/data/spriteManifest.ts`를 생성한다. 원본 PNG는 그대로 둔다.
  - 공격 자세 원본은 무기 때문에 작게 맞춰져 있다. 그래서 공격 자세 높이를 기본의 0.92배(`ATK_RATIO`)로 다시 맞춘다. 화면에서는 기본 그림 오른쪽 아래(뒤꿈치)에 맞춰 겹쳐 둔다.
  - `src/ui/stage2d.ts`: `spriteImg(key, h)`, `monSpriteH()`, `JOB_SPRITE_H`(116px)를 추가했다. 공격(`fxLunge`) 순간 `.atking` 클래스로 공격 자세를 보인다.
  - 적이 돌진·피격될 때 좌우 뒤집힘이 풀리던 기존 버그를 고쳤다(애니메이션 transform에 `scaleX(-1)` 포함).
  - `src/ui/main.ts`: 파티와 결투 상대는 직업 그림을 쓴다(없으면 같은 계열 1차 → 도트 아바타). 몬스터는 `mon/<id>` 그림이 있으면 쓰고, 없으면 도트를 쓴다.
  - 크기: 직업 116px, 몬스터 108px(정예 ×1.12, 보스 210px). `MON_SIZE`로 쥐 0.55, 박쥐 0.62, 해골 기사 1.08을 맞췄다. 모바일은 `.s2 --k: .5`로 줄인다.
  - `docs/ART_SPEC.md`: 1단계 10항목을 `적용됨`으로 표시하고, webp 변환 설명을 추가했다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 지하묘지 2층(일반)과 5층(묘지기 모르텐)을 PC·모바일에서 확인했다. 공격 순간 자세 전환과 모르텐 공격 자세도 확인했다.
  - 전사 공격 자세에 들어 있는 베기 효과는 게임 쪽에 따로 베기 효과가 없어 겹치지 않는다.
- 남은 점
  - 4인 레이드 무대(`src/ui/r4stage.ts`)는 아직 도트 그대로다(꾸미기 표시와 함께 다음에 적용).
  - 2~5차 직업은 그림이 올 때까지 같은 계열 1차 그림을 쓴다. 그래서 같은 직업 단원끼리 똑같이 보인다.
  - 전투 무대에서는 단원 꾸미기(망토·오라)가 보이지 않는다.

## 2026-11-26 · 전투 그림 스펙·요청 목록

- 담당 및 브랜치는 Claude Code, `claude/art-spec`
- 기준 커밋 `abe7e6f` (PR #4 병합 후 `origin/main`).
- `docs/ART_SPEC.md`를 추가했다. 스타일, 파일 규격(투명 PNG·왼쪽 보기·전신), 포즈(`idle`, 일부 `atk`), 파일 위치(`public/sprites/<job|mon>/<ID>.png`, `<ID>_atk.png`), 생성 프롬프트 예시, 4단계 계획, 요청 목록(직업 36 + 몬스터 118 = 154항목, atk 63장)이 들어 있다.
- 레퍼런스 그림 2장을 `docs/art/ref_job.png`, `docs/art/ref_monster.png`로 넣었다(투명 처리, 왼쪽 보기).
- `docs/CLAUDE_RESUME.md`에 이미지 요청 내역 위치 한 줄을 추가했다.
- 공격 모션: 모든 유닛에 코드 모션(돌진·흔들림·베기 궤적)을 붙이고, 직업과 보스만 `atk` 그림으로 바꾼다.
- Codex 참고: 그림 파일만 `codex/art-<단계>` 브랜치로 올리면 된다. 코드와 요청 목록 상태 칸은 Claude Code가 적용할 때 갱신한다.
- 문서만 바꿨다. 링크 경로와 `git diff --check`를 확인했다. 코드 변경이 없어 typecheck, smoke, build는 실행하지 않았다.

## 2026-11-26 · 2D 전투 무대 전열·후열 배치

- 담당 및 브랜치는 Claude Code, `claude/stage-rows`
- 기준 커밋 `f5468e4`. 시작 시 Codex의 새 커밋, 열린 PR, 새 이미지가 없음을 확인했다.
- 변경 사항
  - `src/ui/stage2d.ts`: 고정 자리표(`PARTY_POS`/`ENEMY_POS`/`BOSS_ADD_POS`)를 없애고 `formation()`·`enemyFormation()`으로 바꿨다. 전열은 가운데 쪽 줄(파티 x 60, 적 x 40), 후열은 그 뒤 20% 줄(파티 x 80, 적 x 20)에 세운다. 한 줄 인원에 따라 세로 간격을 나눈다. `unitBox`는 `slot` 대신 `pos`를 받는다.
  - 몬스터는 앞줄 최대 3, 나머지 뒷줄. 보스가 있으면 보스는 뒤 가운데(18, 88), 졸개는 앞줄. 싸움 중 소환은 `SUMMON_POS` 빈자리로 간다.
  - 결투 상대: `UnitSnap`에 `row`를 추가했다(`src/core/types.ts`, `src/core/combat.ts`의 `snap`). 상대도 전열·후열대로 선다.
  - 4인 레이드(`src/ui/r4stage.ts`): `R4Unit`에 `row`를 추가했다(`src/core/raid4battle.ts`). 파티는 왼쪽에서 전열 x 34, 후열 x 14로 선다. 예전 클라이언트가 보낸 상태에는 `row`가 없어 전열로 처리한다.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check`가 통과했다.
  - Playwright로 던전 3층(일반)과 10층(보스)을 PC·모바일에서 확인했다. 전열(전사 2)이 앞, 후열(성직자·궁수)이 뒤에 선다.
  - 결투와 4인 레이드는 실시간 서버가 필요해 화면 검증을 하지 못했다.
- 알려진 문제: 모바일에서 같은 줄 유닛의 이름표가 조금 겹친다(기존과 같음).

## 2026-11-26 · Claude 작업 시작·재개 규칙

- 담당 및 브랜치는 Claude Code, `claude/resume-rules`
- 기준 커밋 `2d9f378` (PR #2 병합 후 `origin/main`).
- `docs/CLAUDE_RESUME.md`를 추가했다. 작업 시작·재개 때 최신 커밋과 열린 PR을 확인하고, Codex가 올린 이미지를 요청 내역과 대조해 적용한다. 이미 적용된 리소스는 다시 처리하지 않는다.
- `CLAUDE.md`가 `AGENTS.md`와 함께 이 문서를 불러오도록 한 줄 추가했다. `AGENTS.md`는 바꾸지 않았다.
- 문서만 바꿨다. 참조 경로와 `git diff --check`를 확인했다. 코드 변경이 없어 typecheck, smoke, build는 실행하지 않았다.
- Codex 참고: 이미지를 올릴 때 파일 이름에 요청 ID(예: 카드 `c03`)를 넣어주면 대조가 정확하다.

## 2026-11-26 · 대기 브랜치 일괄 배포

- 담당 및 브랜치는 Claude Code, `claude/deploy-pending`
- 기준 커밋 `ad075d2` (PR #1 병합 직후 `origin/main`).
- 합친 브랜치: `feat/stage2d`(모든 전투 2D 무대, `src/ui/stage2d.ts`), `feat/raid-abyss`(4인 레이드 심연 1~10단계), `feat/preset-gear`(편성 프리셋에 장비 포함), `feat/skill-fx`(4인 레이드 스킬 이펙트, `src/ui/skillfx.ts`).
- 충돌 해결
  - `src/state/game.ts`의 `claimR4`: main의 처치 꾸미기 지급(`boss` 인자)과 심연 첫 돌파 기록을 합쳤다. 반환은 `[...firstLine, ...lines, ...cosLine]`.
  - `src/data/cosmetics.ts`의 `raidCosmetics`: 심연 난이도(`abyssN`)는 헬과 같은 등급으로 취급한다.
  - `src/ui/main.ts`: 4인 레이드 방 화면에서 실패 보상 확인(`r4ask`)과 심연 선택 드롭다운을 함께 둔다. 도전권 표시는 `G.r4SlotOf(d)`로 심연을 하나의 칸으로 본다.
  - `src/ui/r4stage.ts`, `src/ui/style.css`, `src/data/achievements.ts`: 양쪽 내용을 모두 유지했다.
- 공지 migration: 브랜치에 있던 `000007_notice_abyss`, `000008_notice_preset_gear`와 새 `000019_notice_stage2d_fx`.
- 검증
  - `npm run typecheck`, `npm run smoke`, `npm run build`, `git diff --check origin/main...HEAD`가 모두 통과했다. 빌드에서 Vite 500 kB 청크 경고가 그대로 나온다.
  - Playwright(오프라인 저장)로 던전 10층 보스전 2D 무대를 PC와 모바일에서 확인했다.
  - 4인 레이드 심연과 스킬 이펙트는 Supabase 실시간 연결이 필요해 이 환경에서는 화면 검증을 하지 못했다.
- 알려진 문제
  - 모바일 2D 무대에서 유닛 이름표가 조금 겹친다.
  - 전투 중에는 MP 바가 갱신되지 않고 층이 끝날 때만 갱신된다.
- 다음 작업은 전투 그림 교체(공격 모션 방식 결정)와 랜덤 디펜스 디자인 재작업이다.

## 2026-11-26 · 공동 개발 문서 설정

- 담당 및 브랜치는 Codex, `codex/ai-collaboration`
- 기준 커밋 `ffd4b0a`. 로컬 `HEAD`와 GitHub의 `main`이 일치함을 확인했다.
- 변경 사항은 공통 개발 규칙, Claude Code의 규칙 참조, 작업 현황표와 인수인계 기록이다.
- `git diff --cached --check`와 문서 경로 및 변경 파일 목록을 확인했다. 별도 npm 캐시를 사용한 `npm ci`, `npm run typecheck`, `npm run smoke`, `npm run build`가 통과했다. 빌드에서 Vite의 500 kB 청크 크기 경고가 표시됐다.
- 다음 작업은 `docs/TASKS.md`에 담당과 범위를 기록한 뒤 각 AI의 작업 브랜치에서 시작한다.
