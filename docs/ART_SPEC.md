# 전투 그림 스펙 · 요청 목록

2D 전투 무대에 들어갈 캐릭터(직업)와 몬스터 그림의 규격과 요청 목록이다. 그림을 만들어 올리는 쪽(Codex)은 이 문서대로 파일을 올리고, 게임에 적용하는 쪽(Claude Code)은 아래 요청 목록과 대조해 적용한다. 적용한 행은 상태를 `적용됨`으로 바꾼다.

## 1. 스타일

- 레퍼런스: [직업 예시 (성기사)](art/ref_job.png), [몬스터 예시 (해골 기사)](art/ref_monster.png). 두 장과 같은 화풍으로 맞춘다.
- 치비(SD) 픽셀 아트, 2.5~3등신. 굵은 검정 외곽선과 선명한 색을 쓴다. 판타지 RPG 느낌으로 그린다.
- 직업은 사람 캐릭터다. 같은 계열(전사·마법사·궁수·성직자)은 차수가 올라갈수록 장비가 화려해진다. 1차가 가장 수수하고, 5차가 금장식·빛 효과로 가장 화려하다.
- 몬스터는 등신을 자유롭게 정해도 된다(해골 예시처럼). 보스는 졸개보다 위압감 있게 그린다.
- 노출이 심한 의상이나 선정적인 포즈는 쓰지 않는다. 피·잔혹한 표현도 넣지 않는다.

## 2. 파일 규격

| 항목 | 규격 |
| --- | --- |
| 형식 | PNG, **투명 배경** (흰 배경·체크무늬 배경 안 됨) |
| 크기 | 정사각형 1024×1024 권장 (최소 512×512) |
| 구도 | 전신, 서 있는 자세, 무기 포함. 발끝이 그림 아래쪽 가장자리 가까이 오게 |
| 방향 | **모두 왼쪽을 본다** (적은 게임에서 좌우를 뒤집어 쓴다) |
| 여백 | 자유. 잘라내기와 크기 맞춤은 적용할 때 자동으로 한다 |
| 그림자·바닥 | 넣지 않는다 (게임에서 그린다) |

## 3. 포즈

- `idle`: 서 있는 기본 자세. 모든 항목에 필요하다.
- `atk`: 공격하는 순간의 자세. 무기를 휘두르거나, 활을 쏘거나, 마법을 내뻗는 동작이다. 같은 캐릭터를 같은 옷·색·크기로 그리고 자세만 바꾼다. 요청 목록에서 포즈가 `idle, atk`인 항목만 그린다.
- 공격할 때 `atk` 그림으로 잠깐 바뀐다. 돌진·흔들림·베기 궤적 같은 움직임은 게임 코드가 붙인다. 그 외 항목은 `idle` 한 장에 코드 모션만 쓴다.

## 4. 파일 이름과 위치

- 공격 자세는 기본 자세와 **같은 배율**로 그린다(2단계부터). 스크립트가 원본의 위치 차이를 그대로 옮겨 겹친다.
- 게임은 원본 PNG를 직접 쓰지 않는다. `python3 scripts/sprites.py`가 원본 옆에 `<ID>.webp`(높이 256px로 자름)와 `src/data/spriteManifest.ts`를 만들고, 게임은 이 둘을 쓴다. 원본 PNG는 그대로 둔다.

- 위치: `public/sprites/<종류>/<ID>.png`, 공격 자세는 `<ID>_atk.png`.
  - 예: `public/sprites/job/warrior.png`, `public/sprites/job/warrior_atk.png`, `public/sprites/mon/skeleton.png`
- `<종류>/<ID>`는 아래 요청 목록의 ID를 그대로 쓴다(영문, 대소문자 구분). 한글 파일 이름은 쓰지 않는다.
- 올릴 때: `codex/art-<단계>` 브랜치(예: `codex/art-1`)에서 그림 파일만 추가해 PR을 연다. 코드와 이 문서의 상태 칸은 고치지 않는다. 적용은 Claude Code가 한다.
- 한 단계를 한 번에 다 올리지 않아도 된다. 다 된 것부터 올린다.

## 5. 생성 프롬프트 예시

이미지 생성 도구에 쓸 영어 프롬프트 틀이다. `{...}`만 바꾼다.

```text
chibi pixel art sprite of {subject}, full body, standing, facing left, {pose},
2.5-head-tall SD proportions, bold black outline, vibrant colors, fantasy RPG game character,
transparent background, no shadow, no ground, centered, same style as the reference image
```

- `{subject}` 예: `a knight in silver plate armor with a blue cape and a longsword` (직업 `knight`), `a skeleton soldier with a rusty sword and a broken shield` (몬스터 `skeleton`)
- `{pose}`: `idle pose` 또는 `attack pose, swinging the weapon` (궁수: `drawing a bow`, 마법사: `casting a spell with an outstretched hand`, 성직자: `raising a staff with holy light`)
- 레퍼런스 이미지(`docs/art/ref_*.png`)를 같이 넣으면 화풍이 맞는다. `atk`는 같은 캐릭터의 `idle` 그림을 레퍼런스로 넣고 자세만 바꾸라고 하면 일관성이 좋다.

## 6. 단계

1. **1단계: 시험 적용.** 기본 직업 4종(idle+atk)과 첫 지역(버려진 지하묘지) 몬스터 6종이다. 이걸로 게임에 붙여보고 규격을 확정한다.
2. **2단계: 나머지 직업 32종** (idle+atk)
3. **3단계: 던전 지역별 몬스터** (보스는 idle+atk)
4. **4단계: 레이드·일일 던전·특수 몬스터**

## 7. 요청 목록

상태: `요청` → `업로드됨` (그림 PR 병합) → `적용됨` (게임 반영). 항목은 154개(`idle` 154장)이고, `atk` 63장을 더하면 모두 217장이다.

| ID | 이름 | 종류 | 단계 | 포즈 | 메모 | 상태 |
| --- | --- | --- | --- | --- | --- | --- |
| `job/warrior` | 전사 | 직업 · 전사 1차 | 1 | idle, atk | 기본형 — 같은 계열 상위 직업의 바탕 | 적용됨 |
| `job/mage` | 마법사 | 직업 · 마법사 1차 | 1 | idle, atk | 기본형 — 같은 계열 상위 직업의 바탕 | 적용됨 |
| `job/archer` | 궁수 | 직업 · 궁수 1차 | 1 | idle, atk | 기본형 — 같은 계열 상위 직업의 바탕 | 적용됨 |
| `job/priest` | 성직자 | 직업 · 성직자 1차 | 1 | idle, atk | 기본형 — 같은 계열 상위 직업의 바탕 | 적용됨 |
| `job/knight` | 나이트 | 직업 · 전사 2차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/berserker` | 버서커 | 직업 · 전사 2차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/elementalist` | 원소술사 | 직업 · 마법사 2차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/warlock` | 흑마법사 | 직업 · 마법사 2차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/ranger` | 레인저 | 직업 · 궁수 2차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/hunter` | 사냥꾼 | 직업 · 궁수 2차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/paladin` | 팔라딘 | 직업 · 성직자 2차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/archpriest` | 대사제 | 직업 · 성직자 2차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/guardian` | 수호 기사단장 | 직업 · 전사 3차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/slaughterer` | 학살자 | 직업 · 전사 3차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/archmage` | 대마도사 | 직업 · 마법사 3차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/necromancer` | 네크로맨서 | 직업 · 마법사 3차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/sharpshooter` | 신궁 | 직업 · 궁수 3차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/beastlord` | 야수왕 | 직업 · 궁수 3차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/crusader` | 성전사 | 직업 · 성직자 3차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/archbishop` | 대주교 | 직업 · 성직자 3차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/aegisLord` | 아이기스 군주 | 직업 · 전사 4차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/warlord` | 전쟁군주 | 직업 · 전사 4차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/sage` | 현자 | 직업 · 마법사 4차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/lich` | 리치 | 직업 · 마법사 4차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/windArcher` | 바람의 사수 | 직업 · 궁수 4차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/wildKing` | 대지의 군주 | 직업 · 궁수 4차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/templar` | 템플러 | 직업 · 성직자 4차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/saint` | 성인 | 직업 · 성직자 4차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/titan` | 불멸의 수호신 | 직업 · 전사 5차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/bloodGod` | 혈신 | 직업 · 전사 5차 | 2 | idle, atk | 전사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/starSage` | 성좌의 대현자 | 직업 · 마법사 5차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/deathLord` | 죽음의 군주 | 직업 · 마법사 5차 | 2 | idle, atk | 마법사 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/godslayer` | 신살자 | 직업 · 궁수 5차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/dragonRider` | 용기사 | 직업 · 궁수 5차 | 2 | idle, atk | 궁수 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/avatar` | 신의 화신 | 직업 · 성직자 5차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `job/seraph` | 대천사 | 직업 · 성직자 5차 | 2 | idle, atk | 성직자 계열, 차수가 높을수록 장비 화려하게 | 적용됨 |
| `mon/rat` | 굶주린 쥐 | 몬스터 · 버려진 지하묘지 | 1 | idle |  | 적용됨 |
| `mon/skeleton` | 해골 병사 | 몬스터 · 버려진 지하묘지 | 1 | idle |  | 적용됨 |
| `mon/bat` | 묘지 박쥐 | 몬스터 · 버려진 지하묘지 | 1 | idle |  | 적용됨 |
| `mon/ghoul` | 구울 | 몬스터 · 버려진 지하묘지 | 1 | idle |  | 적용됨 |
| `mon/skeletonKnight` | 해골 기사 | 정예 · 버려진 지하묘지 | 1 | idle |  | 적용됨 |
| `mon/morten` | 묘지기 모르텐 | 보스 · 버려진 지하묘지 | 1 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/monk` | 타락한 수도승 | 몬스터 · 봉인의 신전 | 3 | idle |  | 적용됨 |
| `mon/statue` | 석상 수호자 | 몬스터 · 봉인의 신전 | 3 | idle |  | 적용됨 |
| `mon/assassin` | 그림자 암살자 | 몬스터 · 봉인의 신전 | 3 | idle |  | 적용됨 |
| `mon/spirit` | 마력 정령 | 몬스터 · 봉인의 신전 | 3 | idle |  | 적용됨 |
| `mon/templeGuard` | 신전 수호병 | 정예 · 봉인의 신전 | 3 | idle |  | 적용됨 |
| `mon/velas` | 타락한 대신관 벨라스 | 보스 · 봉인의 신전 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/kobold` | 코볼트 광부 | 몬스터 · 잊힌 광산 | 3 | idle |  | 적용됨 |
| `mon/caveGolem` | 동굴 골렘 | 몬스터 · 잊힌 광산 | 3 | idle |  | 적용됨 |
| `mon/bomberKobold` | 폭약 코볼트 | 몬스터 · 잊힌 광산 | 3 | idle |  | 적용됨 |
| `mon/crystalBat` | 수정 박쥐 | 몬스터 · 잊힌 광산 | 3 | idle |  | 적용됨 |
| `mon/ironGolem` | 철갑 골렘 | 정예 · 잊힌 광산 | 3 | idle |  | 적용됨 |
| `mon/mineKing` | 광산왕의 망령 | 보스 · 잊힌 광산 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/swampToad` | 늪 두꺼비 | 몬스터 · 독안개 늪 | 3 | idle |  | 적용됨 |
| `mon/rotVine` | 썩은 덩굴 | 몬스터 · 독안개 늪 | 3 | idle |  | 적용됨 |
| `mon/mosquito` | 독침 모기떼 | 몬스터 · 독안개 늪 | 3 | idle |  | 적용됨 |
| `mon/lizardman` | 늪지 리자드맨 | 몬스터 · 독안개 늪 | 3 | idle |  | 적용됨 |
| `mon/lizardShaman` | 리자드맨 주술사 | 정예 · 독안개 늪 | 3 | idle |  | 적용됨 |
| `mon/swampWitch` | 늪의 마녀 | 보스 · 독안개 늪 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/frostWolf` | 서리 늑대 | 몬스터 · 얼음 심연 | 3 | idle |  | 적용됨 |
| `mon/iceSpirit` | 얼음 정령 | 몬스터 · 얼음 심연 | 3 | idle |  | 적용됨 |
| `mon/yeti` | 설인 | 몬스터 · 얼음 심연 | 3 | idle |  | 적용됨 |
| `mon/iceArcher` | 빙결 궁수 | 몬스터 · 얼음 심연 | 3 | idle |  | 적용됨 |
| `mon/frostKnight` | 서리 기사 | 정예 · 얼음 심연 | 3 | idle |  | 적용됨 |
| `mon/frostGiant` | 서리 거인 | 보스 · 얼음 심연 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/salamander` | 화염 도롱뇽 | 몬스터 · 용암 대공동 | 3 | idle |  | 적용됨 |
| `mon/lavaGolem` | 용암 골렘 | 몬스터 · 용암 대공동 | 3 | idle |  | 적용됨 |
| `mon/imp` | 불꽃 임프 | 몬스터 · 용암 대공동 | 3 | idle |  | 적용됨 |
| `mon/volcBat` | 화산 박쥐 | 몬스터 · 용암 대공동 | 3 | idle |  | 적용됨 |
| `mon/ifrit` | 이프리트 | 정예 · 용암 대공동 | 3 | idle |  | 적용됨 |
| `mon/flameLord` | 화염 군주 | 보스 · 용암 대공동 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/venomSpider` | 독거미 | 몬스터 · 거미 여왕의 둥지 | 3 | idle |  | 적용됨 |
| `mon/webSpider` | 그물 거미 | 몬스터 · 거미 여왕의 둥지 | 3 | idle |  | 적용됨 |
| `mon/eggCluster` | 거미 알 무리 | 몬스터 · 거미 여왕의 둥지 | 3 | idle |  | 적용됨 |
| `mon/spiderRider` | 암흑 거미 기수 | 몬스터 · 거미 여왕의 둥지 | 3 | idle |  | 적용됨 |
| `mon/spiderPriest` | 거미 사제 | 정예 · 거미 여왕의 둥지 | 3 | idle |  | 적용됨 |
| `mon/spiderQueen` | 거미 여왕 | 보스 · 거미 여왕의 둥지 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/drownedSoldier` | 익사한 병사 | 몬스터 · 수몰된 고대 도시 | 3 | idle |  | 적용됨 |
| `mon/abyssShaman` | 심해 주술사 | 몬스터 · 수몰된 고대 도시 | 3 | idle |  | 적용됨 |
| `mon/coralGolem` | 산호 골렘 | 몬스터 · 수몰된 고대 도시 | 3 | idle |  | 적용됨 |
| `mon/siren` | 세이렌 | 몬스터 · 수몰된 고대 도시 | 3 | idle |  | 적용됨 |
| `mon/seaKnight` | 해저 기사단장 | 정예 · 수몰된 고대 도시 | 3 | idle |  | 적용됨 |
| `mon/abyssWarden` | 심해의 수호자 | 보스 · 수몰된 고대 도시 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/lesserDemon` | 하급 악마 | 몬스터 · 혼돈의 균열 | 3 | idle |  | 적용됨 |
| `mon/hellhound` | 지옥견 | 몬스터 · 혼돈의 균열 | 3 | idle |  | 적용됨 |
| `mon/voidMage` | 공허 마법사 | 몬스터 · 혼돈의 균열 | 3 | idle |  | 적용됨 |
| `mon/fallenKnight` | 타락 기사 | 몬스터 · 혼돈의 균열 | 3 | idle |  | 적용됨 |
| `mon/demonOfficer` | 마족 장교 | 정예 · 혼돈의 균열 | 3 | idle |  | 적용됨 |
| `mon/demonGeneral` | 마장군 | 보스 · 혼돈의 균열 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/sealWarden` | 봉인 파수꾼 | 몬스터 · 봉인의 핵 | 3 | idle |  | 적용됨 |
| `mon/chaosEcho` | 혼돈의 메아리 | 몬스터 · 봉인의 핵 | 3 | idle |  | 적용됨 |
| `mon/coreSpirit` | 핵 정령 | 몬스터 · 봉인의 핵 | 3 | idle |  | 적용됨 |
| `mon/shadowClone` | 그림자 분신 | 몬스터 · 봉인의 핵 | 3 | idle |  | 적용됨 |
| `mon/sealProxy` | 봉인의 대리인 | 정예 · 봉인의 핵 | 3 | idle |  | 적용됨 |
| `mon/sealedOne` | 봉인된 자 | 보스 · 봉인의 핵 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/gargoyle` | 가고일 | 몬스터 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/castleArcher` | 성벽 궁수 | 몬스터 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/hellKnight` | 지옥 기사 | 몬스터 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/castleWarlock` | 마성 술사 | 몬스터 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/siegeGolem` | 공성 골렘 | 정예 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/granit` | 성문지기 그라니트 | 보스 · 마왕성 · 잿빛 성벽 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/wardStone` | 결계석 | 몬스터 · 마왕성 · 잿빛 성벽 | 3 | idle |  | 적용됨 |
| `mon/vampireBat` | 흡혈 박쥐 | 몬스터 · 마왕성 · 피의 회랑 | 3 | idle |  | 적용됨 |
| `mon/bloodKnight` | 혈기사 | 몬스터 · 마왕성 · 피의 회랑 | 3 | idle |  | 적용됨 |
| `mon/thrallGhoul` | 노예 구울 | 몬스터 · 마왕성 · 피의 회랑 | 3 | idle |  | 적용됨 |
| `mon/bloodMage` | 혈마법사 | 몬스터 · 마왕성 · 피의 회랑 | 3 | idle |  | 적용됨 |
| `mon/crimsonGuard` | 진홍 근위대 | 정예 · 마왕성 · 피의 회랑 | 3 | idle |  | 적용됨 |
| `mon/carmilla` | 피의 백작 카르밀라 | 보스 · 마왕성 · 피의 회랑 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/grimoire` | 살아있는 마도서 | 몬스터 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/inkGolem` | 잉크 골렘 | 몬스터 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/librarianGhost` | 사서의 망령 | 몬스터 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/runeSentinel` | 룬 파수병 | 몬스터 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/archLibrarian` | 대사서 | 정예 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/morgath` | 금서의 주인 모르가스 | 보스 · 마왕성 · 금서의 서고 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/cultist` | 광신도 | 몬스터 · 마왕성 · 금서의 서고 | 3 | idle |  | 적용됨 |
| `mon/archDemon` | 상급 악마 | 몬스터 · 마왕성 · 마왕의 옥좌 | 3 | idle |  | 적용됨 |
| `mon/nightmare` | 악몽 | 몬스터 · 마왕성 · 마왕의 옥좌 | 3 | idle |  | 적용됨 |
| `mon/doomGuard` | 파멸 근위병 | 몬스터 · 마왕성 · 마왕의 옥좌 | 3 | idle |  | 적용됨 |
| `mon/succubus` | 서큐버스 | 몬스터 · 마왕성 · 마왕의 옥좌 | 3 | idle |  | 적용됨 |
| `mon/demonDuke` | 마계 공작 | 정예 · 마왕성 · 마왕의 옥좌 | 3 | idle |  | 적용됨 |
| `mon/azazel` | 마왕 아자젤 | 보스 · 마왕성 · 마왕의 옥좌 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/voidWraith` | 공허의 망령 | 몬스터 · 마왕방 · 심연의 문 | 3 | idle |  | 적용됨 |
| `mon/abyssKnight` | 심연 기사 | 몬스터 · 마왕방 · 심연의 문 | 3 | idle |  | 적용됨 |
| `mon/soulReaper` | 영혼 수확자 | 몬스터 · 마왕방 · 심연의 문 | 3 | idle |  | 적용됨 |
| `mon/chaosHound` | 혼돈의 사냥개 | 몬스터 · 마왕방 · 심연의 문 | 3 | idle |  | 적용됨 |
| `mon/voidArchon` | 공허의 집정관 | 정예 · 마왕방 · 심연의 문 | 3 | idle |  | 적용됨 |
| `mon/shadowKing` | 그림자 군주 네르갈 | 보스 · 마왕방 · 심연의 문 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/fallenSeraph` | 타락 치천사 | 몬스터 · 마왕방 · 마왕의 심장 | 3 | idle |  | 적용됨 |
| `mon/hellTitan` | 지옥 거인 | 몬스터 · 마왕방 · 마왕의 심장 | 3 | idle |  | 적용됨 |
| `mon/mindFlayer` | 정신 포식자 | 몬스터 · 마왕방 · 마왕의 심장 | 3 | idle |  | 적용됨 |
| `mon/doomBringer` | 파멸의 전령 | 몬스터 · 마왕방 · 마왕의 심장 | 3 | idle |  | 적용됨 |
| `mon/kingGuard` | 마왕 친위대장 | 정예 · 마왕방 · 마왕의 심장 | 3 | idle |  | 적용됨 |
| `mon/lucifel` | 마왕 루시펠 | 보스 · 마왕방 · 마왕의 심장 | 3 | idle, atk | 크게 그림 (화면에 2배로 표시) | 적용됨 |
| `mon/treasureGoblin` | 보물 고블린 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/abyssKing` | 심연의 왕 아바돈 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 4인 레이드 보스 | 적용됨 |
| `mon/belialFire` | 군단장 벨리알 · 화염 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/belialAbyss` | 군단장 벨리알 · 심연 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/belialFallen` | 군단장 벨리알 · 타락 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/tentacle` | 심연의 촉수 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/goldGolem` | 황금 골렘 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/mimic` | 보물 미믹 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/vaultKeeper` | 금고지기 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/crystalSpirit` | 수정 정령 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/shardGolem` | 광맥 골렘 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/crystalHeart` | 수정 심장 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/rockGiant` | 바위 거인 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/stoneBeetle` | 돌갑충 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/quarryLord` | 채석장 감독관 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/trainingDummy` | 수련 허수아비 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/swordInstructor` | 검술 교관 | 특수 (레이드·일일 던전·이벤트) | 4 | idle |  | 적용됨 |
| `mon/grandMaster` | 무도 사범 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 보스급 | 적용됨 |
| `mon/frostLord` | 빙결 군주 니플헤임 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 4인 레이드 보스 | 적용됨 |
| `mon/bloodEmpress` | 혈월의 여제 세레네 | 특수 (레이드·일일 던전·이벤트) | 4 | idle, atk | 4인 레이드 보스 | 적용됨 |

## 8. 시즌 2: 픽셀 캐릭터 (1캐릭 커마)

시즌 2는 용병 없이 캐릭터 1명을 키우고 꾸민다(기획서 「시즌 2」). 위 1~7은 시즌 1의 통짜 그림 규격이다. 시즌 2 캐릭터는 **부위별 조각을 겹쳐 조합**하므로 아래 규격을 따로 쓴다. 몬스터도 같은 도트 크기로 맞춘다.

### 8-1. 스타일

- 진짜 저해상도 도트다. 1024px 그림을 줄인 것이 아니라 아래 캔버스 크기에서 한 칸씩 찍은 그림이다.
- 참고 느낌: 모바일 픽셀 방치형 RPG(「픽셀 법사 키우기」, 「픽셀용병단」 같은 SD 도트). 2~2.5등신, 1px 외곽선(검정이 아닌 진한 색), 그라데이션·안티에일리어싱 없음.
- 한 장에 쓰는 색은 부위당 4~6색 이내.

### 8-2. 캔버스와 기준점

| 항목 | 규격 |
| --- | --- |
| 캐릭터 한 프레임 | **48×48 px**, 투명 배경 PNG |
| 기준점 | 발 가운데 = (24, 45). 모든 부위가 같은 캔버스·같은 기준점이라 그대로 겹치면 맞아야 한다 |
| 방향 | 오른쪽을 본다 (적·반대편은 게임이 뒤집는다) |
| 몬스터 | 졸개 48×48, 큰 몬스터 64×64, 보스 96×96. 기준점은 아래 가운데 |
| 확대 | 게임이 정수배(3~4배)로 키운다. 그림은 원본 크기로만 올린다 |

### 8-3. 부위와 겹치는 순서 (뒤 → 앞)

1. `cape` 망토(뒤) 2. `body` 몸·피부 3. `bottom` 하의 4. `shoes` 신발 5. `top` 상의 6. `face` 눈·입 7. `hairBack` 뒷머리 8. `hair` 앞머리 9. `head` 모자·투구 10. `weapon` 무기 11. `sub` 방패·보조 무기

- 머리카락은 모자 뒤로 보이는 부분(`hairBack`)과 앞부분(`hair`)을 나눈다. 포니테일·긴 머리처럼 뒤로 넘어가는 머리는 `hairBack`에 그린다.
- 피부는 `body`에만 칠한다. 다른 부위는 피부를 칠하지 않는다.

### 8-4. 염색

- 염색되는 부위(`top`·`bottom`·`shoes`·`cape`·`hair`·`hairBack`·`head`)는 **회색 3단계로만** 칠한다: 밝음 `#e0e0e0`, 기본 `#a0a0a0`, 어둠 `#606060`. 게임이 이 세 색을 고른 색의 밝음·기본·어둠으로 바꾼다.
- 염색하지 않는 장식(금속, 보석, 단추)과 외곽선은 원래 색으로 칠한다. 외곽선은 `#2a1e24`.
- `body`의 피부도 같은 방식(피부색 3단계)으로 칠하면 피부색을 바꿀 수 있다: 밝음 `#f0d0b0`, 기본 `#d8a880`, 어둠 `#a87858`.

### 8-5. 애니메이션 시트

- 한 부위 = 한 장의 가로 시트. 프레임을 왼쪽부터 붙인다. 모든 부위가 같은 순서·같은 프레임 수다.

| 동작 | 프레임 | 시트 안 위치(프레임 번호) |
| --- | --- | --- |
| `idle` 서 있기(숨쉬기) | 2 | 0–1 |
| `run` 달리기(자동 사냥 이동) | 4 | 2–5 |
| `atk` 공격 | 4 | 6–9 |
| `hit` 맞음 | 1 | 10 |

- 그래서 캐릭터 부위 한 장은 **528×48 px**(11프레임)이다. 무기는 동작마다 들린 위치가 다르니 무기 시트도 11프레임으로 그린다.
- 몬스터는 부위를 나누지 않고 한 장으로 그린다: `idle` 2, `atk` 3, `hit` 1 = 6프레임.

### 8-6. 파일 이름과 위치

- `public/sprites/px/<부위>/<ID>.png` (예: `public/sprites/px/hairBack/ponytail.png`, `public/sprites/px/weapon/sword1.png`)
- 몬스터: `public/sprites/px/mon/<ID>.png`
- 올릴 때: `codex/px-<단계>` 브랜치에서 그림 파일만 추가해 PR을 연다. 적용(조합 코드, 상태 칸)은 Claude Code가 한다.

### 8-7. 요청 목록 (1단계: 샘플)

샘플로 조합이 맞는지 먼저 확인하고, 그다음에 부위를 늘린다.

| ID | 이름 | 메모 | 상태 |
| --- | --- | --- | --- |
| `px/body/a` | 몸 A | 기본 체형, 피부 3단계 회색 규칙 | 적용됨 |
| `px/body/b` | 몸 B | 체형 2 (몸 A보다 어깨 좁고 1px 작음) | 적용됨 |
| `px/face/basic` | 기본 얼굴 | 눈·입만 | 적용됨 |
| `px/face/smile` | 웃는 얼굴 |  | 적용됨 |
| `px/face/sharp` | 날카로운 눈 |  | 적용됨 |
| `px/hair/short` | 짧은 머리 | 앞머리 | 적용됨 |
| `px/hair/bang` | 일자 앞머리 | 단발·포니테일과 같이 쓰는 앞머리 | 적용됨 |
| `px/hairBack/bob` | 단발 | 뒷머리 | 적용됨 |
| `px/hairBack/ponytail` | 포니테일 | 뒷머리, 달릴 때 흔들림 | 적용됨 |
| `px/hairBack/long` | 긴 머리 | 뒷머리 | 적용됨 |
| `px/top/tunic` | 튜닉 | 1차 기본 옷 | 적용됨 |
| `px/top/robe` | 로브 상의 | 마법사·성직자 느낌 | 적용됨 |
| `px/bottom/pants` | 바지 |  | 적용됨 |
| `px/bottom/skirt` | 치마 |  | 적용됨 |
| `px/shoes/boots` | 부츠 |  | 적용됨 |
| `px/cape/basic` | 기본 망토 |  | 적용됨 |
| `px/head/hood` | 후드 |  | 적용됨 |
| `px/weapon/sword1` | 검 | 전사 | 적용됨 |
| `px/weapon/staff1` | 지팡이 | 마법사 | 적용됨 |
| `px/weapon/bow1` | 활 | 궁수 (`atk`에서 시위를 당김) | 적용됨 |
| `px/weapon/mace1` | 메이스 | 성직자 | 적용됨 |
| `px/sub/shield1` | 방패 | 전사·성기사 | 적용됨 |
| `px/mon/slime` | 슬라임 | 졸개 48×48 | 업로드됨 |
| `px/mon/skeleton` | 해골 병사 | 졸개 48×48 | 업로드됨 |
| `px/mon/boneKnight` | 해골 기사 | 보스 96×96 | 업로드됨 |

- 손으로 찍기 어려우면, 자유 라이선스(CC0 등) 픽셀 에셋을 이 규격에 맞게 고쳐 써도 된다. 그때는 출처와 라이선스를 PR 설명과 `docs/art/LICENSES.md`에 남긴다.

## 9. 시즌 2: 스킬 아이콘

전투 화면 아래 스킬 바에 동그랗게 들어가는 아이콘이다. 지금은 직업 색 원 + 이모지로 임시 표시한다(`src/ui/main.ts` `skillIcon`).

- 크기 128×128 PNG, 정사각형. 화면에서는 원으로 잘라 50px로 보여 주므로 중요한 그림은 가운데 원 안에 둔다.
- 테두리·글자 없이 그림만. 배경은 직업 색 계열(전사 빨강, 마법사 파랑·보라, 궁수 초록, 성직자 금색)로 채운다.
- 픽셀 아트, 기존 전투 그림과 같은 톤. 위치는 `public/sprites/skill/<스킬 id>.png`.

| ID | 이름 | 직업 · 종류 | 상태 |
| --- | --- | --- | --- |
| `skill/w_bash` | 강타 | 전사 · 공격 | 적용됨 |
| `skill/w_whirl` | 회전 베기 | 전사 · 공격 | 적용됨 |
| `skill/w_bloodlust` | 피의 갈망 | 전사 · 생존 | 적용됨 |
| `skill/w_charge` | 돌진 | 전사 · 공격 | 적용됨 |
| `skill/w_fury` | 분노 폭발 | 전사 · 공격 | 적용됨 |
| `skill/w_warcry` | 전쟁의 함성 | 전사 · 파티 | 적용됨 |
| `skill/w_ironwall` | 철벽 | 전사 · 생존 | 적용됨 |
| `skill/w_quake` | 대지 가르기 | 전사 · 공격 | 적용됨 |
| `skill/w_godmode` | 투신 강림 | 전사 · 강화 | 적용됨 |
| `skill/w_cataclysm` | 천지 붕괴 | 전사 · 공격 | 적용됨 |
| `skill/m_fireball` | 화염구 | 마법사 · 공격 | 적용됨 |
| `skill/m_bolt` | 번개 | 마법사 · 공격 | 적용됨 |
| `skill/m_manashield` | 마나 보호막 | 마법사 · 생존 | 적용됨 |
| `skill/m_icespear` | 얼음 창 | 마법사 · 공격 | 적용됨 |
| `skill/m_meteor` | 메테오 | 마법사 · 공격 | 적용됨 |
| `skill/m_amplify` | 마력 증폭 | 마법사 · 파티 | 적용됨 |
| `skill/m_timestop` | 시간 정지 | 마법사 · 생존 | 적용됨 |
| `skill/m_chain` | 연쇄 번개 | 마법사 · 공격 | 적용됨 |
| `skill/m_starfall` | 별의 낙하 | 마법사 · 공격 | 적용됨 |
| `skill/m_overload` | 원소 폭주 | 마법사 · 강화 | 적용됨 |
| `skill/a_rapid` | 연사 | 궁수 · 공격 | 적용됨 |
| `skill/a_poison` | 독화살 | 궁수 · 공격 | 적용됨 |
| `skill/a_windwalk` | 바람 걸음 | 궁수 · 생존 | 적용됨 |
| `skill/a_rain` | 화살비 | 궁수 · 공격 | 적용됨 |
| `skill/a_snipe` | 저격 | 궁수 · 공격 | 적용됨 |
| `skill/a_mark` | 사냥꾼의 표식 | 궁수 · 파티 | 적용됨 |
| `skill/a_firstaid` | 응급 처치 | 궁수 · 생존 | 적용됨 |
| `skill/a_pierce` | 관통 사격 | 궁수 · 공격 | 적용됨 |
| `skill/a_heaven` | 천궁의 화살 | 궁수 · 공격 | 적용됨 |
| `skill/a_storm` | 폭풍 연사 | 궁수 · 강화 | 적용됨 |
| `skill/p_judge` | 심판의 빛 | 성직자 · 공격 | 적용됨 |
| `skill/p_heal` | 치유의 기도 | 성직자 · 파티 | 적용됨 |
| `skill/p_shield` | 신성 보호막 | 성직자 · 생존 | 적용됨 |
| `skill/p_smite` | 성스러운 일격 | 성직자 · 공격 | 적용됨 |
| `skill/p_storm` | 신성한 폭풍 | 성직자 · 공격 | 적용됨 |
| `skill/p_rain` | 축복의 비 | 성직자 · 파티 | 적용됨 |
| `skill/p_purge` | 정화의 불길 | 성직자 · 공격 | 적용됨 |
| `skill/p_angel` | 수호 천사 | 성직자 · 파티 | 적용됨 |
| `skill/p_heaven` | 천상의 심판 | 성직자 · 공격 | 적용됨 |
| `skill/p_archangel` | 대천사 강림 | 성직자 · 강화 | 적용됨 |

## 10. 시즌 2: UI 키트 (픽셀)

지금 화면은 이모지 아이콘과 매끈한 웹 패널이라 전투 그림(픽셀)과 따로 논다. UI도 같은 픽셀 톤으로 바꾼다. 코드는 Claude Code가 끼운다.

### 10-1. 스타일
- 16비트 판타지 RPG 도트, 기존 전투 그림과 같은 톤. 외곽선 1px 어두운 색, 위쪽 밝게·아래쪽 어둡게 2~3단 음영.
- 그라데이션·블러·글로우·둥근 매끈한 모서리 금지. 안티에일리어싱 없음(투명 배경 PNG, 가장자리 반투명 픽셀 없음).
- 재질: 패널은 어두운 나무 + 놋쇠(금색) 모서리 장식, 버튼은 돌·나무 판. 색은 아래 팔레트 안에서.
- 팔레트: 어두운 나무 `#2a1a14` `#4a2e1e` `#6a4a2e`, 놋쇠 `#8a6a2a` `#c8a040` `#ffe08a`, 남색 바탕 `#140c1c` `#241830`, 빨강 `#8d2f3a` `#d8443a`, 초록 `#3a8a4a`, 하늘 `#4a8ac8`.
- 원본 크기로 그리고 게임에서 정수배(×2, ×3)로 키운다. 그림 안에 글자 넣지 않음(글자는 게임이 씀).

### 10-2. 9칸 늘이기 (패널·버튼)
가운데를 늘려 쓰는 그림은 모서리 조각 크기(slice)를 지킨다. 모서리 장식은 slice 안에만, 가운데와 변은 반복해도 이어지는 무늬로.

### 10-3. 파일 위치
`public/sprites/ui/<ID>.png`. 상태가 있는 버튼은 `_on`(눌림·선택) 짝을 같이 만든다.

### 10-4. 요청 목록

| ID | 이름 | 크기(px) | 메모 | 상태 |
| --- | --- | --- | --- | --- |
| `ui/panel` | 기본 패널 (시트·창 바탕) | 48×48, slice 12 | 어두운 나무, 네 모서리 놋쇠 장식 | 적용됨 |
| `ui/panel_in` | 안쪽 칸 (목록 한 줄·카드) | 24×24, slice 6 | 패널보다 한 단 어둡고 얇은 테두리 | 적용됨 |
| `ui/btn` · `ui/btn_on` | 기본 버튼 | 32×16, slice 6 | 나무 판, `_on`은 1px 눌린 모양 | 적용됨 |
| `ui/btn_gold` · `ui/btn_gold_on` | 강조 버튼 (구매·받기) | 32×16, slice 6 | 놋쇠·금색 | 적용됨 |
| `ui/btn_red` · `ui/btn_red_on` | 위험 버튼 (보스 도전) | 32×16, slice 6 | 빨간 판, 금 테두리 | 적용됨 |
| `ui/tabbar` | 하단 탭바 바탕 | 32×28, slice 8 | 가로로 길게 늘림, 위쪽 놋쇠 띠 | 적용됨 |
| `ui/tab_on` | 선택된 탭 바탕 | 24×28, slice 6 | 살짝 밝은 판 | 적용됨 |
| `ui/hud_plate` | 위 HUD 캐릭 칸 (얼굴+이름) | 64×20, slice 8 | 왼쪽에 얼굴 들어갈 원형·사각 칸 | 적용됨 |
| `ui/res_plate` | 재화 칸 (골드·스킬북) | 32×14, slice 6 | 작은 어두운 판 | 적용됨 |
| `ui/bar_frame` | 바 테두리 (HP·경험치) | 32×6, slice 2 | 속은 비움 | 적용됨 |
| `ui/skill_ring` · `ui/skill_ring_on` | 스킬 원 테두리 | 32×32 | 가운데 지름 26 원은 투명(아이콘 들어감), `_on` = 쿨 다 참(금빛) | 적용됨 |
| `ui/auto` · `ui/auto_on` | AUTO 버튼 | 28×28 | 원형, 글자 없이 ▶▶ 같은 기호 | 적용됨 |
| `ui/ico_hero` | 탭 아이콘: 영웅 | 16×16 | 투구 | 적용됨 |
| `ui/ico_growth` | 탭 아이콘: 성장 | 16×16 | 위로 화살표 + 근육/주먹 | 적용됨 |
| `ui/ico_skill` | 탭 아이콘: 스킬 | 16×16 | 마법서 | 적용됨 |
| `ui/ico_gear` | 탭 아이콘: 장비 | 16×16 | 망치와 모루 | 적용됨 |
| `ui/ico_dungeon` | 탭 아이콘: 던전 | 16×16 | 성문·지도 | 적용됨 |
| `ui/ico_shop` | 탭 아이콘: 상점 | 16×16 | 주머니·물약 | 적용됨 |
| `ui/ico_menu` | 메뉴 | 16×16 | 가로줄 셋 대신 두루마리 | 적용됨 |
| `ui/ico_gold` | 골드 | 12×12 | 금화 | 적용됨 |
| `ui/ico_book` | 스킬 책 | 12×12 | 파란 책 | 적용됨 |
| `ui/ico_stone` | 강화석 | 12×12 | 푸른 광석 | 적용됨 |
| `ui/ico_power` | 전투력 | 12×12 | 교차한 검 | 적용됨 |
| `ui/ico_close` | 닫기 | 12×12 | X | 적용됨 |
| `ui/ico_settings` | 설정·스킬 바꾸기 | 12×12 | 톱니 | 적용됨 |
| `ui/ico_sound` · `ui/ico_mute` | 소리 켜기·끄기 | 12×12 | 나팔 / 나팔+X | 적용됨 |
| `ui/ico_quest` | 퀘스트 | 12×12 | 두루마리+느낌표 | 적용됨 |
| `ui/dot` | 알림 빨간 점 | 6×6 | | 적용됨 |

### 10-5. 추가 요청 (램프)

| ID | 이름 | 크기(px) | 메모 | 상태 |
| --- | --- | --- | --- | --- |
| `ui/lamp` | 램프 (홈 장비 판 가운데) | 48×32 | 알라딘풍 금 램프, 옆모습. 글자 없음 | 적용됨 |
| `ui/lamp_glow` | 램프 쓸 수 있을 때 | 48×32 | 같은 램프 + 주둥이에서 작은 불꽃·반짝임 | 적용됨 |
| `ui/ico_lamp` | 램프 횟수 아이콘 | 12×12 | 작은 램프 | 적용됨 |

### 10-6. 추가 요청 (석관 · 램프 대체)

시즌 2 장비 뽑기를 「지하묘지」 테마에 맞춰 램프 → **석관**으로 바꾼다. 기존 `ui/lamp*`와 같은 자리·크기에 그대로 들어간다(코드는 파일 이름만 바꿔 끼움). 색은 회청색 돌 + 이끼·금 장식, 뚜껑 틈의 빛은 푸른 유령불(#7ad8ff 계열). 배경 투명, 글자 없음, 정수 배율로만 확대되는 픽셀 그림.

| ID | 이름 | 크기(px) | 메모 | 상태 |
| --- | --- | --- | --- | --- |
| `ui/coffin` | 석관 (닫힘) | 48×32 | 3/4 시점, 뚜껑에 해골 문양 한 개, 모서리 금 장식 | 적용됨 |
| `ui/coffin_glow` | 석관 열 수 있을 때 | 48×32 | 같은 석관, 뚜껑이 살짝 밀려 틈에서 푸른 빛·작은 불씨 2~3개 | 적용됨 |
| `ui/coffin_open` | 석관 여는 동작 | 192×32 (48×32 × 4칸, 가로) | 1 닫힘 → 2 덜컹 → 3 뚜껑 밀림 + 빛 → 4 빛 터짐. 한 칸씩 왼쪽부터 | 적용됨 |
| `ui/ico_coffin` | 석관 횟수 아이콘 | 12×12 | 작은 석관 정면 | 적용됨 |



### 10-7. 추가 요청 (성장 스탯 아이콘)

성장 화면 카드(2열) 왼쪽 위 칸에 들어가는 스탯 아이콘. 16×16 픽셀을 화면에서 ×2(32×32)로 보여 준다. 배경 투명, 글자 없음, 외곽선 1px 어두운 색, 기존 `ui/ico_*`와 같은 명암 단계. 그림이 없으면 화면은 한자 배지(攻·HP·防·會·爆·避)를 대신 보여 준다.

| ID | 이름 | 크기(px) | 메모 | 상태 |
| --- | --- | --- | --- | --- |
| `ui/st_atk` | 공격력 | 16×16 | 빨강·주황 칼날 (검 끝이 오른쪽 위) | 적용됨 |
| `ui/st_hp` | 체력 | 16×16 | 초록·빨강 하트 + 작은 십자 | 적용됨 |
| `ui/st_def` | 방어력 | 16×16 | 파랑 방패 | 적용됨 |
| `ui/st_crit` | 치명타 확률 | 16×16 | 노랑 과녁(중앙 명중) | 적용됨 |
| `ui/st_critDmg` | 치명타 피해 | 16×16 | 분홍·빨강 폭발 별 | 적용됨 |
| `ui/st_evade` | 회피 | 16×16 | 보라 날개 깃털 또는 잔상 발 | 적용됨 |


### 10-8. 추가 요청 (장비 아이콘 63종)

석관 비교 창·영웅 장비 칸·가방에 쓰는 장비 그림. 20×20 픽셀, 화면에서 ×2(40×40) 정도로 보인다. 배경 투명(등급 색 칸은 화면이 그림), 글자 없음, 외곽선 1px 어두운 색, 3/4 시점, 기존 `ui/ico_*`·`ui/st_*`와 같은 명암 단계. 같은 종류는 단계(1→7)가 오를수록 재질이 좋아 보이게: 1~2 나무·가죽·철, 3~4 강철·은, 5 금·보석, 6 마력이 깃든 빛, 7 전설(불꽃·별빛 같은 작은 효과). 파일은 `public/sprites/eq/<id>.png`(예: `eq/w_sword1` → `public/sprites/eq/w_sword1.png`). 그림이 없으면 화면은 지금의 단순 그림을 대신 보여 준다.

| ID | 이름 | 칸(직업) | 단계 | 상태 |
| --- | --- | --- | --- | --- |
| `eq/w_sword1` | 낡은 장검 | weapon(warrior) | 1  | 적용됨 |
| `eq/w_sword2` | 기사의 장검 | weapon(warrior) | 2  | 적용됨 |
| `eq/w_axe3` | 전투 도끼 | weapon(warrior) | 3  | 적용됨 |
| `eq/w_staff1` | 견습 지팡이 | weapon(mage) | 1  | 적용됨 |
| `eq/w_staff2` | 수정 지팡이 | weapon(mage) | 2  | 적용됨 |
| `eq/w_tome3` | 고대 마도서 | weapon(mage) | 3  | 적용됨 |
| `eq/w_bow1` | 사냥용 단궁 | weapon(archer) | 1  | 적용됨 |
| `eq/w_bow2` | 복합궁 | weapon(archer) | 2  | 적용됨 |
| `eq/w_xbow3` | 정예 석궁 | weapon(archer) | 3  | 적용됨 |
| `eq/w_mace1` | 나무 메이스 | weapon(priest) | 1  | 적용됨 |
| `eq/w_mace2` | 은 메이스 | weapon(priest) | 2  | 적용됨 |
| `eq/w_relic3` | 성스러운 성물 | weapon(priest) | 3  | 적용됨 |
| `eq/a_cloth1` | 누빈 옷 | armor | 1  | 적용됨 |
| `eq/a_leather2` | 가죽 갑옷 | armor | 2  | 적용됨 |
| `eq/a_plate3` | 판금 갑옷 | armor | 3  | 적용됨 |
| `eq/c_ring1` | 구리 목걸이 | accessory | 1  | 적용됨 |
| `eq/c_amulet2` | 수호 부적 | accessory | 2  | 적용됨 |
| `eq/c_charm3` | 바람의 장식 | accessory | 3  | 적용됨 |
| `eq/w_sword4` | 미스릴 대검 | weapon(warrior) | 4  | 적용됨 |
| `eq/w_halberd5` | 용린 할버드 | weapon(warrior) | 5  | 적용됨 |
| `eq/w_holysword6` | 왕가의 성검 | weapon(warrior) | 6  | 적용됨 |
| `eq/w_staff4` | 서리불꽃 지팡이 | weapon(mage) | 4  | 적용됨 |
| `eq/w_tome5` | 별빛 마도서 | weapon(mage) | 5  | 적용됨 |
| `eq/w_staff6` | 태초의 지팡이 | weapon(mage) | 6  | 적용됨 |
| `eq/w_bow4` | 엘프 장궁 | weapon(archer) | 4  | 적용됨 |
| `eq/w_xbow5` | 폭풍 석궁 | weapon(archer) | 5  | 적용됨 |
| `eq/w_bow6` | 천궁의 시위 | weapon(archer) | 6  | 적용됨 |
| `eq/w_mace4` | 축성된 메이스 | weapon(priest) | 4  | 적용됨 |
| `eq/w_scepter5` | 성광의 홀 | weapon(priest) | 5  | 적용됨 |
| `eq/w_relic6` | 여명의 성유물 | weapon(priest) | 6  | 적용됨 |
| `eq/a_mithril4` | 미스릴 사슬갑옷 | armor | 4  | 적용됨 |
| `eq/a_dragon5` | 용린 갑옷 | armor | 5  | 적용됨 |
| `eq/a_sanctum6` | 성역의 판금 | armor | 6  | 적용됨 |
| `eq/c_neck4` | 마력석 목걸이 | accessory | 4  | 적용됨 |
| `eq/c_fang5` | 맹수의 이빨 | accessory | 5  | 적용됨 |
| `eq/c_seal6` | 봉인의 펜던트 | accessory | 6  | 적용됨 |
| `eq/w_gram7` | 마검 그람 | weapon(warrior) | 7  | 적용됨 |
| `eq/w_abyss7` | 심연의 홀 | weapon(mage) | 7  | 적용됨 |
| `eq/w_dragonbow7` | 흑룡의 활 | weapon(archer) | 7  | 적용됨 |
| `eq/w_grail7` | 대천사의 성배 | weapon(priest) | 7  | 적용됨 |
| `eq/a_slayer7` | 마왕 사냥꾼의 갑주 | armor | 7  | 적용됨 |
| `eq/c_crown7` | 타락한 왕의 목걸이 | accessory | 7  | 적용됨 |
| `eq/h_hat1` | 가죽 모자 | hat | 1  | 적용됨 |
| `eq/b_bottom1` | 누빈 바지 | bottom | 1  | 적용됨 |
| `eq/r_ring1` | 은 반지 | ring | 1  | 적용됨 |
| `eq/h_hat2` | 철제 투구 | hat | 2  | 적용됨 |
| `eq/b_bottom2` | 가죽 각반 | bottom | 2  | 적용됨 |
| `eq/r_ring2` | 루비 반지 | ring | 2  | 적용됨 |
| `eq/h_hat3` | 기사의 투구 | hat | 3  | 적용됨 |
| `eq/b_bottom3` | 판금 각반 | bottom | 3  | 적용됨 |
| `eq/r_ring3` | 사파이어 반지 | ring | 3  | 적용됨 |
| `eq/h_hat4` | 미스릴 투구 | hat | 4  | 적용됨 |
| `eq/b_bottom4` | 미스릴 각반 | bottom | 4  | 적용됨 |
| `eq/r_ring4` | 미스릴 반지 | ring | 4  | 적용됨 |
| `eq/h_hat5` | 용린 투구 | hat | 5  | 적용됨 |
| `eq/b_bottom5` | 용린 각반 | bottom | 5  | 적용됨 |
| `eq/r_ring5` | 용의 눈 반지 | ring | 5  | 적용됨 |
| `eq/h_hat6` | 성역의 관 | hat | 6  | 적용됨 |
| `eq/b_bottom6` | 성역의 각반 | bottom | 6  | 적용됨 |
| `eq/r_ring6` | 성광의 반지 | ring | 6  | 적용됨 |
| `eq/h_hat7` | 마왕 사냥꾼의 투구 | hat | 7  | 적용됨 |
| `eq/b_bottom7` | 마왕 사냥꾼의 각반 | bottom | 7  | 적용됨 |
| `eq/r_ring7` | 마왕의 인장 반지 | ring | 7  | 적용됨 |
