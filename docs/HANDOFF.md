# FC INSIGHT 2.0 인수인계

기준일 2026-12-28. 다음 작업자(Codex, Claude 등)가 이 파일부터 읽고 이어받기 위한 문서다.
Claude와 Codex가 진행한 점검, 수정, 게시 작업을 정리했다. 그 이전의 개발 과정은 [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md)에 있다.

## 1. 현재 상태

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/whdtn9507/fc-insight-2 |
| 공개 사이트 | https://whdtn9507.github.io/fc-insight-2/ |
| 소스 | `main` |
| 공개본 | `gh-pages`. 빌드한 소스 커밋은 `git log -1 origin/gh-pages`의 메시지에 적혀 있다 |
| 남은 브랜치 | `feat/landing-and-fit2` = `2074f1d`. `main`에 이미 포함됨. 로컬과 원격에 남아 있음 |

최신 상태는 `git status -sb`와 `git log`로 확인한다.

## 2. 구조

- 외부 패키지 없는 HTML·CSS·ES 모듈. Node.js 24 이상 필요.
- 로컬 실행: `실행.bat` 또는 `node server.mjs`, 주소는 http://127.0.0.1:5210/
- 화면 9개(`web/*.html`, 이동 안내용 growth 제외): index 홈, dashboard 대시보드, profile 플레이 진단, coach 맞춤 추천, tactics 전술판, skills 조작법, review 경기 복기, analysis 분석 리포트, example 전술 분석 예시
- 사용자 기록은 브라우저 IndexedDB `fc-insight-2`(v8)에만 저장된다. 서버로 보내지 않는다.
- 백업 JSON 형식은 `fc-insight-2/1`~`/6`을 읽는다.
- 캡처 판독은 로컬 전용 Windows OCR(`ocr.mjs`, `recognize.ps1`)이다. 공개본에는 없다.
- `pages.mjs`가 `web/`에서 영상과 OCR 호출을 뺀 공개본을 만든다.

자세한 내용: [FILE_MAP.md](FILE_MAP.md) 파일 지도, [DATA_FLOW.md](DATA_FLOW.md) 데이터 흐름, [GAME_RULES.md](GAME_RULES.md) 게임 규칙과 출처, [QA_REPORT.md](QA_REPORT.md) 검증 기록.

## 3. 작업 이력

### 3-1. `2074f1d` 점검 결과 수정

이 커밋에는 점검 전부터 커밋되지 않은 채 있던 작업(새 홈, 대시보드 분리, 공통 메뉴, 조작법 개편)도 함께 들어 있다. 점검 후 고친 것은 다음과 같다.

| 문제 | 수정 |
|---|---|
| 진단 화면의 영역 제목이 배경색에 묻혀 보이지 않음 | `web/css/profile.css`에서 공통 `legend` 배경 해제 |
| 과제가 없는데 "기록 지우기" 버튼이 보임 | `web/css/demo.css`에 `[hidden]{display:none!important}` 추가 |
| 연습 기록 입력은 없어졌는데 추천 점수가 숙련도를 계속 사용 | 새 산식 `fit-2`에서 숙련도 제외 |
| 산식, 자료, 패치가 바뀌면 예전 추천과 백업의 검증이 깨질 수 있음 | 각 추천에 기록된 당시 버전으로 재검증 |
| 안내 문구가 실제 동작과 다름 | 홈, 추천, 경기 복기의 백업 안내, README 수정 |

### 3-2. `f5cc761` 공개본 안내 줄 제거

공개본 상단의 "웹 미리보기 · 기록은 이 브라우저에 저장됩니다…" 줄을 사용자 요청으로 제거했다. **다시 넣지 않는다.** 저장 위치 안내는 홈 FAQ에 있다.

### 3-3. `92005ef` 남은 개선점 정리

- **글꼴:** 2,009KB 단일 파일을 Pretendard v1.3.9 공식 분할 글꼴 92개로 교체했다. 화면별 전송량은 203~431KB다. 정의는 `web/css/fonts.css`, 파일은 `web/fonts/pretendard-0~91.woff2`.
- **검색·공유:** 9개 화면에 설명, 공유용 제목과 설명, 탭 아이콘(`web/icon.svg`)을 추가했다. 대표 주소(canonical, og:url)는 `pages.mjs`가 공개본에만 넣는다.
- **메뉴:** 예전 메뉴가 잠깐 보이던 문제를 없앴다. 이제 HTML에 현재 상위 메뉴가 들어 있고 `navigation.js`가 하위 항목을 채운다.
- **스타일:** `demo.css`, `studio.css`, `nav.css`에서 쓰지 않는 규칙을 제거했다.
- **함께 해결된 버그:** 예전 `.play` 규칙 때문에 경기 복기의 "구간 재생" 버튼이 제자리에 보이지 않던 문제.
- **정리:** `pages-dist` 안의 옛 빌드와 캡처 약 70MB를 사용자 동의 후 삭제했다. `web/media` 원본은 그대로다.

### 3-4. `498cb09` 조작법 확장 (Codex)

- 개인기 95개를 1~6성으로 나눠 보여준다. 공식 조작표 91개에 트릭스터 특성 전용 4개를 더했다. 등급별 4·17·22·18·33·1개다.
- 한 등급씩 고르며 1성부터 시작한다. 장치를 바꾸면 같은 기술의 키보드 또는 게임패드 입력이 표시된다.
- 목록은 새 파일 `web/js/keyboard-tricks.js`에 있다. 화면 표시용이며 추천과 저장 기록에는 쓰지 않는다.
- 조작법 하단의 패치별 변경점 영역을 제거했다.

### 3-5. `efd5b18` 조작법 배치와 게임패드 그림 (Codex)

- 일반 조작의 분류와 개인기의 등급 선택을 검색창 옆 같은 위치로 맞췄다.
- 게임패드 그림을 FI 로고가 있는 SVG로 새로 그렸다. 선택한 기술의 버튼이 강조된다.

### 3-6. 2026-12-25 공유 이미지

- 링크를 공유할 때 나오는 `web/share.png`(1200×630)를 추가했다. 원본은 `docs/share/share.html`과 `share.css`다.
- 이미지를 바꾸려면 원본을 고치고 Chrome에서 1200×630으로 캡처해 `web/share.png`를 교체한다.
- 이미지 주소는 `pages.mjs`가 공개본에만 넣는다. 카카오톡 등은 예전 미리보기를 한동안 보여줄 수 있다.

### 3-7. 2026-12-25 스쿼드 편집창

- 내 전술의 "선발 배치"를 "스쿼드"로 바꾸고, 선수 편집 영역을 전술판에서 여는 편집창으로 옮겼다.
- LM·RM이 LAM·RAM으로 표시되던 줄을 고쳤다. 포지션을 직접 고르면 그 자리로 이동하거나 맡은 선수와 교환한다.
- 전술판은 홈과 같은 색의 원형 선수로 표시한다. 사용자 요청으로 **입력한 선수 이름만 원 아래에 표시**한다(한때 뺐다가 다시 넣음). 시즌과 급여는 사용자가 추후 추가할 예정이라고 했으며 아직 만들지 않았다. 표시할 때 이름 아래 한 줄을 더 쓰려면 전술판 높이를 함께 늘려야 한다.

### 3-8. 2026-12-28 전술 분석 예시

- 고정 글 화면 `web/example.html`과 홈 카드, 메뉴 항목을 추가했다. 저장 기록과 추천 계산은 쓰지 않는다.
- 개인전술 코드는 미확인 표시를 유지한다. 구단주 영상은 공개하지 않는다.
- 선수 위치는 `example.css`에 적는다. 서버 CSP가 HTML의 `style` 속성을 막는다.

### 3-9. 2026-12-28 메뉴 정리 1단계

- 세부 메뉴를 10개에서 5개로 줄였다. 진단·추천, 누적 분석·성장 리포트는 화면 위 탭으로 묶고 경기 복기·내 기록·백업은 경기 기록 한 메뉴로 합쳤다. **사용자 요청이므로 메뉴를 다시 늘리지 않는다.**
- 메뉴와 다음 단계 연결은 `web/js/navigation.js`에서만 고친다. 백업 링크는 모든 화면 하단에 둔다.
- 2단계는 3-10에 적었다.

### 3-10. 2026-12-28 분석 리포트 통합 (메뉴 정리 2단계)

- 누적 분석과 성장 리포트를 `analysis.html`로 합쳤다. `growth.html`은 예전 주소를 새 위치로 보내는 파일이므로 지우지 않는다.
- 요약은 기본으로 모든 경기를 센다. **기록 모드를 분류하지 않은 경기를 자동으로 실전으로 바꾸지 않는다.**
- 맞춤 추천 전후 비교(`pairing.js`)는 같은 조건의 분류된 경기만 쓴다. 두 버전 직접 비교(`analysis.js`)와 집계 조건이 다르므로 결과를 섞지 않는다.
- 상황 기록은 `review.html#situation`(`situation.js`)에 있다.

## 4. 바꿀 때 지켜야 할 것

### 추천 (`web/js/recommend.js`, `web/js/knowledge.js`)

- `algorithms`의 기존 항목(`fit-1`, `fit-2`)은 수정하거나 지우지 않는다. 산식을 바꾸려면 `fit-3`처럼 새 항목을 추가한다.
- 새 패치는 근거를 확인한 뒤 `releases` 배열 **끝**에 추가한다. 마지막 항목만 새 추천에 쓰인다. 현재는 `kr-20261210` 하나다.
- 조작·패치 자료를 바꿀 때는 이전 자료판을 `catalog(version)`으로 계속 불러올 수 있어야 한다.
- `plans`의 `tags`, `pain`, `axes`, `formation`, `control`을 바꾸려면 새 ID로 추가한다.
- `fit-2` 비중: 성향 45, 과제 30, 배치 20, 실전 검증 5.
- 어기면 사용자가 저장한 추천과 백업을 불러오지 못할 수 있다.

### 화면

- 상위 메뉴 이름을 바꾸면 `navigation.js`와 10개 HTML의 `header`를 함께 고친다. `tests/head.mjs`가 일치 여부를 검사한다.
- 대시보드 header의 `#toggle`과 `#menu`는 `demo.js`와 테스트가 사용하므로 지우지 않는다.
- 새 정적 파일을 추가하면 `server.mjs`의 허용 목록과 형식, `pages.mjs`의 복사 대상, `tests/check.mjs`를 확인한다. 공개본 검사 서버는 파일 이름에 영문, 숫자, 하이픈만 허용한다.

### 조작법 (`web/skills.html`, `web/css/skills.css`, `web/js/skills.js`, `web/js/keymap.js`)

- 제거한 패치별 변경점 영역과 연습 기록 입력 화면을 다시 넣지 않는다.
- `knowledge.js`의 패치 이력과 기존 연습 기록은 저장된 추천과 백업 검증에 필요하므로 지우지 않는다.
- `keymap.js`는 게임패드 SVG의 `data-pad` 10곳에 `lit` 클래스를 붙여 버튼을 강조한다. 그림을 바꿔도 이 연결을 유지한다.
- 키보드 입력에서 게임패드 입력을 추정하지 않는다. 두 입력 모두 공식 조작표를 따른다.

### 내 전술 (`web/tactics.html`, `web/js/tactics.js`, `web/js/formation.js`)

- `formation.js`의 `layouts`는 추천과 저장된 배치 판별에 쓰이므로 칸 번호를 바꾸지 않는다. 칸의 기본 이름은 `zones`에서만 바꾼다.
- 전술판을 기울이지 않는다. 끌어 놓는 칸 계산(`targetSlot`)이 평면을 기준으로 한다.
- 팀 전술 막대는 back·front·set 글을 읽고 쓴다(`team-tactics.js`). 별도 저장 필드를 만들지 않고, 확인하지 못한 스타일·성향 이름을 지어내지 않는다.
- 진단은 플레이 성향과 주 포메이션만 묻는다. 보유 선수·조작 설정 입력을 다시 넣지 않는다. 이전 진단(v1)도 계속 읽어야 한다.
- 플레이 진단은 한 단계씩 보여 준다. 무응답을 0점으로 저장하거나 그리지 않고, 문항·산식을 바꾸려면 새 rubricVersion을 추가한다.
- 강화 단계는 +1~+13이다(`rules.js`의 `maxLevel`). 예전에 저장한 범위 밖 값은 지우지 않는다.
- 참여도, 지시, 강화, 훈련 입력을 없애지 않는다. 저장된 값을 볼 수 없게 된다.
- 끌어 옮기기와 포지션 선택은 모두 `commitMoves`로 반영한다.

### 작업 범위

- [AGENTS.md](../AGENTS.md)의 규칙을 따른다. 게시, 외부 업로드, 미디어 공개는 매번 사용자 확인을 받는다. 이전 승인을 다음 작업에 이어 쓰지 않는다.
- `web/media`의 경기 영상과 이미지는 공개하지 않는다. `private/`와 함께 git에서도 제외돼 있다.

## 5. 검사

```text
node tests/check.mjs          기본 검사 38건
node tests/head.mjs           공통 메뉴, 공유 정보, 글꼴 파일
node tests/<이름>.mjs         assessment knowledge recommend formations rules stats growth-unit
node tests/browser.mjs --v2 --final --analysis --region --ocr
node tests/browser.mjs --profile      (--skills, --coach, --growth, --example, --menu, --contracts 0 도 각각 실행)
```

- 5210 포트를 쓰므로 사용자의 서버가 켜져 있으면 충돌한다. 서버를 임의로 끄지 말고, 프로젝트를 임시 폴더에 복사해 `server.mjs`, `ocr.mjs`, `tests`의 5210을 다른 포트로 바꿔 실행한다.
- `browser.mjs`는 설치된 Chrome을 임시 프로필로 실행한다.
- `--matches`, `--details`, `--batch`, `--combined`, `--captures`는 실제 게임 캡처가 필요하다(환경 변수 `FC_TEST_IMAGES`, `FC_DETAILS`). 캡처가 없으면 실패하는 것이 정상이다.

마지막 결과(`efd5b18`, 2026-12-25 공유 이미지 추가 후 같은 검사 재통과): 기본 검사 38건, `head`와 위 단위 검사 7종, `--v2 --final --analysis --region --ocr`, `--skills`, `--profile`, `--coach`, `--contracts 0`·`3`·`7`, 로컬 공개본 `--pages` 통과.

`--growth`는 여러 검사를 동시에 돌릴 때 한 번 실패했고, 따로 세 번 다시 실행해 모두 통과했다. 첫 오류 내용이 남지 않아 원인은 확정하지 못했다. 다시 실패하면 출력을 보관하고 단독으로 재실행해 비교한다.

## 6. 게시 방법

사용자 확인을 받은 뒤 진행한다.

1. `main`에 커밋하고 푸시한다.
2. **존재하지 않는** 새 폴더에 빌드한다. 예: `node pages.mjs pages-dist/release-efd5b18`. 인자 없이 실행하면 이미 있는 `pages-dist` 때문에 실패한다.
3. 빌드를 검사한다. PowerShell 예시:

```powershell
$env:FC_PAGES_DIR='pages-dist/release-efd5b18'; node tests/browser.mjs --pages
```

4. `gh-pages` 브랜치를 별도 worktree로 열어 루트 내용을 빌드 결과와 같게 만든다. 빌드에 없는 옛 파일은 지운다.
5. 커밋하고 `gh-pages`에 푸시한다. 강제 푸시는 필요 없다.
6. 1분가량 뒤 공개 파일이 빌드와 같은지 비교하고 10개 화면을 390px와 1440px 폭에서 확인한다. 줄바꿈(CRLF, LF) 차이는 무시한다.

## 7. 확인하지 못한 것과 남은 일

- 실제 휴대폰 미확인. 메뉴, 전술판 선수 이동과 편집창의 화면 자판, 경기 복기의 "구간 재생"을 눌러 봐야 한다.
- 실제 게임패드와 게임 안에서의 개인기 입력 미확인.
- 실제 캡처가 필요한 판독 검사 5종 미실행.
- 공유 이미지가 카카오톡 등 실제 서비스에서 어떻게 보이는지 미확인.
- 다 쓴 브랜치 `feat/landing-and-fit2`는 사용자 확인 후 지워도 된다.

## 8. 다음 작업자에게 전달할 첫 문장 예시

> 이 프로젝트의 AGENTS.md와 docs/HANDOFF.md를 먼저 읽고 현재 상태를 요약해줘. 4번의 지켜야 할 규칙을 따르고, 커밋·푸시·게시는 내 확인을 받은 뒤에 해줘.
