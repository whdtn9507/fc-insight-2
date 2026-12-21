# 파일 지도
- README.md, AGENTS.md — 실행 방법과 변경 범위
- 실행.bat → server.mjs — Node 버전 확인, 브라우저 열기, 루프백 GET/HEAD 및 영상 Range 처리
- web/index.html → web/css/demo.css — 시안 구조, 반응형, 포커스
- web/js/demo.js — go, switchTab, transport, draw, save로 고정 사례와 로컬 미리보기 제어
- web/js/storage.js — demoTask로 예시 과제 조회·저장·삭제, 트랜잭션 완료 확인
- web/media/sample-1.jpg, sample-2.jpg — 메뉴와 대표 포스터
- web/media/sample-3.mp4, sample-4.mp4 — 크로스 7초와 중앙 침투 10초 발췌본
- .gitignore — 미디어, 비공개 파일, 환경변수, 로그, 의존성 제외. 접근 제어를 대신하지 않는다.
- tests/check.mjs — 서버 경로·메서드·범위 검사
- docs/FILE_MAP.md, docs/DATA_FLOW.md, docs/DEVELOPMENT_LOG.md — 구조·저장 계약·검증 결과


## Phase 1
- web/index.html → web/review.html, web/css/review.css — 홈 진입점과 개인 복기 폼, 장면 템플릿, 기록 목록. server.mjs의 허용 경로와 함께 관리한다.
- web/js/review.js — show, addScene, validRange, refresh로 입력과 조회·삭제 제어
- web/js/media.js — createPlayer의 attach, play, release로 영상 재연결, 구간 재생, URL 해제
- web/js/storage.js — connect, demoTask, reviews로 기존 예시 보존과 경기 단위 트랜잭션 관리
- tests/browser.mjs — 격리 Chrome에서 DB 업그레이드, 영상 선택, 복기 CRUD와 예시 회귀 확인


## Phase 2
- web/index.html, server.mjs — 내 전술 메뉴와 정적 경로, 전술 UUID 주소 허용
- web/tactics.html, web/css/tactics.css — 스쿼드와 캡처, 5열 7행 전술판 및 입력 화면. demo.css·review.css 사용
- web/js/tactics.js — paint, select, load, change와 제출 처리로 선수 편집·검증 및 버전 추가
- web/js/storage.js — connect로 v3 이전, versions로 버전 목록·추가, versionName으로 표시, reviews로 연결 검증
- web/review.html, web/js/review.js — reloadVersions, syncTactic, showLink와 목록에서 당시 전술 조회
- tests/check.mjs, tests/browser.mjs — 전술 주소 검사, 격리된 Chrome에서 이력과 이전 버전 검사


## Phase 3
- web/js/rules.js — ruleFor, optionsFor, checkPlayer, validateSnapshot으로 적용일별 근거와 포지션별 코드·훈련 검증을 분리
- web/js/training.js — trainingEditor로 tactics.html의 항목과 한도, 합계, 미확인 표시 관리
- web/tactics.html, web/css/tactics.css, web/js/tactics.js — 규칙 선택과 선수별 편집, 저장 전 전체 검증
- web/js/storage.js, server.mjs — 버전 추가 직전 재검사와 정적 모듈 허용
- web/index.html, web/js/demo.js — 고정 사례의 추천·기본값 오인 방지
- tests/rules.mjs, tests/browser.mjs — 경계값과 가상 코드표, Chrome 저장·재조회
- docs/GAME_RULES.md — 출처 및 검증 보류 조건


## Phase 4
- web/js/backup.js — validateBackup, transfer, setupBackup으로 개인 JSON 검사·내보내기·복구. web/js/storage.js의 connect 사용
- web/review.html, web/css/review.css, web/js/review.js — 백업 영역, 반복 버튼 이름, 저장 및 삭제 실패 시 포커스·목록 갱신
- web/index.html, web/css/demo.css, web/js/demo.js — 메뉴 이동·미리보기 대화창·작은 화면과 재생 오류 안내
- web/js/tactics.js — 저장 후 포커스 및 버전 전환 시 이전 캡처 정리
- server.mjs — backup.js 정적 경로 허용
- tests/browser.mjs → tests/final.mjs — 임시 프로필에서 --final 종합 검사. docs/QA_REPORT.md에 범위와 미검증 조건 기록


## Phase 5
- web/analysis.html, web/css/analysis.css, web/js/analysis.js — 누적 분석 화면, 반응형 비교표, load와 renderSummary·renderComparison. backup.js의 transfer 읽기 사용
- web/js/stats.js — summarize, difference, validTrial로 유효 점수·과제 판정·변화량 검사
- web/js/trial.js — loadTrial, updateChoices, readTrial로 과제 선택과 기록 당시 문구 유지
- web/review.html, web/js/review.js, web/index.html — 과제 결과 입력과 분석 이동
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

## 모바일 메뉴와 포메이션
web/js/navigation.js는 네 화면 헤더의 모바일 dialog, web/js/formation.js는 identify·arrange와 7종 배치를 제공한다. web/js/tactics.js가 선택과 적용을 분리한다. tests/formations.mjs는 49개 배치 전환을 확인한다.


## 전술판 직접 이동
web/js/tactics.js의 targetSlot은 포인터 좌표를 5열·7행 칸으로 바꾸고 movePlayer가 선수 이동과 교환을 처리한다. web/tactics.html과 web/css/tactics.css에서 수동 배치·시즌 입력을 없애고 드래그 위치를 안내한다. tests/browser.mjs와 tests/final.mjs에서 포인터·키보드와 표시되는 입력의 레이블을 검증한다.

- web/js/formation.js의 roleMap·planMove는 자리별 포지션과 교환 계획을 계산한다. web/js/tactics.js에서 미리보기와 실제 이동에 함께 사용한다. 구역 변경 시 tests/formations.mjs도 확인한다.

- web/js/tactics.js의 pointerdown·touchmove와 web/css/tactics.css가 길게 누른 이동과 스크롤을 구분한다. web/tactics.html에 조작법을 표시하며 tests/browser.mjs의 slide로 검증한다.
