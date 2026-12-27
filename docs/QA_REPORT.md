# FC INSIGHT 2.0 · Phase 4 개인용 QA

Windows 로컬 Node, Chrome 임시 프로필에서 시안 MP4와 테스트 기록으로 검증했다. 기존 개인 데이터나 다른 프로젝트에는 접속하지 않았다. tests/browser.mjs는 자체 임시 프로필을 생성한다. --final은 해당 테스트 프로필의 IndexedDB를 초기화하는 단계가 있으므로 개인 Chrome에 연결하도록 바꾸지 않는다.

|명령|결과|
|---|---|
|node tests/rules.mjs|통과. 강화 경계, 훈련 합계, 미확인 및 가상 코드 격리|
|node tests/check.mjs|12건 통과. 정적 경로와 영상 범위, 쓰기 요청 차단|
|node tests/browser.mjs --v2 --final|통과. v2 이전, 전체 회귀, 복구 및 실패 처리|
|node tests/browser.mjs|통과. v1 예시 이전 및 기존 흐름|

## 검증별 결과

- 경기 복기: MP4 선택, 범위 초과 거부, 구간 자동 정지, 관찰·과제 저장, 다른 영상 구분, 재연결, 수정·삭제, 0:0 무영상 기록과 충돌 차단.
- 전술: 11명·GK 검사, 배치 교환, 포지션 변경과 지시 해제, 훈련 한도, 전술 두 버전과 과거 경기 고정. 실제 미검증 개인전술 코드는 추가하지 않았다.
- 복구: 영상 장면 포함 구조 검사, JSON 직렬화 왕복, 중복 무시, 충돌 시 부분 추가 롤백, 잘못된 참조·깨진 JSON 거부, 빈 테스트 DB에 파일 입력으로 전술 2개와 연결 경기 1개 복구. 브라우저 다운로드 파일의 실제 디스크 저장은 미검증.
- 오류: IndexedDB 열기 거부를 모의하여 입력 잔존 및 재시도 성공 확인. 실제 디스크 고갈은 미검증.
- 반응형: 홈·복기·전술의 320/390/720/768/1024/1440/1920 CSS px, 총 21개 조합의 문서 가로 넘침 없음. 홈 메뉴와 복구 영역도 펼쳐 확인. 720px는 좁은 뷰포트 검사이며 실제 200% 브라우저 확대는 미검증.
- 접근성: Tab과 Enter로 홈 메뉴 진입, Escape로 포커스 복귀와 대화창 닫기, 입력 이름 존재 여부, 모션 감소 설정 확인. 화면 낭독기·전체 색 대비·실제 모바일 터치 및 WCAG 전체 충족 여부는 미검증.
- 사용자 검수 권장: 본인 영상 코덱 및 장시간 재생, 니코 포지션 수정부터 실점 장면 재생과 과제 재조회까지 도움 없이 수행하는 시간·오류, Windows 실행기 직접 실행. 자동 검사로 사용성 평가를 대체하지 않는다.


## Phase 5
node tests/stats.mjs, node tests/rules.mjs, node tests/check.mjs(12건), node tests/browser.mjs --analysis 및 node tests/browser.mjs --v2 --final --analysis 통과.
- 합성 경계값으로 점수 누락·0:0·패배·무표본·달성률 분모·감소량을 검사했다.
- 임시 Chrome 프로필의 IndexedDB에 두 전술 버전과 경기 기록을 저장했다. 점수 없는 버전의 차이 미표시, 승리와 과제 미달성 분리, 전후 승률 변화량, 잘못된 판정 거부, 과제 포함 JSON 복구와 재조회, 분석 화면 320·390·768·1024·1440·1920px 문서 폭 검사를 통과했다.
- Phase 1~4 회귀 검사 통과. 실제 사용자 기록, 실기기, 대규모 경기 데이터 성능은 미검증이다.


## Phase 6
node tests/stats.mjs, node tests/rules.mjs, node tests/check.mjs(12건), node tests/browser.mjs --v2 --final --analysis --ocr 통과. 임시 Chrome에서 Canvas로 만든 문자 이미지에 실제 Windows 한국어 OCR을 실행했다. 390px 결과 화면의 점수 3-1을 3-2로 수정하고 오른쪽 팀을 지정해 2득점 3실점 반영을 확인했다. 1440px 전술 화면의 선수명 니코, 수비전술 압박, 강화 9 후보를 확인하고 전방 압박으로 고쳐 반영했다. 검수 전 입력 유지, 팀 미지정 차단, 선수 전환과 캡처 제거, 중복·시계 후보 처리, 출처 누락과 잘못된 PNG 거부를 확인했다.

초기 숫자 단독 3 : 1 이미지는 빈 결과였다. 실제 게임 UI 캡처·전체 선발 자동 매칭·인식률·다른 PC·대용량 성능은 검증하지 않았다. 화면의 미확인 값을 자동 보정하지 않는다.


## Phase 6-2 · 영역 판독
node tests/rules.mjs, node tests/stats.mjs, node tests/check.mjs(12건), node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. Windows OCR로 실제 sample-1.jpg와 sample-2.jpg에서 점수 후보가 없는 것을 확인했다. 합성 어두운 1600×480 이미지에서 오른쪽 800×480만 반전 판독하여 3-1을 확인했고 초기화 후 입력이 비어 있었다. 합성 경기 결과·선수명·전술·강화, 기존 회귀 검사를 통과했다. 실제 게임 결과·전술표·스쿼드 판독 성공률은 측정하지 않았다.


## Phase 6-3
Windows OCR 합성 11행에서 10행 연결, 5C2 오인식 1행 보류. Player 철자도 PIayer로 읽혀 이름 검수가 필요했다. 정정 후 11명 반영, 저장 및 390px 재조회 성공. 실제 게임 전술표의 문자 정확도와 자유 배치 이미지 좌표 판독은 미검증.


## Phase 6-4
합성 11행 Windows OCR에서 원본 대조 11개, 자동 연결 10개, 5C2 1개 보류. PIayer 철자 혼동 유지. 수비전술 대조 및 선발 제외, 초기화, 정정 후 저장·390px 재조회 통과. 실제 경기 장면 2개는 점수 오탐 없음. 실제 스쿼드·개인전술·팀전술 캡처가 지정되지 않아 문자 정확도 및 배치별 분리율 미측정.


## Phase 6-4 · 실제 캡처 검증
첨부 5장 기준 격리 Chrome과 Windows OCR. 배치도는 일반 대조 영역 13개이며 인원수가 아니다. 선발 포지션 10/11(LB 누락), 강화 11/11, 이름은 띄어쓰기 제외 윌→월, 첼→셀 오독. 팀 막대 5·4·6·6·2·2 모두 일치, 기회 만들기 문자열 보류. 우측 AR·DP·IN·SR2 일치, 설명 2개 오독. 점수 6/6 일치. 다른 배율·화면 구성의 정확도, pitch 전체 선수별 지시와 참여도는 미검증.


## Phase 6-5 · 선발 통합 등록
FC_TEST_IMAGES를 앞 단계와 같은 순서로 지정하고 node tests/browser.mjs --combined 실행. 390px 네 장 역순 입력과 1440px 두 장 입력 통과. 필드 10명 중 이름표 9명 자동 연결, 1명 보류. 공격 10개·수비 7개, 코드 10개 판독. RDM 겹친 배지 1개와 GK·보이지 않는 값은 보류했다. 누락 LB와 대상 칸, 이름 두 건 및 첫 연결을 수동 보정한 시나리오로 중복 차단, 취소, 반영, IndexedDB 저장과 11명 재조회, 재판독 교정 후보 및 초기화를 확인했다. 첨부 캡처에서 획 표본을 추출하고 같은 자료로 회귀 검사했으므로 독립 표본 정확도는 미측정이다. 다른 판형·색상·글꼴·코드와 참여도 2의 실제 선수 사례는 미검증이다.


## Phase 6-6 · 자동 판독 안정화
실제 첨부 5장 회귀 통과. 네 장 통합에서 9명 연결, 1명 보류, 공격 10개·수비 7개·개인 지시 10개 판독을 유지했다. LB와 이름 오독은 기존처럼 검수했다. 두 장 재판독에서 저장된 교정 제안과 이력 삭제를 확인했다.

첨부 두 장에 가장자리 여백을 추가하고 각각 75·125·150·200%로 조절했다. 8개 조건에서 필드 선수 10개 영역 또는 선발 33개 셀을 검출했다. 문자별 정확도 시험은 아니다. 포지션 입력 기반 4-2-3-1, 4-3-3, 3-5-2 배치와 중첩 연결을 단위 검사하고 4-3-3 대상 칸을 Chrome에서 확인했다. 합성 문자열 IN1·CF1·CC1·PF1·DF1은 비교용 글꼴과 동일한 합성 환경에서 5개 후보를 얻었다. 게임 내 코드 지원 여부, 새 포메이션 원본, 다른 글꼴·압축 상태는 미검증이다.


## Phase 6-7 · 경기 목록과 개인 통계
실제 첨부 5번 경기 목록의 점수 6개와 결과 패·무·패·몰수승·무·패 일치. 문구 4건은 직접 판독하고 나머지 2건은 같은 목록의 글자 모양으로 보완했다. 임시 Chrome 프로필에서 왼쪽 팀 기준 1승 2무 3패, 승률 16.67%, 득실 표본 5경기, 평균 득점 1.6·실점 2.6을 확인했다. 잘못된 팀 방향, 같은 행 재등록, 없는 전술 버전과 혼합 시 롤백, 전술 연결, 동일 백업 재복구 및 삭제 후 분석 자동 갱신을 검사했다.

상세 화면은 실제 첨부가 없어 합성 비교표에서 Windows OCR로 48%, 0회, 0회, 83%를 판독했다. 이 값은 테스트용이다. 양쪽 열, 중복 라벨, 결측, 유효 슈팅 상한은 단위 검사했다. 다른 목록 판형, 실제 상세 캡처, 일반 승과 몰수패의 실화면 판독은 미검증이다.


## Phase 6-8 · 상세 통계 및 비교
FC_DETAILS에 첨부 순서대로 원본 PNG 5개 경로를 JSON 배열로 설정하고 node tests/browser.mjs --details 실행. 격리 Chrome 입력 화면에서 양쪽 12항목 총 120/120 일치. 가린 칸과 0 구분, 충돌 및 모호한 숫자 제외, 전술 평균, 두 경기 차이, 백업, 320·390·768·1440px 통과. 첫 세 장에서 글자 모양을 추출하고 다섯 장으로 개발 중 확인했으므로 독립 정확도 평가가 아니다. 다른 배율·압축·행 순서는 미검증.


## Phase 6-9 · 경기 상세 일괄 등록
격리 Chrome에서 FC_TEST_IMAGES와 FC_DETAILS에 각각 기존 목록 포함 5장 및 상세 원본 5장 경로 JSON 배열을 설정하고 node tests/browser.mjs --batch 실행. 점수 5/5 일치, 3건 연결·2건 단독, 6번째 동일 이미지 제외, 같은 점수 후보 복수 시 보류, 방향 변경, 5건 저장, 다른 origin으로 동일 상세 재등록 거부, 백업 검증 및 390·1440px 가로 넘침 검사 통과. 다른 표 형식과 재압축 이미지의 판독률은 미검증.


## GitHub Pages 미리보기
node tests/browser.mjs --pages로 /fc-insight-2/ 아래 네 화면을 390·1440px 임시 Chrome에서 로드하고 가로 넘침, 리소스 오류, 홈 예시 전환을 검사했다. 실제 개인 기록은 사용하지 않았다.


## Phase 6-10 · 경기 시각화 및 전술 비교
격리 Chrome에서 5장 120값, 두 버전의 평균과 설정 차이, 비교 보류, +100%p 및 미연결 범위 확인. Pages 빌드 4화면 390·1440, 저장 분석 320·390·768·1440 통과. 실제 사용자 브라우저 기록은 열거나 변경하지 않았다.

## Phase 7-2 · 전술 분석실
임시 Chrome에서 공개 빌드 네 페이지 320·390·768·1024·1440·1920px 가로 넘침, 빈 홈 및 저장 홈, 11명, 승무패, 리포트 링크, 모션 감소와 일반 진입 애니메이션 검사 통과. 초기 리포트 이름 충돌을 수정하고 키보드 테스트를 실제 메뉴 순서로 갱신했다. 실제 모바일 기기와 체감 피로도는 미검증.


## 모바일 메뉴와 포메이션
Chrome 로컬 키보드 메뉴 열기·Escape·포커스 복귀, 백업·복원 및 기존 전술 연결, 7×7 배치 전환 통과. Pages용 로컬 빌드에서 320·390·768·1024·1440·1920px 화면 검사. 실제 스마트폰은 미검증.

## 전술판 직접 이동
web/tactics.html, web/js/tactics.js, web/css/tactics.css 직접 배치와 입력 정리. tests/browser.mjs 및 tests/final.mjs를 갱신해 숨김 필드를 제외한 레이블, 빈칸 이동·밖에서 취소·방향키·교환·버전 복원을 검사했다. README, FILE_MAP, DATA_FLOW 및 검증 문서 갱신. 신규·이동·삭제 파일 없음. node tests/check.mjs 12건, tests/formations.mjs 49건, Chrome --v2 --final --analysis --region --ocr 통과. 실기기 터치는 미검증.

## 직접 배치
node tests/check.mjs 12건, node tests/formations.mjs 프리셋 전환 49건·이동 대상 2695건 통과. node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. Chrome에서 RAM→CAM, LAM과 RAM 교환, 버전 저장과 과거 연결 확인. 실기기 터치 미검증.

## 모바일 전술판 터치
Chrome 터치 에뮬레이션 320·390·768px에서 카드 위 스크롤, 길게 누른 후 스크롤 고정, 취소, RAM→CAM 이동 및 LAM과 교환 통과. 실제 Android와 iOS 기기 미검증.

## Phase 8A · 2026-12-22
- 변경 전 node tests/check.mjs 12건, 변경 후 13건 통과. node tests/rules.mjs, node tests/stats.mjs, node tests/formations.mjs 전후 통과(전환 49, 이동 대상 2695).
- node tests/browser.mjs --contracts N (N은 0, 1, 2, 3으로 각각 실행) 통과. 비어 있는 임시 프로필만 허용. 이전 과제, 경기 내용과 버전 연결, 고유 인덱스 조회, 출처 인덱스, /1 병합, /2 왕복, 중복·상태 위조·잘못된 날짜·위험 URL·태그 거부, 서로 다른 저장소 사이의 충돌 롤백 확인.
- node tests/browser.mjs --v2 --final --analysis --region --ocr 전후 통과. 복구·오류·키보드·전술·분석과 Windows 합성 OCR 확인. 실제 경기 판독 정확도 측정은 제외.
- node pages.mjs 새폴더 후 FC_PAGES_DIR을 해당 폴더로 지정하고 node tests/browser.mjs --pages 통과. 로컬 하위 경로 네 화면 390·1440, 반응형 320~1920, 터치 에뮬레이션 320·390·768. 실제 모바일 기기, 스크린리더, 운영 배포, 개인 DB는 미검증.

## Phase 8B · 2026-12-22
- node tests/assessment.mjs 및 node tests/check.mjs 통과. 73개 합계, 등급 경계, 81개 티어 조합, 서버 17개 검사.
- node tests/browser.mjs --contracts N (0~4 각각), --profile 통과. 임시 Chrome에서 v4 출처 보존, 장치 전환, 미응답과 0점, 20자리 BP, 강제 저장 실패와 재시도, 이력 재조회, /3 복원, 위조 점수 및 전술 참조 차단 확인.
- node tests/rules.mjs, node tests/stats.mjs, node tests/formations.mjs 통과. node tests/browser.mjs --v2 --final --analysis --region --ocr는 기존 메뉴 5개 고정 검사에서 실패한 후 6개 링크 및 키보드 순서로 수정해 통과.
- node pages.mjs 새폴더 후 FC_PAGES_DIR 지정 및 node tests/browser.mjs --pages 통과. 5개 화면 320~1920px, 390·1440 진단 캡처 확인. 실제 모바일 기기, 스크린리더, 자기진단과 실전 성과 상관성은 미검증.

## Phase 9A · 2026-12-22
- node tests/knowledge.mjs, node tests/check.mjs 통과. 기술 26개, 변경점 4개, 출처 6건 연결 검사, 서버 21건. 공식 원문은 별도 대조했다.
- node tests/browser.mjs --contracts N (0~5 각각), --skills, --profile 통과. 임시 프로필에서 장치 분리, 진단 참조, 초안 유지, 0회와 미입력, 성공 초과 차단, XSS 텍스트 출력, 재조회, 근거 링크, /4 JSON 왕복·병합 및 변조 차단 확인.
- node tests/rules.mjs, node tests/stats.mjs, node tests/assessment.mjs, node tests/formations.mjs와 node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. 키보드, 복구, OCR, 분석과 전술 편집 포함.
- node pages.mjs 새폴더, FC_PAGES_DIR 지정 후 node tests/browser.mjs --pages 통과. 로컬 하위 경로 6개 화면 320~1920px 검사, 390·1440 캡처 검토. 실게임 조작·게임패드 하드웨어·실제 모바일 및 스크린리더 미검증.

## Phase 9B · 2026-12-22
- 최초 측면 단일 태그에서 recover와 wide 모두 1점이었다. ID 순을 확인하는 동점 검사와 측면+크로스 단독 우위 검사를 분리했다. 전체 후보 5개를 노출하던 화면은 정렬 후 3개로 제한했다. node tests/recommend.mjs 통과.
- node tests/browser.mjs --coach 통과. 임시 Chrome에서 진단·연습 작성, 상위 link/narrow/cover 순서, 취소 전후 백업 동일성, 빈 배치 v1 생성, 경기 연결, 11명 비교, 수정 후 재검수, v2 생성과 parentId, v1·기존 경기 전체 필드 보존, 새 경기 v2 연결, 320px 이력 재조회 확인. 중복 추천 ID로 쓰기 실패 시 롤백, /5 동일 백업 병합과 점수 변조 거부 확인.
- node tests/check.mjs 25건 및 rules, stats, assessment, knowledge, formations 단위 검사 통과. node tests/browser.mjs --contracts N (0~6 각각), --profile, --skills, --v2 --final --analysis --region --ocr 통과.
- node pages.mjs 새폴더 및 FC_PAGES_DIR 지정 후 node tests/browser.mjs --pages 통과. 로컬 정적 7개 화면, 320~1920px, 터치 에뮬레이션 포함. 실제 모바일·스크린리더·실전 효과·원격 배포 미검증.

## Phase 10 · 실전 검증과 성장 리포트

격리 Chrome에서 --growth, --contracts 0~7, --profile, --skills, --coach, --v2 --final --analysis --region --ocr 및 로컬 --pages 통과. 성장 페이지 390·1440px와 저장 후 320px 확인. 동일 백업 재병합, 기존 버전 보존 확인. 개인 DB와 원격 Pages는 미검증.

## Phase 10A · 2026-12-23
node tests/check.mjs 33건, node tests/browser.mjs --v2 --final --analysis --region --ocr 통과. node pages.mjs 새 경로와 node tests/browser.mjs --pages로 로컬 정적 빌드 9화면, 390/1440 홈 상호작용, 320~1920 가로 넘침, 320/390/768 터치 회귀 확인. 격리 Chrome만 사용했으며 실기기·원격 게시 미검증.

### 2026-12-23 홈 체험 개선
임시 Chrome에서 320·390·1440px 이용 방법/진단/FAQ 너비 검사, 390·1440px 진단 결과 및 초기화, FAQ 열기 확인.

### 간편 진단 팝업
320·390·1440px에서 전용 섹션 부재, 모달 표시, #try 재진입, Escape 종료와 시작 버튼 포커스 복귀를 확인했습니다.

### 2026-12-23 조작키 배치도
node tests/check.mjs 33건과 격리 Chrome --skills 통과. S 및 Z+S, 방향 없이 E, 패드 전환과 기록 보존 검사. 로컬 Pages 빌드 390·1440 화면 확인.

### 2026-12-23 조작법 분류와 패치 안내
33개 기본 검사, --skills, --growth 통과. 일반 조작 17건, 개인기 9건, 패치 연결, 과거 연습 기록 백업 및 추천 회귀 검증. 로컬 Pages 390/1440px 화면 확인.


### 2026-12-23 추천 fit-2와 표시 오류 수정
프로젝트 복사본과 임시 포트에서 실행. node tests/check.mjs 33건과 assessment, knowledge, recommend, formations, rules, stats, growth-unit 통과. 격리 Chrome --v2 --final --analysis --region --ocr, --profile, --growth, --skills, --coach, --contracts 0·3·7 통과. 로컬 Pages 빌드 9화면 390·1440 및 320~1920 통과.
수정 전 코드로 만든 추천 1,995건이 새 검증을 통과하고, 가상의 새 패치를 추가한 뒤에도 유효함을 확인했습니다. 진단 제목과 빈 과제 버튼은 390·1440 화면으로 확인했습니다. 실제 캡처가 필요한 --matches, --details, --batch, --combined, --captures와 실기기, 원격 게시는 미검증입니다.

### 2026-12-23 글꼴·공유 정보·공통 메뉴 정리
글꼴 92개는 GitHub 원본 해시와 일치합니다. 화면별 글꼴 전송량은 2,009KB에서 203~431KB로 줄었습니다(390·1440px, 기록 없는 상태). 글꼴 교체 전 9화면 390·850·1000·1440px와 모바일 메뉴 45장이 수정 전과 픽셀 단위로 같았습니다. node tests/check.mjs 37건, head와 단위 검사 7종, 격리 Chrome --v2 --final --analysis --region --ocr, --growth, --skills, --profile, --contracts 0·7, 로컬 --pages 통과. 실기기는 미검증입니다.


### 2026-12-23 키보드 개인기 95개 검증

Node 검사 12종 통과(check 38건, head, knowledge, assessment, recommend, formations, rules, stats, growth-unit, lineup, sections, stability). 공식표 91행의 등급과 정규화한 키·화살표 순서 대조에서 차이 없음. 유지 시간과 방향 설명 자체는 자동 비교 대상에서 제외했다. 95개 ID 중복 없음. Chrome 390px에서 전 항목 선택·표시 및 1~6성 4·17·22·18·33·1건 확인. 1440px 목록, 일반 조작 17개, 게임패드 전환, 백업 호환 통과.

격리된 로컬 복사본의 테스트 포트만 5297로 변경했다. tests/browser.mjs 기본, --v2 --final --analysis --region --ocr, --profile, --skills, --coach, --growth, --contracts 0~7 각각 통과. 합성 OCR과 영상 오인식 방지 포함. 원본 10장 중 9장 부재로 --captures, --combined, --matches, --details, --batch 미실행. 사용자 DB에 연결하지 않았다.

원본에서 node pages.mjs pages-dist/qa-1798005015957/public 실행. --pages에서 9페이지 × 390·1440px, 터치 320·390·768px, 리포트 320~1920px 통과. --sections의 홈·진단·FAQ도 320·390·1440px 통과. 공개 폴더 165개 파일(HTML 9, CSS 13, JS 47, SVG 2, 글꼴 92, 라이선스 1, .nojekyll 1). 개인기 모듈 해시 동일. 영상·서버 코드·환경 파일 없음. JS·HTML의 로컬 주소, 미디어 경로, 주요 비밀 키 표식 검색 결과 없음. 원격 게시 미실행.


### 2026-12-23 장치별 조작도와 개인기 등급 선택

node tests/check.mjs 38건, head, knowledge, browser.mjs --skills 통과. 390px에서 두 장치 각 95개를 순회해 선택·입력 문구 존재·조작도 강조 존재·가로 넘침 검사. 1440px에서 2성 및 패치 탐색 확인. 로컬 공개 빌드에서 9페이지 390·1440px 통과. 각 장치의 95개 입력을 게임에서 직접 수행하는 검증은 미실행.


### 2026-12-23 조작법 화면 간소화

패치 선택기 제거 후 check 38건, head, knowledge, 격리 Chrome --skills(390·1440px) 통과. 공식 조작표 링크, 기존 숙련도 백업 및 장치별 개인기 확인.


### 2026-12-23 일반 조작과 개인기 배치 통일

격리 Chrome --skills, check 38건, knowledge 및 head 통과. 390·1440px 키보드 탭 전환 시 조작도·검색·선택 상자·첫 기술의 좌표와 폭 일치. 390px 패드의 조작도·검색·첫 기술 상단 위치 일치.


### 2026-12-23 FC INSIGHT 패드 조작도

check 38건, knowledge, head, Chrome --skills 통과. 320·390·1440px에서 볼 저글링 LT·RB 표시를 캡처하고 문서 폭 초과 없음 확인. 물리 패드 입력 검사는 제외.

### 2026-12-25 공유 이미지
프로젝트 복사본과 임시 포트에서 실행. node tests/check.mjs, head와 단위 검사 7종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 공개본 9개 화면의 이미지 주소와 크기 1200×630을 확인했습니다. 카카오톡 등 실제 서비스의 미리보기는 미검증입니다.

### 2026-12-25 스쿼드 편집창
프로젝트 복사본과 임시 포트에서 실행. node tests/check.mjs, head, 단위 검사 7종(포지션 직접 선택 2,156건 포함), 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 320·390·820·1024·1440px에서 편집창이 선택한 선수를 가리지 않고 가로 넘침이 없음을 확인했습니다. 실제 휴대폰과 화면 자판은 미검증입니다.

### 2026-12-25 평면형 전술판
프로젝트 복사본과 임시 포트에서 실행. node tests/check.mjs, head, 단위 검사 7종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages(터치 이동 포함) 통과. 320·390·820·1024·1440px에서 선수 겹침과 전술판 이탈 0건, 원 크기 44px 이상을 확인했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-25 강화 단계와 편집창 여백
프로젝트 복사본에서 check, head, 단위 검사 7종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 320·390·820·1024·1440px 편집창 화면과 예전 범위 밖 값(20)의 표시·저장 차단을 확인했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-25 팀 전술 막대
프로젝트 복사본에서 check(39건), head, 단위 검사 8종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 320·390·820·1024·1440px에서 막대 누르기·끌기, 가로 넘침 없음, 예전 메모 유지와 저장 후 재표시, 수비 스타일 5개 선택과 목록 밖 이름 직접 입력을 확인했습니다. 실제 휴대폰과 실제 팀 전술 캡처 판독은 미검증입니다.

### 2026-12-25 전술판 이름 표시
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 320·390·820·1024·1440px에서 긴 이름을 포함한 11명의 이름·원 겹침과 전술판 이탈 0건을 확인했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-25 포지션과 이름 간격
전체 검사를 다시 통과했습니다. 다섯 화면 폭에서 겹침과 이탈 0건이며, 한 칸 안에 원·간격·이름이 모두 들어가고 2~6px가 남아 위아래로 붙은 선수도 겹치지 않습니다.

### 2026-12-26 플레이 진단 개편
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome --v2 --final --analysis --region --ocr, --skills, --growth, --profile, --coach, --contracts 0·3·7, 로컬 --pages 통과. 첫 실행에서 390px 가로 넘침을 발견해 수정했습니다. 단계 이동, 필수 항목 안내, 답 지우기, 부분 응답 그래프, 이력과 백업 복원, 누르는 칸 44px 이상을 확인했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-26 구단가치 콤마와 새 화폐 단위
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome 검사 전체와 로컬 --pages 통과. 커서 위치, 글자 섞임, 100자리 초과, 예전 단위 안내, 저장·백업 값에 콤마가 없는 것을 확인했습니다. 320~1440px 다섯 폭에서 가로 넘침이 없습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-26 진단의 주 포메이션
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome 검사 전체와 로컬 --pages 통과. 첫 실행에서 id 충돌로 가로 넘침을 발견해 수정했습니다. v1 진단 복원과 열람, v2 저장·백업, 잘못된 포메이션 거부, fit-1·fit-2 추천 재검증, 포메이션에 따른 순위 변화를 확인했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-26 구단가치 입력칸 정리
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome 검사 전체와 로컬 --pages 통과. 다섯 폭에서 키를 하나씩 눌러 콤마 입력과 지우기를 확인하고, 조합 입력을 한 글자씩 확정하는 경우도 확인했습니다. 실제 휴대폰 키패드는 미검증입니다.

### 2026-12-28 전술 분석 예시
프로젝트 복사본에서 check 42건, head, 단위 검사 8종, 격리 Chrome 검사 전체와 새 --example, 로컬 --pages 통과. 첫 실행은 수정 스크립트가 적용되지 않은 상태의 통과여서 무효로 하고 다시 실행했습니다. 이후 CSP가 style 속성을 막아 선수가 겹친 문제와 320px의 1px 겹침을 발견해 수정했습니다. 다섯 폭에서 가로 넘침과 선수 겹침이 없습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-28 메뉴 정리 1단계
프로젝트 복사본에서 check, head, 단위 검사 8종, 격리 Chrome 검사 전체와 새 --menu, 로컬 --pages 통과. 320·390·1024·1440px에서 메뉴 수, 현재 위치 표시, 탭, 다음 단계, 백업 링크를 확인했습니다. 화면 확인에서 대시보드 하단 글자 붙음과 빈 누적 분석의 잘못된 안내를 발견해 수정했습니다. 실제 휴대폰은 미검증입니다.

### 2026-12-28 분석 리포트 통합 (메뉴 정리 2단계)
프로젝트 복사본에서 check 44건, head 9화면, 단위 검사 8종, 격리 Chrome 검사 전체(--growth, --menu 보강)와 로컬 --pages 통과. 분류하지 않은 경기의 요약 포함, 조건별 건수, 잘못된 기간, 조건 지우기, 예전 주소 3종 이동, 추천 비교의 미분류 안내, 상황 기록 저장을 확인했습니다. 화면 캡처에서 열린 화면의 #paired 이동이 동작하지 않는 문제와 상황 기록 칸의 들여쓰기를 찾아 고친 뒤 전체 검사를 다시 통과했습니다. 실제 휴대폰, 실제 캡처가 필요한 검사는 미실행입니다.
