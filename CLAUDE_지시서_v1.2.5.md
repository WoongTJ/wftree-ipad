# 작업 지시서: 워크플로우 트리 제작기 v1.2.5 (문서 탭 + 기획 규칙 메모)

작성: [리버스엔지니어링]_O. AI 워크플로우 트리 제작기 · 2026-11-30 · 요청자 웅님(장웅택)
작업 폴더: 이 지시서가 있는 폴더의 `wftree_src\` (박스 v1.2.4-ipad.3 소스 사본). 이 폴더 밖은 고치지 않는다.

## 0. 먼저 읽을 것
- `wftree_src\app\README.md`, `wftree_src\app\build.py`, `wftree_src\app\src\app.js`(부트·자동저장·상태 S 구조), `src\ext_*.js`
- 빌드: `python wftree_src\app\build.py` → `app\workflow-tree.html` 단일 오프라인 HTML 생성. 외부 라이브러리 금지, CSP `connect-src 'none'` 유지.
- 판 번호 `APP_BUILD`(app.js)를 `1.2.5-ipad.4`로 올린다.

## 1. 문서 탭 (PDF 프로그램식 상단 파일 탭)
웅님이 쓰는 PDF 프로그램처럼 맨 위 한 줄에 파일 탭을 둔다. 활성 탭은 밝은 바탕+아래 강조선, 탭마다 작은 'WF' 배지, 문서명(길면 말줄임), 저장 안 됨 점, 닫기 x. 끝에 `+`(새 탭).
- 여러 `.wftree.json` 문서를 동시에 열고 탭 클릭으로 전환한다. 기존 보기 탭(전체 보기·설계 구성도·진행 공정도)은 문서 탭 줄 아래 지금 자리 그대로.
- 탭마다 따로 유지: doc, viewId, 보기별 카메라, 선택, 실행취소/다시실행 목록, dirty, fileLabel(파일명·Electron 저장 경로).
- 불러오기는 새 탭으로 연다. 현재 탭이 손대지 않은 예시 문서면 그 자리를 교체한다. 같은 파일이 이미 열려 있으면 그 탭으로 이동.
- 닫기: 저장 안 된 탭은 확인 후 닫기. 마지막 탭을 닫으면 빈 새 문서 탭 하나.
- 단축키(데스크톱): Ctrl+Tab / Ctrl+Shift+Tab 전환, Ctrl+W 닫기(브라우저 기본 동작과 충돌하면 Electron에서만).
- 자동저장: 열린 탭 전체 + 활성 탭을 저장·복원(localStorage `wftree.autosave` 형식 확장 + IndexedDB `auto`). 옛 단일 문서 자동저장본도 읽어서 탭 1개로 복원(호환). localStorage 용량 초과 시 IndexedDB만 사용.
- 아이패드(좁은 화면·터치): 탭 줄 가로 스크롤, 탭 누르기로 전환, 길게 누르기 메뉴에 닫기·이름 바꾸기.

## 2. 기획 규칙 메모 (오른쪽 패널 하단)
지금 오른쪽 패널 하단 '규칙 경고 0건 (저장은 막지 않는다) / 경고 없음' 자리에 **'기획 규칙'** 카드를 둔다. 개발 과정에서 반드시 지킬 준수사항(웅님 초기 지시·핵심 메모)을 늘 보이게 하는 것이 목적이다. md나 기억이 사라져도 문서 파일 안에 남아야 한다.
- 저장 위치: `doc.meta.planRules = [{ id, text }]` (문서와 함께 저장·불러오기·내보내기). 옛 문서는 빈 목록으로 읽는다. 스키마(검증 파일이 있으면)와 문서 검사도 갱신.
- 표시: 번호 목록(1. 2. 3.), 눈에 띄는 강조 테두리(테마 accent), 다크·라이트 모두 가독성 확보.
- 편집: `+ 규칙 추가`, 항목 두 번 클릭/두 번 탭 → 그 자리 글자 편집(여러 줄, Enter 줄바꿈, 바깥 클릭/완료로 반영), 삭제, 위/아래 순서 바꾸기. 모든 변경은 실행취소/다시실행 대상.
- 내보내기(HTML 보기 전용·PDF·인쇄)에도 '기획 규칙' 목록이 들어간다.
- 기존 '규칙 경고'는 없애지 않는다. 하단 탭 '규칙 경고'에 그대로 두고, 기획 규칙 카드 아래에 한 줄 요약(예: `규칙 경고 0건`)만 남긴다.

## 3. 실제 프로젝트에 규칙 넣기
`wftree_src\projects\3D설비프로그램제작.wftree.json`을 `…_백업_20261130.wftree.json`으로 복사한 뒤 `meta.planRules`에 아래 5개를 넣는다(문구 그대로):
1. 반드시 자동화체계가 구축되어야 한다.
2. 사용자의 신뢰성과 사용성을 우선적으로 보장해야 한다.
3. 모든 식품관련 법령이 적용되어야 한다.
4. API 기능이 추가되어야 한다.
5. 메타버스공방과 연결되어야 한다.

`projects\build_progress_html.py`는 박스 경로(/workspace/...)를 쓰므로 고치지 말고 그대로 둔다(박스에서 다시 돌림). 단, 진행현황판(data-progress=1)에서는 문서 탭 줄을 숨기도록 앱 CSS에 `html[data-progress="1"] #docTabs{display:none}` 같은 규칙을 넣어 둔다. 스크립트가 치환하는 문자열(`const LS_THEME = 'wftree.theme',` 줄, `readAutosaveLS()`/`applyAutosave(a, '자동 저장본')` 줄, `loadDoc(JSON.parse($('#sampleDoc').textContent), '예시 문서');`, `function mutate(label, fn){ pushUndo(); fn(); changed(label); }`, `function startMut(){ if (!S.drag.started){ S.drag.started = true; pushUndo(); } }`, `function scheduleAutosave(){`, beforeunload 줄, `if (b && b.doc && !window.__WFTREE_SKIP_IDB){`, `<title>워크플로우 트리 제작기</title>`, 키 'wftree.autoGroup'·'wftree.hint'·'wftree.ovDir')은 바꾸지 말 것. 바꿔야 하면 결과 보고에 새 문자열을 적는다.

## 4. 지켜야 할 것
- 기존 기능(보기 탭, 미니맵 상태색, 필터바·팔레트 이동/고정/최소화, 모든 글자 두 번 탭 편집, 실행취소, 내보내기, Electron 저장) 깨지지 않게.
- 글꼴 Noto Sans KR, 픽셀 그래픽 금지, 외부 네트워크 호출 금지.
- 회사 자료·비밀값 넣지 않는다.

## 5. 완료 기준 / 검증
- `python build.py` 성공, 생성된 `workflow-tree.html`을 브라우저로 열어 콘솔 오류 0.
- 가능하면 `app\tests\run_tests*.py`(playwright 필요)를 돌리고, 없으면 건너뛰고 그렇다고 적는다. 박스에서 T01–T82 전부 다시 돌린다.
- 새 시험 T83~을 `app\tests\run_tests_s14.py`로 추가: 탭 열기/전환/닫기/자동저장 복원, 탭별 실행취소 분리, 기획 규칙 추가·수정·삭제·순서·저장·불러오기·내보내기.
- 결과 보고 파일 `CLAUDE_결과_v1.2.5.md`를 이 폴더에 쓴다: 고친 파일 목록, 기능별 대조표(요구 → 구현 위치 → 확인 방법 → 결과), 실제 확인한 것만, 미확인 항목.
- 구현 쪽 판정은 '수정됨·검수 대기'로 적는다(합격 판정은 O 세션이 박스 시험으로 한다).
