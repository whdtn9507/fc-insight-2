# FC INSIGHT 2.0 · Phase 8A 구현 상태와 변경 계획

기준은 2026-12-22 로컬 main 1fee419이다. 첨부 명세의 커밋과 같다. 작업 전 README.md, docs/DEVELOPMENT_LOG.md, docs/FILE_MAP.md, server.mjs, tests/browser.mjs, web/css/tactics.css, web/js/tactics.js, web/tactics.html에 로컬 변경이 있었다. 선수 편집 간소화와 로컬 재실행 동작을 유지한다.

| 명세 | 확인한 구현 | 다음 변경 |
|---|---|---|
| 1~4 | review.html, tactics.html, storage.js에 장면·과제·전술 스냅샷과 연결, rules.js에 훈련 제한, backup.js에 복원 | 8A에서 이전과 출처 계약 추가. 공식 개인전술 코드는 보류 |
| 5~7 | stats.js, analysis.js, performance.js의 누적 비교와 시각화, OCR 검수, formation.js의 7개 프리셋과 모바일 직접 배치 | 현재 기록과 메뉴를 보존. 새 평가 입력과 경기 표본 분리 |
| FR-01·04·05 | 장치 프로필·자체 등급·성장 가이드 미구현 | 8B에서 홈 진단 진입, 프로필과 평가 이력. 자체 등급과 공식 티어 분리 |
| FR-02·03 | 8A 출처 계약 구현. 공식 조작 목록 및 숙련 기록 미구현 | 9A에서 패치별 근거와 조작 검수, 장치별 숙련 UI |
| FR-06·08 | 수동 전술 편집과 버전 저장 재사용 가능 | 9B에서 로컬 규칙으로 플레이 우선 제안 → 근거와 차이 검토 → 새 전술 버전. 취소 시 무변경 |
| FR-09·10 | 경기·과제 비교는 구현, 모드·장치별 실험과 성장 이력은 미구현 | 10에서 실전·테스트·상황 기록과 전후 비교. 경기 날짜를 수정일로 대체하지 않음 |
| FR-07·11 | 외부 모델·계정·공용 DB 미연결 | 11·12는 별도 승인 후 검토. 1.x 인프라와 분리 |

## 8A에서 적용한 계약
IndexedDB fc-insight-2의 버전은 4다. 신규는 demoTasks부터, v1은 reviews부터, v2는 versions 및 고유 sequence(squadId,number)부터, v3는 sources부터 생성한다. 이전 트랜잭션에서 행을 복사하거나 삭제하지 않는다. 중단되면 브라우저가 스키마 변경 전체를 취소한다. 기존 탭의 차단이 계속되면 해당 출처 탭을 닫고 다시 시도한다.

sources의 기본 키는 id, 비고유 인덱스는 byPatch(patchId)다. 다음 필드가 모두 필요하다. 문서상의 sourceId는 다른 레코드가 참조하는 sources.id다.
- schemaVersion은 1. id와 null이 아닌 patchId는 영숫자로 시작하는 1~96자의 영숫자 또는 점, 밑줄, 하이픈이다. 패치 미확인은 null이다.
- product는 FC Online, region은 KR, device는 keyboard, gamepad 또는 null이다.
- type은 official-rule, official-patch, official-control, observation, community 중 하나다. status는 pending만 허용한다. 승인 데이터의 유입 경로는 열지 않았다.
- url은 자격 증명 없는 기본 포트 HTTPS, 공식 분류는 fconline.nexon.com만 허용한다. 개인 관찰은 null 가능하다. title, summary, excerptLocation은 최대 200, 1000, 300자의 일반 텍스트다.
- retrievedAt, createdAt, updatedAt은 밀리초까지 있는 ISO UTC 문자열이다. publishedAt, effectiveAt, expiresAt은 미확인 시 null이다. 종료는 적용보다 늦어야 한다. 화면 표시는 KST를 사용한다.
- /1 백업은 format, reviews, versions만, /2는 sources까지 허용한다. 데모·영상·캡처 원본은 제외한다. /2는 이전 앱에서 읽지 못한다. 복구는 추가 전용이다. 검증 대기 출처의 편집·삭제 UI와 참조 검사 도입은 9A에 묶는다.

## 이후 저장소 설계안 (미생성)
사용 시점에만 버전을 올린다. 신규 행은 id, schemaVersion, createdAt, updatedAt을 포함한다. 패치에 의존하면 patchId를, 평가에는 rubricVersion을 기록한다. 과거 경기의 장치나 패치를 역산하지 않는다.

| 단계 | 저장소 및 참조 | 검증과 인덱스 후보 |
|---|---|---|
| 8B | profiles → versions.id 선택, assessments → profiles.id | device별 프로필, revision 충돌 검사, profileId+createdAt 평가 이력. BP는 정수 문자열 또는 null. 0과 미입력 분리 |
| 9A | patches → sources, controls → patches·sources, skillProgress → profiles·controls | patchId+device, profileId+device+controlId. 적용 기간·선행 조건·근거 확인 |
| 9B | tacticTemplates → patches·sources, recommendations → assessments·templates·versions | profileId+createdAt, algorithmVersion, 승인된 적용만 새 버전과 원자적으로 연결 |
| 10 | experiments → 기준·후보 versions, observations → reviews·experiments | profileId+mode, reviewId. 연결 삭제 시 참조 무결성 검사, 미입력 제외 및 표본 표시 |
| 11 | coachingSessions → profiles·recommendations | 외부 동의와 보존 정책 확정 전 생성하지 않음 |

신규 저장소마다 백업 허용 키·참조·충돌·삭제 정책을 함께 확장하고 이전 형식 왕복을 검사한다. 자체 등급 가중치와 점수 경계, 최소 표본, 공식 티어 명칭 및 페이지 경로는 확정 전이다. 다음 단계는 기존 studio.css와 내비게이션을 재사용하고 server.mjs 허용 경로, pages.mjs 페이지 목록, 경로 검사를 함께 갱신한다.
