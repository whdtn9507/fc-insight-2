# 파일 지도
- README.md, AGENTS.md — 실행 방법과 변경 범위
- 실행.bat → server.mjs — Node 버전 확인, 브라우저 열기, 루프백 GET/HEAD 및 영상 Range 처리
- web/dashboard.html → web/css/demo.css — 시안 구조, 반응형, 포커스
- web/js/demo.js — go, switchTab, transport, draw, save로 고정 사례와 로컬 미리보기 제어
- web/js/storage.js — demoTask로 예시 과제 조회·저장·삭제, 트랜잭션 완료 확인
- web/media/sample-1.jpg, sample-2.jpg — 메뉴와 대표 포스터
- web/media/sample-3.mp4, sample-4.mp4 — 크로스 7초와 중앙 침투 10초 발췌본
- .gitignore — 미디어, 비공개 파일, 환경변수, 로그, 의존성 제외. 접근 제어를 대신하지 않는다.
- tests/check.mjs — 서버 경로·메서드·범위 검사
- docs/FILE_MAP.md, docs/DATA_FLOW.md, docs/DEVELOPMENT_LOG.md — 구조·저장 계약·검증 결과


## Phase 1
- web/dashboard.html → web/review.html, web/css/review.css — 홈 진입점과 개인 복기 폼, 장면 템플릿, 기록 목록. server.mjs의 허용 경로와 함께 관리한다.
- web/js/review.js — show, addScene, validRange, refresh로 입력과 조회·삭제 제어
- web/js/media.js — createPlayer의 attach, play, release로 영상 재연결, 구간 재생, URL 해제
- web/js/storage.js — connect, demoTask, reviews로 기존 예시 보존과 경기 단위 트랜잭션 관리
- tests/browser.mjs — 격리 Chrome에서 DB 업그레이드, 영상 선택, 복기 CRUD와 예시 회귀 확인


## Phase 2
- web/dashboard.html, server.mjs — 내 전술 메뉴와 정적 경로, 전술 UUID 주소 허용
- web/tactics.html, web/css/tactics.css — 스쿼드와 캡처, 5열 7행 전술판 및 입력 화면. demo.css·review.css 사용
- web/js/tactics.js — paint, select, load, change와 제출 처리로 선수 편집·검증 및 버전 추가
- web/js/storage.js — connect로 v4 이전, versions로 버전 목록·추가, versionName으로 표시, reviews로 연결 검증
- web/review.html, web/js/review.js — reloadVersions, syncTactic, showLink와 목록에서 당시 전술 조회
- tests/check.mjs, tests/browser.mjs — 전술 주소 검사, 격리된 Chrome에서 이력과 이전 버전 검사


## Phase 3
- web/js/rules.js — ruleFor, optionsFor, checkPlayer, validateSnapshot으로 적용일별 근거와 포지션별 코드·훈련 검증을 분리
- web/js/training.js — trainingEditor로 tactics.html의 항목과 한도, 합계, 미확인 표시 관리
- web/tactics.html, web/css/tactics.css, web/js/tactics.js — 규칙 선택과 선수별 편집, 저장 전 전체 검증
- web/js/storage.js, server.mjs — 버전 추가 직전 재검사와 정적 모듈 허용
- web/dashboard.html, web/js/demo.js — 고정 사례의 추천·기본값 오인 방지
- tests/rules.mjs, tests/browser.mjs — 경계값과 가상 코드표, Chrome 저장·재조회
- docs/GAME_RULES.md — 출처 및 검증 보류 조건


## Phase 4
- web/js/backup.js — validateBackup, transfer, setupBackup으로 개인 JSON 검사·내보내기·복구. web/js/storage.js의 connect 사용
- web/review.html, web/css/review.css, web/js/review.js — 백업 영역, 반복 버튼 이름, 저장 및 삭제 실패 시 포커스·목록 갱신
- web/dashboard.html, web/css/demo.css, web/js/demo.js — 메뉴 이동·미리보기 대화창·작은 화면과 재생 오류 안내
- web/js/tactics.js — 저장 후 포커스 및 버전 전환 시 이전 캡처 정리
- server.mjs — backup.js 정적 경로 허용
- tests/browser.mjs → tests/final.mjs — 임시 프로필에서 --final 종합 검사. docs/QA_REPORT.md에 범위와 미검증 조건 기록


## Phase 5
- web/analysis.html, web/css/analysis.css, web/js/analysis.js — 누적 분석 화면, 반응형 비교표, load와 renderSummary·renderComparison. backup.js의 transfer 읽기 사용
- web/js/stats.js — summarize, difference, validTrial로 유효 점수·과제 판정·변화량 검사
- web/js/trial.js — loadTrial, updateChoices, readTrial로 과제 선택과 기록 당시 문구 유지
- web/review.html, web/js/review.js, web/dashboard.html — 과제 결과 입력과 분석 이동
- web/js/storage.js, web/js/backup.js, server.mjs — 과제 검증·백업 호환과 정적 경로
- tests/stats.mjs, tests/analysis.mjs, tests/browser.mjs — 산식과 격리 Chrome 종합 검사


## Phase 6
- server.mjs → ocr.mjs → recognize.ps1 — POST /ocr의 출처·요청 검사, Windows 한국어 OCR 표준 입출력과 메모리 처리
- web/review.html, web/tactics.html, web/css/ocr.css — 캡처 대조, 줄 선택, 후보 수정과 반영
- web/js/ocr.js, web/js/candidates.js — 로컬 판독·배율 재시도, candidates의 라벨 및 점수 분리. web/js/tactics.js는 기존 미리보기 처리를 공용 모듈로 이관
- tests/browser.mjs → tests/ocr.mjs — --ocr로 합성 이미지 판독과 검수 검사


## Phase 6-2 · 영역 판독
web/js/region.js 신규 — regionEditor가 선택 영역 좌표와 보정 미리보기, 캔버스 출력을 담당한다. web/js/ocr.js, web/css/ocr.css, web/review.html, web/tactics.html은 조절 UI와 후보 초기화를 연결한다. web/js/candidates.js는 라벨·점수 표기 변형을 처리한다. server.mjs는 모듈 경로를 허용한다. tests/region.mjs 신규 — tests/browser.mjs --region에서 음성 사례(점수 없는 화면)와 보정 영역을 검사한다.


## Phase 6-3
- web/js/lineup.js 신규 · parseLine, matchLines, prepare가 행 문법과 충돌, 교체 시 초기화를 담당한다. tests/lineup.mjs 신규 단위 검사와 함께 수정한다.
- web/js/lineup-view.js 신규 · setupLineup이 web/tactics.html, web/css/ocr.css의 검수표를 구성한다. web/js/ocr.js가 판독 및 초기화 이벤트를 전달하고 web/js/tactics.js가 검증 후 편집본에 반영한다. server.mjs에서 두 모듈을 허용한다. tests/ocr.mjs는 이미지부터 버전 재조회까지 검사한다.


## Phase 6-4
recognize.ps1이 줄별 단어 경계를 합산하고 ocr.mjs가 응답을 검사한다. server.mjs가 허용한 신규 web/js/sections.js의 sections·compare는 좌표 그룹화와 원본 대조를 담당한다. web/js/ocr.js 및 web/js/lineup-view.js가 web/tactics.html과 web/css/ocr.css의 검수 화면에 연결한다. web/js/lineup.js는 이름 표기 보존과 코드 분리를 맡는다. 신규 tests/sections.mjs는 좌표 규칙, tests/ocr.mjs는 Chrome 원본 표시와 초기화를 검사한다.


## Phase 6-4 · 실제 캡처 검증
신규 web/js/capture.js의 panel·decode는 화면별 영역 분리와 검증, web/js/capture-view.js의 showPanel은 원본과 수정란을 연결한다. server.mjs는 두 모듈을 허용한다. web/js/ocr.js가 web/tactics.html 및 web/review.html의 panelReview를 초기화하고 web/css/ocr.css로 정렬한다. tests/browser.mjs --captures가 신규 tests/captures.mjs를 실행한다.


## Phase 6-5 · 선발 통합 등록
신규 web/js/badges.js의 components·badges·associate는 색상 영역, 이진 글자 표본, 이름표 비교를 담당한다. 신규 web/js/combined.js의 setupCombined·readFiles·render·corrections는 다중 선택 및 검수, 기존 capture.js·lineup.js 연동을 맡는다. web/tactics.html과 web/css/ocr.css에 통합 패널을 추가하고 web/js/tactics.js의 applyReviewed로 검증을 공유한다. server.mjs는 두 모듈을 허용한다. tests/browser.mjs의 --combined가 신규 tests/combined.mjs를 호출한다.


## Phase 6-6 · 자동 판독 안정화
신규 web/js/badge-ocr.js의 trimMargins·retryBadges는 여백을 제거하고 미분류 배지 후보를 만든다. 신규 web/js/review-tools.js의 layout·priorityPanel·ranked·remember는 배치, 우선순위와 교정 저장을 담당한다. server.mjs에 두 경로를 허용했다. web/js/badges.js의 linkBadges는 중첩 보류, web/js/capture.js는 범례 검사, web/js/combined.js는 통합 검수, web/js/tactics.js는 저장 성공과 교정 이력 연결을 맡는다. web/tactics.html, web/css/ocr.css는 이력 선택 및 검수 UI다. tests/combined.mjs가 신규 tests/stability.mjs의 변형 및 합성 검사를 실행한다.


## Phase 6-7 · 경기 목록과 개인 통계
신규 web/js/match-data.js의 parsePerformance·validDetail·outcome은 통계 행과 결과를 검사하고 notifyAnalysis는 변경을 알린다. 신규 web/js/match-import.js의 setupBatch와 performanceEditor는 목록 검수, 통계 편집 및 판독을 맡는다. server.mjs에 두 경로를 추가했다. web/review.html·web/css/ocr.css는 입력 영역, web/js/review.js는 기존 복기와 연결한다. web/js/capture.js·capture-view.js·ocr.js는 결과 문구 분리·획 비교·단일 행과 다중 행 전달을 맡는다. web/js/storage.js의 importMatches는 중복·버전 검사 및 원자적 추가를 담당한다. web/js/backup.js와 trial.js는 새 필드와 빈 과제를 처리한다. web/js/stats.js와 analysis.js는 표본별 평균, 버전 비교, 자동 갱신을 담당한다. 신규 tests/matches.mjs는 tests/browser.mjs --matches에서 실행한다.


## Phase 6-8 · 상세 통계 및 비교
- web/js/detail-table.js · readTable이 12행 숫자 영역을 분리하고 문자 모양을 비교한다. 캡처 형식 변경 시 확인한다.
- web/js/detail-ocr.js · readDetail, reconcile, parsePerformance가 판독 근거와 충돌을 처리한다. web/js/match-import.js는 원본 대조와 검수 입력을, web/js/match-data.js는 지표 정의와 검증을 담당한다.
- web/js/comparison.js · matchComparison, versionSummary가 두 경기와 전술별 집계를 표시한다. web/js/analysis.js, web/analysis.html, web/css/analysis.css에서 범위와 화면을 연결한다.
- server.mjs는 신규 모듈 경로를 허용한다. tests/browser.mjs의 --details는 tests/details.mjs를 실행하며 tests/matches.mjs는 기존 형식을 검사한다.


## Phase 6-9 · 경기 상세 일괄 등록
신규 web/js/detail-batch.js의 setupDetails는 inspect와 header로 표와 점수를 읽고 update로 연결 후보와 검수 상태를 관리한다. web/review.html, web/css/ocr.css는 입력과 배치, web/js/match-import.js는 목록 행과 편집기 연결, server.mjs는 경로 허용을 담당한다. web/js/match-data.js, review.js, storage.js, backup.js는 각각 상세 출처 검증, 유지, 중복 검사 및 복원을 담당한다. tests/browser.mjs --batch는 신규 tests/batch.mjs를 실행한다.


## GitHub Pages 미리보기
pages.mjs는 web의 미디어를 제외하고 정적 HTML·CSS·JS, pitch.svg 및 .nojekyll을 만든다. tests/browser.mjs --pages는 FC_PAGES_DIR 산출물을 하위 경로로 검사한다.


## Phase 6-10 · 경기 시각화 및 전술 비교
신규 web/js/insights.js의 overview는 결과 분포와 경기별 막대, effects·changes는 지표별 버전 비교와 설정 차이를 표시한다. web/js/analysis.js가 범위와 전술을 전달하고 web/analysis.html 및 web/css/analysis.css에서 레이아웃과 포커스를 관리한다. server.mjs에서 모듈 경로를 허용한다. tests/analysis.mjs는 무표본·과제 판정, tests/details.mjs의 storedCharts는 두 버전과 화면 크기, tests/browser.mjs는 Pages 환경까지 검사한다.

## Phase 7-2 · 전술 분석실
신규 web/css/studio.css는 공통 테마와 모션을, web/js/studio.js는 최신 전술·과제와 최근 리포트 연결을, web/js/performance.js는 performanceChart로 득실·승무패 차트를, web/js/report.js는 report로 경기별 읽기 전용 리포트를 만든다. web/fonts/PretendardVariable.woff2 및 Pretendard-LICENSE.txt는 로컬 폰트와 원문이다. pages.mjs와 server.mjs는 폰트와 모듈을 제공한다. tests/browser.mjs는 배포용 정적 경로와 모션도 검증한다.

## 로컬 서버 재실행
server.mjs의 openPage는 서버 시작 및 동일한 analysis.html 응답 확인 후 실행.bat의 --open 옵션에 따라 브라우저를 연다.


## 모바일 메뉴와 포메이션
web/js/navigation.js는 네 화면 헤더의 모바일 dialog, web/js/formation.js는 identify·arrange와 7종 배치를 제공한다. web/js/tactics.js가 선택과 적용을 분리한다. tests/formations.mjs는 49개 배치 전환을 확인한다.


## 전술판 직접 이동
web/js/tactics.js의 targetSlot은 포인터 좌표를 5열·7행 칸으로 바꾸고 movePlayer가 선수 이동과 교환을 처리한다. web/tactics.html과 web/css/tactics.css에서 수동 배치·시즌 입력을 없애고 드래그 위치를 안내한다. tests/browser.mjs와 tests/final.mjs에서 포인터·키보드와 표시되는 입력의 레이블을 검증한다.

- web/js/formation.js의 roleMap·planMove는 자리별 포지션과 교환 계획을 계산한다. web/js/tactics.js에서 미리보기와 실제 이동에 함께 사용한다. 구역 변경 시 tests/formations.mjs도 확인한다.

- web/js/tactics.js의 pointerdown·touchmove와 web/css/tactics.css가 길게 누른 이동과 스크롤을 구분한다. web/tactics.html에 조작법을 표시하며 tests/browser.mjs의 slide로 검증한다.

- web/tactics.html의 .notes는 기본 선수 입력과 세부 설정 3개를 제공한다. web/css/tactics.css에서 배치를, web/js/tactics.js에서 훈련 오류 시 자동 펼침을 관리한다.

## Phase 8A
- docs/PHASE_8A.md — 명세 대비 구현 상태, 이전 및 후속 저장 계약. 저장 구조 변경 시 함께 수정한다.
- web/js/storage.js — connect가 v1~v3 또는 신규 DB를 v4로 연다. sources.byPatch 추가. 기존 sequence 유지.
- web/js/source-contract.js — validSource가 JSON 객체의 허용 필드·시간·URL·상태를 검사한다. server.mjs 정적 허용 목록 및 pages.mjs 모듈 복사와 연결된다.
- web/js/backup.js — validateBackup, transfer, counts가 /1·/2 검증과 일괄 복구, 건수 안내를 담당한다.
- tests/browser.mjs의 --contracts 분기 → tests/contracts.mjs의 contracts, run. 임시 Chrome에서만 이전·충돌을 검증한다. tests/check.mjs는 서버 모듈 경로를 검사한다.

## Phase 8B
- web/profile.html, web/css/profile.css — 장치 선택, 이력, 입력 폼과 축별 결과. web/css/studio.css와 기존 네 HTML의 공통 메뉴, web/js/navigation.js 연동.
- web/js/profile.js — read·fill·show로 장치별 작성본과 이력 전환, preview로 결과 표시, records로 원자적 저장. web/js/assessment.js의 evaluate·grade·goal·validatePairs는 순수 계산 및 백업 계약이다.
- web/js/storage.js, web/js/backup.js — v5 업그레이드와 /3 검증·복원. server.mjs, pages.mjs는 신규 화면 및 자산을 허용한다.
- tests/assessment.mjs, tests/profile.mjs — 경계값과 진단 통합 검사. tests/contracts.mjs, tests/browser.mjs, tests/check.mjs, tests/final.mjs는 이전, 화면, 경로와 메뉴 키보드 순서를 함께 확인한다.

## Phase 9A
- web/skills.html, web/css/skills.css — 기술 필터·기본 조작·출처·연습 폼·기록·패치 탐색. 기존 5개 HTML과 web/css/studio.css에는 메뉴와 중간 폭 대응 추가.
- web/js/knowledge.js — 공식 출처, patches, controls, 자료판 reference, validPractice. 공식 변경 검토 시 이전 자료판 보존.
- web/js/skills.js — list·show·patch로 장치별 자료를 보여주고 load·history로 skillProgress를 조회한다. 사용자 입력은 텍스트로만 출력한다.
- web/js/storage.js, web/js/backup.js — v6 저장소·/4 백업. server.mjs와 pages.mjs는 허용 경로와 정적 페이지 목록을 담당한다.
- tests/knowledge.mjs, tests/skills.mjs — 근거 연결 및 임시 프로필 검증. tests/{contracts,browser,check,final}.mjs는 이전 경로·화면·경로 허용·키보드 메뉴 회귀 검사.

## Phase 9B
- web/coach.html, web/css/coach.css — 입력 선택·근거·5×7 비교·검수 폼. web/dashboard.html, profile.html, skills.html과 web/js/navigation.js는 진입 링크를 제공한다.
- web/js/recommend.js — rank, weighted, draft, checkDraft, receipt, validLinks. knowledge.js와 assessment.js의 근거, formation.js의 배치, rules.js 검증을 사용한다. 산식 변경 시 이전 백업의 검증 방식도 보존한다.
- web/js/coach.js — generate에서 상위 3개만 노출하고 choose, roster, instructions로 변경점을 표시한다. 검수 후 storage.js의 versions로 저장한다.
- web/js/storage.js, backup.js — DB v7, 추천 적용과 전술 동시 추가, /5 백업 연결 검증. server.mjs 및 pages.mjs는 로컬 허용 경로와 정적 페이지를 등록한다.
- tests/recommend.mjs, tests/coach.mjs — 후보 정렬, 전술 및 경기 연결, 충돌 검사. tests/check.mjs, browser.mjs, contracts.mjs는 경로, Chrome 검사 진입점, 이전 검사 담당.

## Phase 10 · 실전 검증과 성장 리포트

web/growth.html, web/css/growth.css, web/js/growth-view.js는 필터·표·상황 입력과 재조회 화면입니다. web/js/growth.js의 report, compare, timeline, validExtra가 통계와 검증을 담당합니다. web/review.html과 web/js/review.js는 경기 조건을 입력하고 web/js/storage.js와 web/js/backup.js는 v8과 /6을 관리합니다. web/analysis.html, web/coach.html, web/js/navigation.js, server.mjs, pages.mjs는 진입 경로입니다. tests/growth-unit.mjs는 계산, tests/growth.mjs는 Chrome 저장 흐름, tests/browser.mjs, tests/contracts.mjs, tests/check.mjs는 실행과 호환 검사입니다.

### 2026-12-23 조작법 목록
web/skills.html, web/css/skills.css, web/js/skills.js — 기술명 옆에 장치별 기본 키 표시. tests/skills.mjs에서 전환 검사.

## Phase 10A · 2026-12-23
web/index.html, web/css/landing.css, web/js/landing.js — 브랜드 홈. formation.js의 11명 배치, 고민별 예시, 3문항 체험과 FAQ를 제공합니다. web/dashboard.html은 이전 홈입니다. web/js/navigation.js와 web/css/nav.css는 9개 화면의 공통 드롭다운·모바일 대화상자·브랜드 링크를 담당합니다. 페이지 추가 시 server.mjs, pages.mjs, tests/check.mjs, tests/browser.mjs, tests/final.mjs도 확인합니다.

### 2026-12-23 홈 체험 개선
web/index.html, web/css/landing.css, web/js/landing.js — 고민별 전술 도식과 3문항 모달, FAQ. tests/browser.mjs --pages --sections는 FC_SHOTS에 섹션별 화면 저장.

### 2026-12-23 조작키 배치도
web/js/keymap.js의 renderKeys는 knowledge.js의 기본 입력을 배치도에 표시합니다. web/skills.html, web/css/skills.css, web/js/skills.js와 server.mjs 경로 허용 목록에 연결했습니다.

### 2026-12-23 조작법 분류와 패치 안내
web/skills.html, web/css/skills.css, web/js/skills.js — syncGroups, list, patch에서 분류와 패치별 탐색을 담당합니다. web/js/keymap.js는 표시 그룹에 맞게 강조합니다. tests/skills.mjs, tests/coach.mjs는 이전 기록 표본을 격리된 브라우저에서 검증합니다.

### 조작법 상세 간소화
web/skills.html, web/css/skills.css, web/js/skills.js — 검색·분류 입력칸 크기와 단일 조작 설명 영역. tests/skills.mjs 및 tests/browser.mjs에서 표시와 크기 검사.

조작법 상세 카드와 사용법 보기 링크를 제거했습니다. web/skills.html, web/css/skills.css, web/js/skills.js, web/js/keymap.js 및 tests/skills.mjs, tests/browser.mjs를 갱신했습니다. 키 강조와 별도 패치 목록은 유지합니다.

### 2026-12-23 키보드 개인기 등급
web/skills.html, web/js/skills.js, web/css/skills.css — 키보드 개인기 전용 등급 필터와 정렬. 이전 지식 판본·패드·저장 데이터는 유지합니다.

### 2026-12-23 추천 fit-2와 표시 오류 수정
web/js/recommend.js — 산식별 비중(algorithms)과 지원 패치(releases). web/js/knowledge.js의 catalog는 저장 당시 자료판을 반환합니다. web/css/profile.css — 진단 제목 색. web/css/demo.css — hidden 공통 규칙.

### 2026-12-23 글꼴·공유 정보·공통 메뉴 정리
web/css/fonts.css, web/fonts/pretendard-0~91.woff2 — Pretendard v1.3.9 공식 분할 글꼴. web/fonts/PretendardVariable.woff2를 대체합니다. web/icon.svg — 탭 아이콘. 9개 HTML의 header에 닫힌 상위 메뉴를 직접 적고 web/js/navigation.js가 하위 항목을 채웁니다. tests/head.mjs — 메뉴 이름, 설명, 공유 정보, 아이콘, 글꼴 파일 일치 검사.

### 2026-12-23 인수인계 문서
docs/HANDOFF.md — 현재 상태, 작업 이력, 변경 규칙, 검사와 게시 방법, 남은 일.


### 2026-12-23 키보드 개인기 95개 검증

web/js/keyboard-tricks.js의 guideTricks는 공식표 순서의 91행이며 trickList는 knowledge.js의 특성 전용 4건을 더한 화면용 목록이다. web/skills.html과 web/js/skills.js에서 등급·검색·선택을 처리하고 web/js/keymap.js가 키를 강조한다. server.mjs에서 모듈을 허용한다. tests/check.mjs는 정적 경로, tests/knowledge.mjs는 ID·출처·분포, tests/skills.mjs는 클릭·등급·백업, tests/browser.mjs는 공개 빌드의 95건과 화면 폭을 검사한다.


### 2026-12-23 장치별 조작도와 개인기 등급 선택

web/skills.html에 패드 SVG와 #starLevels 선택 상자를 둔다. web/css/skills.css는 장치별 배치와 강조, web/js/keymap.js는 renderKeys로 키와 패드 위치 표시, web/js/skills.js는 장치·그룹·등급별 목록과 선택을 관리한다. web/js/keyboard-tricks.js는 두 장치의 입력을 한 행에 관리한다.


### 2026-12-23 조작법 화면 간소화

web/skills.html, web/css/skills.css, web/js/skills.js에서 패치 영역과 관련 렌더링·스타일을 제거했다. tests/skills.mjs와 tests/browser.mjs는 해당 영역이 없는 화면을 검사한다.


### 2026-12-23 일반 조작과 개인기 배치 통일

web/skills.html의 검색 옆 선택 상자 위치를 web/css/skills.css에서 공유하며 web/js/skills.js가 분류와 등급을 전환한다. tests/skills.mjs와 tests/browser.mjs로 위치를 비교한다.


### 2026-12-23 FC INSIGHT 패드 조작도

web/skills.html의 인라인 SVG가 본체·스틱·버튼·FI 심벌을 그린다. web/css/skills.css는 .press와 .lit으로 기본색과 선택색을 구분한다. tests/skills.mjs는 버튼 10곳과 활성 색을 검사한다.

### 2026-12-25 공유 이미지
web/share.png — 링크 공유용 1200×630 이미지. docs/share/share.html과 share.css — 이미지 원본이며 배포하지 않습니다. pages.mjs가 이미지를 복사하고 공개본 9개 화면에 주소를 넣습니다.

### 2026-12-25 스쿼드 편집창
web/tactics.html의 #playerPanel — 전술판에서 여는 선수 편집창. web/js/tactics.js의 openPanel·placePanel·closePanel이 표시와 위치를, commitMoves가 이동 반영을 맡습니다. web/js/formation.js의 planPosition — 선택한 포지션의 자리 계산. web/css/tactics.css — 편집창 배치.

### 2026-12-25 평면형 전술판
web/tactics.html의 .board SVG — 경기장 선. web/css/tactics.css — 홈과 같은 색의 원형 선수와 골키퍼·선택 표시. web/css/studio.css에 따로 있던 선택 색은 제거했습니다.

### 2026-12-25 강화 단계와 편집창 여백
web/js/rules.js의 maxLevel·isLevel — 강화 단계 범위의 유일한 기준. tactics.js와 lineup.js가 함께 씁니다.

### 2026-12-25 팀 전술 막대
web/js/team-tactics.js — 팀 전술 막대와 글의 변환(items, readItem, writeItem), 화면 구성(setupTeam). tests/team.mjs — 변환 단위 검사. server.mjs 허용 목록에 새 파일을 추가했습니다.

### 2026-12-26 플레이 진단 개편
web/js/profile.js — 7단계 이동(steps, go), 5칸 라디오 막대(questions), 육각형 그래프(radar), 강점·연습 영역(focusAreas). web/css/profile.css — 단계·막대·그래프 스타일.

### 2026-12-26 구단가치 콤마와 새 화폐 단위
web/js/profile.js — 구단가치 콤마(comma, formatBudget), 읽는 금액과 예전 단위 안내(reading, budgetText).

### 2026-12-26 진단의 주 포메이션
web/js/assessment.js — 진단 형식 v1·v2 검증(shapes). web/js/recommend.js — fit-3 산식. web/js/profile.js — 주 포메이션 선택(화면 id는 mainFormation).

### 2026-12-28 전술 분석 예시
web/example.html — 프랑스 4-2-1-3 분석 예시(고정 글). web/js/example.js — 상황 선택 버튼과 답변 전환. web/css/example.css — 평면형 전술판의 선수 위치, 비교표, 선택 영역. web/index.html의 #case와 web/css/landing.css의 .caseCard — 홈 카드. tests/example.mjs — 진입 경로, 선택, 겹침 검사(node tests/browser.mjs --example). 화면은 10개가 됐고 server.mjs 허용 목록, pages.mjs, tests/head.mjs에 추가했습니다.

### 2026-12-28 메뉴 정리 1단계
web/js/navigation.js — 메뉴 목록(groups), 화면 끝의 다음 단계(nextSteps), 하단 백업 링크. 메뉴 항목의 세 번째 값은 탭으로 묶인 화면, 묶음의 세 번째 값은 메뉴에 없는 같은 묶음 화면입니다. web/css/nav.css의 .pageTabs·.nextStep·.footBackup — 관련 스타일. 탭은 profile·coach·analysis·growth·review의 HTML에 있습니다. tests/menu.mjs — 메뉴 수, 탭, 연결 검사(node tests/browser.mjs --menu).

### 2026-12-28 분석 리포트 통합 (메뉴 정리 2단계)
web/analysis.html·web/js/analysis.js — 분석 리포트. 조건 선택(pick), 요약, 두 버전 직접 비교, 과제, 경기별 지표. web/js/pairing.js — 맞춤 추천 전후 비교와 진단 등급 변화. web/js/situation.js — 경기 기록(review.html#situation)의 상황 기록 저장과 목록. web/js/records.js — 선택 목록과 추가 기록 저장 공용 함수. web/growth.html·web/js/moved.js — 예전 주소 안내와 이동만 담당합니다. 삭제: web/js/growth-view.js, web/css/growth.css(위 파일로 옮김). web/js/growth.js의 계산과 검증은 유지합니다.
