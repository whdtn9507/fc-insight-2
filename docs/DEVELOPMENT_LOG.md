# Phase 0 · 2026-12-20
새 형제 프로젝트에 FILE_MAP의 파일을 생성했다. 첨부 시안의 CSS·스크립트·미디어를 분리하고 인라인 동작을 이벤트 리스너로 이동했다. 기존 프로젝트와 원본 첨부 파일의 수정·삭제·이동은 없다.

- Node 24.14.0에서 node --check web/js/demo.js 및 node tests/check.mjs 실행. 정적 파일 4건, 경로 차단 3건, POST 차단, 영상 부분 응답과 범위 오류 총 10건 통과.
- 임시 Chrome 프로필, 모션 감소 설정, 390×900과 1440×900에서 문서 폭 초과 없음. 미리보기 대화창, 10초 → 7초 영상 메타데이터 전환, 집중훈련 안내 확인. 390에서 저장하고 1440에서 재접속해 같은 과제를 확인한 뒤 삭제 및 새로고침으로 빈 상태 확인.
- Windows 배치 파일 더블클릭, 개인 파일 선택, 실제 모바일 기기, 영상 전체 재생, 게임 규칙 및 공개 이용 권한은 미검증이다. 원격 연결과 개인 기록 CRUD는 수행하지 않았다.


## Phase 1 · 한 경기 복기
FILE_MAP의 Phase 1 경로 중 review.html, review.css, review.js, media.js, browser.mjs를 생성했다. server.mjs, index.html, storage.js에 개인 화면과 저장을 연결하고 README와 파일 지도·흐름·이 기록을 갱신했다. 파일 삭제 및 이동은 없다.

node tests/check.mjs 10건 통과. node tests/browser.mjs 통과. 임시 Chrome 390·1440에서 v1 예시 보존, 실제 시안 MP4 파일 선택과 7초 영상 범위 초과 차단, 1~2초 재생 종료, 재접속 후 다른 영상 거부 및 원본 재연결, 두 경기 저장, 무영상 0:0, 제목 마크업 문자 표시, 과제 수정, 오래된 revision 거부, 경기별 삭제와 나머지 기록 유지, 예시 저장 확인. 실제 개인 영상·장시간 영상·모바일 기기·저장 용량 소진·동시 탭 실조작·배치 파일 더블클릭은 미검증이다. 다음 단계는 전술 검수와 버전 연결이다.


## Phase 2 · 전술 편집
FILE_MAP Phase 2의 tactics.html, tactics.css, tactics.js를 생성했다. 홈·서버·저장·경기 복기·테스트와 README, FILE_MAP, DATA_FLOW 및 이 기록을 수정했다. 삭제·이동 없음. 전술 ID 링크의 404를 발견해 지정된 UUID 쿼리만 허용했다.

node tests/check.mjs 12건 통과. node tests/browser.mjs 및 node tests/browser.mjs --v2 통과. 각각 임시 프로필에 v1·v2 데이터를 생성해 이전 검증. Chrome 390·1440에서 선발 누락·GK 누락 차단, 배치 교환, 11개 위치, 지시 해제, 전술 v1·v2 저장과 과거 경기 연결 고정, 재연결 거부, 복기·예시 회귀를 확인했다. 실제 사용자 DB는 열지 않았다. 실기기·캡처 선택·전술 코드의 공식 호환성·동시 탭 쓰기는 미검증이다. 다음은 Phase 3 규칙 검수다.


## Phase 3
FILE_MAP Phase 3의 rules.js, training.js, tests/rules.mjs, docs/GAME_RULES.md 신규. 나머지 표기 경로와 README, 파일 지도, 데이터 흐름, 본 기록을 갱신했다. 삭제·이동 없음. 공식 코드표가 없어 실제 코드 자동 승인과 추천은 보류했다.

node tests/rules.mjs 및 node tests/check.mjs(12개) 통과. node tests/browser.mjs와 --v2 모두 통과. Chrome 390·1440에서 9강 5종 입력 및 추가 차단, 11강 6종 입력, 10강 하향과 개편 직전 기준 전환 후 초과 차단, 저장한 6종 재조회, 과거 경기 연결, 복기·미디어 회귀 검사. 실제 게임 클라이언트 코드 및 훈련 가능 속성 목록, 실제 모바일 기기는 미검증이다.


## Phase 4
web/js/backup.js, tests/final.mjs, docs/QA_REPORT.md를 생성했다. FILE_MAP Phase 4의 화면·서버·저장·검사 및 README, 파일 지도, 데이터 흐름과 본 문서를 수정했다. 기존 파일 삭제·이동 없음. 키보드 초기 검사에서 Enter에 필요한 문자 이벤트가 누락되어 테스트를 수정하고 재실행했다. 전체 명령과 한계는 QA_REPORT.md 참고.


## Phase 5
FILE_MAP Phase 5의 분석 HTML·CSS·JS, stats.js, trial.js, tests/stats.mjs와 tests/analysis.mjs를 생성했다. 나머지 표기 경로와 README, FILE_MAP, DATA_FLOW, QA_REPORT, 이 기록을 수정했다. 삭제·이동 없음. 기존 판정이 없는 기록과 구형 백업은 보존한다. 실제 개인 DB 조회·수정이나 외부 전송 없이 격리 검증을 진행했다.


## Phase 6 · OCR 우선 구현
FILE_MAP의 ocr.mjs(서버·테스트), recognize.ps1, ocr.css, ocr.js, candidates.js를 추가했다. 서버·폼·전술 캡처·브라우저 검사 및 README, FILE_MAP, DATA_FLOW, QA_REPORT, 본 기록을 갱신했다. 삭제·이동 없음. 12:34 시계 오인 후보를 제외하고 빈 결과에 배율 재시도를 적용했다. 외부 서비스·기존 프로젝트 변경 없음.


## Phase 6-2 · 영역 판독
FILE_MAP Phase 6-2 기재 경로와 README, FILE_MAP, DATA_FLOW, QA_REPORT, 본 기록을 갱신했다. 삭제·이동 없음. 실제 경기 화면에서 점수판이 없는 사례만 확인 가능했다. 실제 스쿼드·전술·결과와 대조한 정확도는 검증 대기다.


## Phase 6-3
파일 지도 Phase 6-3의 모듈·단위 검사 추가 및 화면, 서버 허용 목록, OCR 통합 검사 수정. README 사용법과 FILE_MAP, DATA_FLOW, QA_REPORT, 본 기록 갱신. 삭제·이동 없음. node tests/lineup.mjs, stats.mjs 및 rules.mjs(각각 tests 폴더), node tests/check.mjs 12건, node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. 다음 검증은 실제 캡처의 줄 분리와 이름 오인식이다.


## Phase 6-4
파일 지도 6-4 항목의 좌표 처리·비교 화면과 검사 추가, README·FILE_MAP·DATA_FLOW·QA_REPORT 갱신. 삭제·이동 없음. node tests/sections.mjs, node tests/lineup.mjs, node tests/check.mjs(12건), node tests/rules.mjs, node tests/stats.mjs 및 node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. 다음 검사는 게임 원본 3종과 수기 정답 대조.


## Phase 6-4 · 실제 캡처 검증
파일 지도에 기록한 판독기·검수 UI와 실캡처 검사 추가. README, FILE_MAP, DATA_FLOW, QA_REPORT 갱신. 삭제·이동 없음. FC_TEST_IMAGES를 배치도·선발·팀·개인·결과 순서의 로컬 절대 경로 JSON 배열로 지정한 node tests/browser.mjs --captures 통과. node tests/browser.mjs --v2 --final --analysis --region --ocr 및 tests의 check, sections, lineup, stats, rules 모듈 통과. 다음은 다른 배치와 한글 오인식 확인.


## Phase 6-5 · 선발 통합 등록
파일 지도 Phase 6-5의 패널·검수·판독·서버 허용 목록과 실캡처 검사 추가. README 및 FILE_MAP·DATA_FLOW·QA_REPORT·본 기록 갱신. 삭제·이동 없음. node tests/browser.mjs --combined, --captures 각각 통과. node tests/browser.mjs --v2 --final --analysis --region --ocr와 tests/check.mjs, sections.mjs, lineup.mjs, stats.mjs, rules.mjs 통과. 이후 다른 포메이션의 독립 캡처에서 배지와 이름표 분리 확인 필요.


## Phase 6-6 · 자동 판독 안정화
Phase 6-6 파일 지도에 기록한 판독·배치·필터·로컬 교정 모듈 및 검사 추가와 기존 화면·서버 연결 수정. README, FILE_MAP, DATA_FLOW, QA_REPORT 및 본 기록을 갱신했다. 삭제·이동 없음. 이전과 같은 FC_TEST_IMAGES 순서로 node tests/browser.mjs --combined 및 --captures 개별 통과. node tests/browser.mjs --v2 --final --analysis --region --ocr와 tests의 check, sections, lineup, stats, rules 통과. 첫 Chrome 시작 시 임시 디버그 포트 오류가 있었으며 재실행으로 정상화됐다. 다른 포메이션 실제 캡처에서 코드별 후보 정확도를 추가 검증해야 한다.


## Phase 6-7 · 경기 목록과 개인 통계
파일 지도 Phase 6-7 항목의 경기 판독·저장·검수·집계와 테스트 추가 및 수정. README와 FILE_MAP, DATA_FLOW, QA_REPORT, 본 기록 갱신. 삭제·이동 없음. 실제 캡처는 앞 단계 FC_TEST_IMAGES 순서로 사용했다. node tests/browser.mjs --matches, --captures, --combined 개별 실행 및 node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. tests의 check(12개), stats, rules, lineup, sections, stability 모듈 통과. 첫 합본 판독에서 1-4가 누락돼 점수와 결과를 분리한 뒤 재검증했다. 다음 검증에는 실제 경기 상세 통계 캡처가 필요하다.


## Phase 6-8 · 상세 통계 및 비교
신규 web/js/detail-table.js, detail-ocr.js(표 판독과 충돌 처리), comparison.js(경기 및 전술 비교), tests/details.mjs(원본 대조). 수정 web/js/match-data.js, match-import.js(12지표 검수), web/js/analysis.js, web/analysis.html, web/css/analysis.css(분석 화면), server.mjs(모듈 허용), tests/browser.mjs, tests/matches.mjs(검사 연결), README.md 및 docs/{FILE_MAP,DATA_FLOW,QA_REPORT,DEVELOPMENT_LOG}.md(사용법·검증 기록). 삭제·이동 없음. node tests/check.mjs 및 stats, rules, lineup, sections, stability 검사 통과. node tests/browser.mjs의 --captures, --combined, --matches, --details 및 --v2 --final --analysis --region --ocr 회귀 검사 통과. 다음 검증은 다른 배율의 독립 원본 확보 후 진행한다.


## Phase 6-9 · 경기 상세 일괄 등록
신규 web/js/detail-batch.js 및 tests/batch.mjs. 수정 web/review.html, web/css/ocr.css, web/js/match-import.js, server.mjs(입력·목록 연결), web/js/match-data.js, review.js, storage.js, backup.js(상세 출처 보존 및 중복 차단), tests/browser.mjs(검사 연결), README.md 및 docs/FILE_MAP.md, DATA_FLOW.md, QA_REPORT.md, DEVELOPMENT_LOG.md(사용법·검증). 삭제·이동 없음. node tests/check.mjs 12건, stats·rules·lineup·sections·stability, 브라우저 --captures, --combined, --matches, --v2 --final --analysis --region --ocr, --details 통과. 마지막 검수 상태 보호 변경 후 check 및 --batch 재통과. 별도 해상도·압축본은 추후 확인한다.


## GitHub Pages 미리보기
신규 pages.mjs와 수정 tests/browser.mjs로 독립 정적 빌드·Chrome 8개 화면 검사 통과. .gitignore에 개인 미디어·로컬 설정 제외 추가. README.md와 FILE_MAP, DATA_FLOW, QA_REPORT, DEVELOPMENT_LOG 갱신. 기존 프로젝트 변경이나 원본 이동·삭제 없음.


## Phase 6-10 · 경기 시각화 및 전술 비교
신규 web/js/insights.js. web/analysis.html·web/css/analysis.css·web/js/analysis.js·server.mjs는 차트 표시와 로컬 서빙, tests/analysis.mjs·details.mjs·browser.mjs는 전술 비교와 Pages 회귀, README.md 및 docs/{FILE_MAP,DATA_FLOW,QA_REPORT,DEVELOPMENT_LOG}.md는 절차와 검증 기록. 삭제·이동 없음. 기존 5210 서버를 잠시 종료하고 node tests/check.mjs 12건, stats/rules/lineup/sections/stability와 Chrome --captures, --combined, --matches, --details, --batch, --v2 --final --analysis --region --ocr 및 --pages 통과. 실제 경기 일시와 인과 효과는 추정하지 않는다.

## Phase 7-2 · 전술 분석실
web의 HTML 4개, css/review.css와 신규 css/studio.css, fonts의 Pretendard·라이선스로 화면 통합. js/studio.js·performance.js·report.js 추가, demo.js·analysis.js·insights.js·review.js에 예시와 실기록 분리, 차트와 리포트 연결. server.mjs와 pages.mjs 경로 갱신. tests/analysis.mjs·browser.mjs·final.mjs 및 README, FILE_MAP, DATA_FLOW, QA_REPORT, DEVELOPMENT_LOG 갱신. 파일 삭제·이동 없음. node tests/check.mjs 12건, stats/rules/lineup/sections/stability 및 Chrome --captures, --combined, --matches, --v2 --final --analysis --region --ocr, --batch, --details, --pages 통과. Pretendard 라이선스 22행 공백은 원문과 해시 일치 확인 후 유지.

## 로컬 서버 재실행
server.mjs에서 EADDRINUSE와 다른 실행 오류를 구분했다. README.md와 파일 지도에 재실행 동작을 기록했다. 파일 이동·삭제 없음.


## 모바일 메뉴와 포메이션
신규 web/js/navigation.js, formation.js 및 tests/formations.mjs. web의 HTML 4개와 css/studio.css·tactics.css에서 헤더·선택 상자 정리, js/demo.js·tactics.js에서 포커스와 배치 연결. server.mjs 허용 경로 및 tests/browser.mjs·final.mjs 회귀 검사 갱신. README, FILE_MAP, DATA_FLOW, QA_REPORT와 이 기록 갱신. node tests/check.mjs 12건, tests/formations.mjs 49건 및 Chrome --v2 --final --analysis --region --ocr, --pages 통과. 삭제·이동 없음.

## 전술판 직접 이동
web/tactics.html, web/js/tactics.js, web/css/tactics.css 직접 배치와 입력 정리. tests/browser.mjs 및 tests/final.mjs를 갱신해 숨김 필드를 제외한 레이블, 빈칸 이동·밖에서 취소·방향키·교환·버전 복원을 검사했다. README, FILE_MAP, DATA_FLOW 및 검증 문서 갱신. 신규·이동·삭제 파일 없음. node tests/check.mjs 12건, tests/formations.mjs 49건, Chrome --v2 --final --analysis --region --ocr 통과. 실기기 터치는 미검증.

## 직접 배치 자동 포지션
web/js/formation.js, web/js/tactics.js에서 이동과 역할 변경을 통합하고 web/tactics.html, web/css/tactics.css에 안내와 드래그 표시를 반영했다. tests/formations.mjs, tests/browser.mjs와 README.md, docs/{FILE_MAP,DATA_FLOW,QA_REPORT}.md를 갱신했다. 삭제·이동 없음. 로컬 검증 통과, 원격 미배포.

## 모바일 전술판 터치
web/tactics.html 안내, web/css/tactics.css 기본 스크롤, web/js/tactics.js 320ms 길게 누르기 및 취소, tests/browser.mjs 터치 회귀, docs/FILE_MAP.md 및 QA_REPORT.md 갱신. 파일 생성·삭제·이동 없음. node tests/formations.mjs 및 node tests/browser.mjs --pages 통과. 실기기 확인은 남아 있다.

## 선수 편집 간소화
web/tactics.html, web/css/tactics.css에서 기본 입력과 다음 선수 이동을 상단에 배치했다. web/js/tactics.js에서 훈련 오류 시 펼침 추가. tests/browser.mjs에 기본 접힘, 다음 선수 포커스, 오류 표시를 추가했다. docs/FILE_MAP.md 갱신. node tests/check.mjs 12건, node tests/formations.mjs, node tests/browser.mjs --v2 --final 및 --pages 통과. 소스 생성·삭제·이동 없음. 실기기 미검증, 로컬 변경.

## Phase 8A · 2026-12-22
main 1fee419 기준. 작업 전 미커밋 8개 파일을 보존했다. web/js/storage.js에 v3 생성 가드와 v4 출처 저장소, web/js/backup.js에 호환 복구 추가. web/js/source-contract.js 및 tests/contracts.mjs 신규. server.mjs에서 모듈 허용, tests/check.mjs 및 tests/browser.mjs에서 검증 연결. docs/PHASE_8A.md 신규, README.md와 docs/FILE_MAP.md, DATA_FLOW.md, GAME_RULES.md, QA_REPORT.md에 실행·파일·규칙·검증 범위를 기록했다. 명령과 통과 결과는 QA_REPORT의 Phase 8A 참조. 삭제·이동 없음. 실기기 검증과 8B 프로필은 남아 있다.

## Phase 8B · 2026-12-22
선수 편집 간소화와 8A 로컬 변경을 유지했다. 신규 web/profile.html, web/css/profile.css, web/js/{assessment,profile}.js, tests/{assessment,profile}.mjs에 진단 UI·평가·검사를 구현했다. 기존 index, review, tactics, analysis HTML, studio.css, navigation.js는 진입점, storage.js·backup.js는 v5와 /3, server.mjs·pages.mjs는 경로, tests/{browser,check,contracts,final}.mjs는 회귀 검사에 맞춰 수정했다. README.md와 docs/{FILE_MAP,DATA_FLOW,GAME_RULES,QA_REPORT,DEVELOPMENT_LOG}.md 갱신. 삭제·이동 없음. QA_REPORT에 명령과 결과 기록. 다음 단계 9A는 공식 근거와 조작 숙련도다. 원격 배포 없음.

## Phase 9A · 2026-12-22
신규 web/skills.html, web/css/skills.css, web/js/{knowledge,skills}.js와 tests/{knowledge,skills}.mjs에 공식 자료 탐색, 연습 기록, 근거·브라우저 검사를 추가했다. 기존 index, review, tactics, analysis, profile HTML과 studio.css는 메뉴, storage.js 및 backup.js는 이전·복구, server.mjs와 pages.mjs는 경로, tests/{browser,check,contracts,final}.mjs는 회귀 검사를 갱신했다. README.md와 docs/{GAME_RULES,DATA_FLOW,FILE_MAP,QA_REPORT,DEVELOPMENT_LOG}.md를 갱신했다. 삭제·이동 없음. 검사 명령, 통과 및 미검증 범위는 QA_REPORT 참조. 로컬 작업이며 다음 단계는 근거 기반 추천과 전술 초안 비교다.

## Phase 9B · 2026-12-22
신규 web/coach.html, web/css/coach.css, web/js/{coach,recommend}.js, tests/{coach,recommend}.mjs에서 로컬 추천, 비교와 검수, 이력 보존을 구현했다. web/{index,profile,skills}.html, web/js/navigation.js는 진입점, storage.js·backup.js는 동시 저장과 복원, server.mjs·pages.mjs는 경로, tests/{browser,contracts,check}.mjs는 회귀 검사를 갱신했다. 동점 기대값과 화면 후보 수 오류를 고쳤다. README 및 docs/{FILE_MAP,DATA_FLOW,GAME_RULES,QA_REPORT,DEVELOPMENT_LOG}.md 갱신. 삭제·이동 없음. QA_REPORT에 명령과 결과 기록. 다음 단계는 실전 기록을 활용한 효과 비교다. 외부 AI 및 배포 보류.

## Phase 10 · 실전 검증과 성장 리포트

2026-12-22 · FILE_MAP의 Phase 10 파일을 추가·수정해 선택 경기 조건과 상황, 추천 비교, 숙련 이력을 연결했습니다. 삭제·이동 없음. node tests/check.mjs 29건, node tests/growth-unit.mjs 및 QA_REPORT의 node tests/browser.mjs 시나리오 통과. 다음 확인은 본인 기록에서 비교 가능한 표본 확보입니다.

### 2026-12-23 조작법 목록
목록의 숙련 태그를 기본 조작키로 교체. 숙련도 기록과 필터 유지. 파일 삭제·이동 없음.

## Phase 10A · 2026-12-23
기존 홈 기능을 web/dashboard.html로 분리하고 web/js/studio.js, web/css/demo.css 설명을 갱신했습니다. web/index.html은 서비스 소개로 교체했습니다. 나머지 7개 화면에는 nav.css 연결을 추가했습니다. FILE_MAP의 공통 모듈과 서버·빌드·테스트를 갱신했습니다. 파일 삭제 없음. 전술판 터치 테스트 실패 후 고정 헤더를 홈으로 제한하고 재검증했습니다.

### 2026-12-23 홈 체험 개선
이용 방법 5단계와 FAQ를 재배치하고 도구 제목 화살표만 제거했습니다. 진단을 닫으면 체험 답변을 비웁니다. 삭제·이동 없음.

### 간편 진단 팝업
홈의 간편 진단 전용 섹션을 제거하고 첫 화면 버튼과 메뉴에서 동일한 모달을 엽니다. web/index.html, web/js/landing.js, web/css/landing.css, tests/browser.mjs 수정. 파일 삭제·이동 없음.

### 2026-12-23 조작키 배치도
조작법에 전체 키보드와 반응형 목록을 적용했습니다. 입력 순서와 조건은 원문을 유지하고 연습 데이터는 변경하지 않습니다. tests/skills.mjs와 tests/browser.mjs에 배치 검사를 추가했습니다. 삭제·이동 없음.

### 2026-12-23 조작법 분류와 패치 안내
키보드 분류와 패치 탐색 개편. 연습 입력·이력 영역을 제거하고 web/index.html과 web/js/coach.js의 관련 안내를 정정했습니다. tests/browser.mjs의 화면 검사 갱신. 기존 DB와 백업 형식 그대로, 파일 삭제·이동 없음.

### 조작법 상세 간소화
검색과 분류를 좁게 배치하고 연습 제안 영역과 전용 렌더링 코드를 제거했습니다. 조작 조건, 출처, 패치 링크 및 기존 데이터는 유지합니다. 파일 삭제·이동 없음.

조작법 상단의 맞춤 추천 링크만 제거했습니다. 공통 메뉴의 전술 추천은 유지합니다.
조작법 상단의 패치 바로가기를 제거하고 하단 섹션과 기술별 링크는 유지합니다.

web/css/skills.css — 전체 기술 선택 상자에 별도 화살표 공간과 검색창 간격을 적용했습니다.

조작법 상세 카드와 사용법 보기 링크를 제거했습니다. web/skills.html, web/css/skills.css, web/js/skills.js, web/js/keymap.js 및 tests/skills.mjs, tests/browser.mjs를 갱신했습니다. 키 강조와 별도 패치 목록은 유지합니다.

### 2026-12-23 키보드 개인기 등급
기존 9종에 키보드 도감용 드래그 백과 네이마르 레인보우 추가. tests/skills.mjs에서 1~6성, 드로그백 별칭, 키 강조와 이전 백업 검증. 기본 33건 및 --skills 통과. 파일 삭제·이동 없음.

### 2026-12-23 추천 fit-2와 표시 오류 수정
진단 영역 제목이 배경색과 겹치던 문제와 빈 과제에서 기록 지우기 버튼이 보이던 문제를 수정했습니다. 추천에서 숙련도를 제외하고 이전 추천은 당시 산식으로 검증합니다. web/index.html, web/coach.html, web/review.html과 README.md의 안내를 실제 동작에 맞췄습니다. tests/recommend.mjs와 tests/browser.mjs 보강. 파일 삭제·이동 없음.

### 2026-12-23 공개본 안내 줄 제거
pages.mjs에서 공개본 헤더 아래에 넣던 웹 미리보기 안내 줄을 제거했습니다. 저장 위치 안내는 홈 FAQ에 유지합니다. 파일 삭제·이동 없음.

### 2026-12-23 글꼴·공유 정보·공통 메뉴 정리
글꼴은 화면에 쓰인 글자가 든 파일만 받습니다. 모든 화면에 설명과 공유 정보, 아이콘을 추가하고 공개본에는 pages.mjs가 대표 주소를 넣습니다. 스크립트 실행 전에 보이던 옛 메뉴를 현재 메뉴로 바꿨습니다. demo.css와 studio.css에서 쓰지 않는 이전 홈·로고·메뉴 아이콘 규칙을 제거했습니다. 이 중 .play 규칙 때문에 경기 복기의 구간 재생 버튼이 제자리에 보이지 않던 문제도 해결됐습니다. 추가: web/css/fonts.css, web/icon.svg, 분할 글꼴 92개, tests/head.mjs. 삭제: web/fonts/PretendardVariable.woff2, git 제외 폴더 pages-dist의 옛 산출물.

### 2026-12-23 인수인계 문서
docs/HANDOFF.md를 추가하고 README.md에서 연결했습니다. 코드 변경, 파일 삭제·이동 없음.


### 2026-12-23 키보드 개인기 95개 검증

신규 web/js/keyboard-tricks.js로 도감 확장. server.mjs, web/skills.html, web/js/skills.js, web/js/keymap.js에 모듈 경로와 탐색·키 표시 반영. tests/skills.mjs, tests/check.mjs, tests/knowledge.mjs, tests/browser.mjs로 회귀 검사 확대. README.md와 docs의 FILE_MAP, DATA_FLOW, GAME_RULES, QA_REPORT, DEVELOPMENT_LOG 갱신. 기존 소스 삭제·이동 없음. Node 12종 및 로컬 Chrome·Pages 검사 통과. 세부 명령과 미실행 원본 OCR 5종은 QA_REPORT.md 참고. 사용자 확인 전 커밋·푸시·게시 보류.


### 2026-12-23 장치별 조작도와 개인기 등급 선택

web/skills.html, web/css/skills.css, web/js/{skills,keymap,keyboard-tricks}.js 변경. 패드 조작도와 두 장치의 등급 선택 도입. tests/{skills,knowledge,browser}.mjs와 README, 파일 지도·흐름·게임 규칙·검증 기록 갱신. 기존 저장 계약 및 추천 판본 변경 없음. 소스 삭제·이동 없음. 원격 작업 없음.


### 2026-12-23 조작법 화면 간소화

조작법 하단 패치별 변경점과 그 안의 이동 링크를 제거했다. 개인기 공식 조작표 링크는 유지했다. README와 화면 검사도 갱신했다. 파일 삭제·이동 및 게시 없음.


### 2026-12-23 일반 조작과 개인기 배치 통일

조작법 두 탭의 선택 상자와 목록을 통일했다. 공식 링크와 방향 기준은 개인기 목록 아래에 두었다. 파일 삭제·이동 및 게시 없음.


### 2026-12-23 FC INSIGHT 패드 조작도

첨부 패드를 참고해 비대칭 스틱, 십자키, 그립 질감, FI 로고 및 색상 버튼을 SVG로 구현했다. 소스 파일 삭제·이동, 커밋·게시 없음.

### 2026-12-25 공유 이미지
링크 공유 이미지를 추가했습니다. 홈의 로고, 문구, 4-2-3-1 예시 배치를 사용하며 경기 영상과 선수 정보는 넣지 않았습니다. .gitignore에 web/share.png 예외를 추가하고 pages.mjs와 tests/head.mjs를 수정했습니다. 파일 삭제·이동 없음.

### 2026-12-25 스쿼드 편집창
내 전술의 선발 배치를 스쿼드로 바꾸고 오른쪽 선수 편집 영역을 전술판 위 편집창으로 옮겼습니다. 참여도·지시·강화·훈련 입력은 편집창 안에 유지합니다. LCM·RCM 줄의 양 끝이 LAM·RAM으로 표시되던 문제를 LM·RM으로 고치고, 그 줄의 가운데는 CM, 위 줄의 양 끝은 LAM·RAM으로 맞췄습니다. 포지션을 직접 고르면 해당 자리로 이동하거나 맡은 선수와 교환하며, 개인 지시 메모는 지우지 않습니다. web/{tactics,dashboard,index}.html, web/js/{tactics,formation,ocr,studio}.js, web/css/tactics.css, tests/{formations,browser}.mjs 수정. 파일 삭제·이동 없음.

### 2026-12-25 평면형 전술판
내 전술의 전술판을 홈과 같은 디자인으로 바꿨습니다. 끌어 옮기기 정확도와 가독성을 위해 기울이지 않았습니다. 전술판에는 포지션만 표시하고 선수 이름은 편집창, 마우스 도움말, 화면 낭독용 이름으로 확인합니다. web/tactics.html, web/js/tactics.js, web/css/{tactics,studio}.css, tests/browser.mjs 수정. 저장 형식 변경과 파일 삭제·이동 없음.

### 2026-12-25 강화 단계와 편집창 여백
강화 단계 숫자 입력을 미확인·+1~+13 선택으로 바꾸고 선수 편집창의 폭(340→420px), 안쪽 여백, 항목 간격을 넓혔습니다. web/tactics.html, web/js/{rules,lineup,tactics}.js, web/css/tactics.css, tests/{rules,browser}.mjs 수정.

### 2026-12-25 팀 전술 막대
팀 전술 글 입력을 게임 화면과 같은 눈금 막대로 바꾸고 기존 글 칸은 「글로 직접 입력」 안에 유지했습니다. 수비 스타일·빌드업 플레이·기회 만들기는 선택 목록입니다. web/js/{team-tactics,tactics,combined}.js, web/tactics.html, web/css/tactics.css, server.mjs, tests/{team,browser,check}.mjs 수정·추가.

### 2026-12-25 전술판 이름 표시
이름을 입력해도 추가됐는지 알 수 없다는 의견에 따라, 입력한 선수 이름을 원 아래에 다시 표시하고 편집창에 「추가됨 (n/11명)」 또는 「저장된 이름」 안내를 넣었습니다. 이름이 없는 선수는 포지션만 보입니다. web/tactics.html, web/js/tactics.js, web/css/tactics.css, tests/browser.mjs 수정. 저장 형식 변경 없음.

### 2026-12-25 포지션과 이름 간격
원과 이름 사이를 PC 13px, 휴대폰 12px로 넓히고 이름에 안쪽 여백과 어두운 배경을 넣었습니다. 위아래 선수와 겹치지 않도록 전술판 높이를 PC 664~760px, 휴대폰 546px로 늘렸습니다. web/css/tactics.css, web/js/tactics.js 수정.

### 2026-12-26 플레이 진단 개편
18개 펼침 목록을 5칸 막대로 바꾸고 플레이 스타일과 여섯 영역을 한 단계씩 보여 줍니다. 결과를 육각형 그래프로 바꾸고 내부 용어를 쉬운 말로 고쳤습니다. 숨긴 단계의 필수 항목이 비면 저장할 때 그 단계를 엽니다. web/profile.html, web/js/profile.js, web/css/profile.css, tests/{profile,coach,browser}.mjs 수정.

### 2026-12-26 구단가치 콤마와 새 화폐 단위
플레이 진단의 구단가치에 콤마를 자동으로 넣고 아래에 「1억 2,000만 BP」처럼 읽는 금액을 보여 줍니다. 「1억」처럼 글자가 섞이면 다른 금액으로 바꾸지 않고 안내합니다. web/profile.html, web/js/profile.js, web/css/profile.css, tests/profile.mjs 수정.

### 2026-12-26 진단의 주 포메이션
사용자 요청으로 사용 전술 연결을 주로 쓰는 포메이션으로 바꾸고 보유 선수·개인기 활용·조작 설정 칸을 제거했습니다. 맞춤 추천은 선수가 아니라 플레이 성향을 기준으로 합니다. 화면 id를 formation으로 두면 studio.css의 전술판 스타일이 적용돼 선택칸이 화면 밖으로 떠서 mainFormation으로 정했습니다.

### 2026-12-26 구단가치 입력칸 정리
이름을 「구단가치 (BP)」로 바꾸고 숫자만 넣으면 콤마가 자동으로 들어간다고 안내합니다. 비워 두어도 저장됩니다. 숫자 키패드가 뜨도록 type=tel로 바꿨습니다. 글자 조합 중에 값을 바꾸면 숫자가 중복되는 것을 모의 입력으로 확인해, 조합이 끝난 뒤에만 콤마를 넣습니다.

### 2026-12-28 전술 분석 예시
사용자가 준 문서를 바탕으로 예시 페이지와 홈 카드, 플레이 코칭 메뉴 항목을 추가했습니다. 연습 기록 입력은 이전에 뺀 기능이라 5경기 기록표 대신 확인할 것 3가지로 바꾸고 경기 복기로 연결했습니다. 마지막 버튼은 플레이 진단으로 연결하고 선수 입력은 되살리지 않았습니다. 영상은 공개하지 않습니다.

### 2026-12-28 메뉴 정리 1단계
플레이 코칭 5→3(맞춤 전술 찾기, 내 전술, 조작법), 경기 분석 5→2(경기 기록, 분석 리포트)로 줄였습니다. 기능은 지우지 않고 탭으로 묶었습니다. 전술 분석 예시는 홈 카드와 진단 전 추천 화면에서 엽니다. 2단계(누적 분석과 성장 리포트의 겹치는 집계 통합, 기록 모드 기본값 때문에 성장 리포트가 비어 보이는 문제)는 아직 하지 않았습니다.

### 2026-12-28 분석 리포트 통합 (메뉴 정리 2단계)
누적 분석과 성장 리포트에 나뉘어 있던 승률·평균·전후 비교를 분석 리포트 하나로 합쳤습니다. 기본값인 「분류 안 함」으로 저장한 경기가 성장 리포트에서 빠지던 문제를 고쳤습니다. 비교 방법이 다른 두 전후 비교는 결과를 섞지 않고 선택 상자로 나눴습니다. 상황 기록은 경기 기록 화면으로 옮겼습니다.
