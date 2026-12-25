# 오븐 한 스푼 | 빵과 과자 만들기 V3

홈페이지: https://jover4201-moonki.github.io/oven-spoon-v4/


이 폴더는 배포 7판(2026-12-18)의 편집 가능한 웹사이트 소스 사본입니다. 이전 V3 프로젝트를 이어받는 데 사용하세요. 웹사이트를 그 자리에서 수정하거나 다시 배포한 것이 아닙니다.

## Codex에서 이어서 작업하기

1. ZIP을 별도 폴더에 압축 해제하고, Codex에서 이 폴더를 작업 폴더로 엽니다. 기존 대화에서 이어갈 경우 압축을 푼 폴더의 경로를 대화에 함께 알려주세요.
2. `CODEX-HANDOFF.md`의 요청 문구를 복사해 Codex에 붙여넣고 원하는 변경 사항을 덧붙이세요.
3. 기존 프로젝트 폴더에 덮어쓰지 말고, 먼저 현재 작업과 차이를 확인하세요.

## 실행

- 빠르게 열어 보기: `dist/index.html`을 Chrome에서 열면 됩니다.
- 저장 기능까지 점검하려면, 이 폴더에서 Windows PowerShell로 `py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist`를 실행한 후 브라우저에서 <http://127.0.0.1:8080/>을 엽니다. macOS 또는 Linux에선 `py -3` 대신 `python3`를 쓰세요.
- 검증: Windows는 `py -3 verify.py`, macOS/Linux는 `python3 verify.py`. HTML, CSS, JS 및 사진을 함께 두면 빌드나 npm 설치는 필요하지 않습니다.

## 파일 안내

| 파일 | 역할 |
|---|---|
| `dist/index.html` | 홈페이지와 메뉴 |
| `dist/style.css`, `dist/app.js` | 화면 구성과 검색·필터·레시피 상세·기록 |
| `dist/recipes.js` | 기존 8개 레시피 |
| `dist/catalog.js` | 추가 541개 레시피(V4에서 만개의레시피 341개 추가), 원문 주소, 상세 조리 안내 |
| `dist/photos.js` | 레시피별 사진 매핑, 작가·라이선스·원본 링크 |
| `dist/assets/recipe-photos/` | 카드 실물 사진 43장과 대표 실물 사진 1장 |
| `PHOTO-CREDITS.md` | 사진 출처와 라이선스 목록 |
| `build-levels.py` → `dist/levels.js`, `V4-recipe-levels.csv` | 레시피 난이도(초급·중급·고급)와 이유. 사람이 다시 본 값은 스크립트의 `OVERRIDES`에 적어요 |
| `dist/lessons.js` | 베이킹 학교 강의 40개(초급 20·중급 12·고급 8) 글, 퀴즈, 연결 레시피 조건. 모든 강의에 준비·작업·마무리로 나눈 작업 순서(`steps`)가 들어 있어요 |
| `dist/school.js` | 베이킹 학교 화면, 퀴즈 채점, 수료 배지. 배움 기록은 `oven1.school.<강의 id>`에 저장 |

레시피나 강의를 고친 뒤에는 `python3 build-levels.py` → `python3 build-pwa.py` → `python3 verify.py` → `python3 build-preview.py` 순서로 실행하세요.

레시피 549개에는 유사 메뉴의 실물 사진도 참고용으로 들어 있습니다. 사진은 레시피 원문의 완성 사진이 아닙니다. 사진을 교체하거나 재배포할 때는 출처와 해당 라이선스를 유지하고, 크기 조정·잘라 표시하는 경우 알맞게 표기하세요. 글꼴 라이선스는 `dist/Pretendard-OFL.txt`에 있습니다.

원문 배합과 단위가 혼합되어 있고 굽기 값은 기기별 실측이 아닙니다. 계속 작업할 때 만개의레시피 등 원문 링크, 기존 레시피 ID, 검색용 이전 이름, 브라우저에 저장하는 기능을 함부로 바꾸지 마세요. 개인 기록·즐겨찾기는 각 브라우저에 저장되어 ZIP에 들어 있지 않습니다.

이 ZIP에는 로그인 정보, 배포 자격증명, 저장소 기록이 들어 있지 않습니다.
