# 오븐 한 스푼 V4 · 디자인 다듬기 (2026-12-20)

기준: v4/merged/Oven-Spoon-V4-merged.zip

## 방향: "베이킹 노트"
- 크림색 종이 + 점무늬 바탕, 코코아색 글씨, 버터색 형광펜 강조.
- 만개의레시피의 특징(초록색, 흰 바탕, 로고 옆 긴 검색창, 순위 번호, 작성자 줄, 넘기는 띠 배너)은 쓰지 않았어요.

## 바꾼 파일
| 파일 | 바꾼 것 |
|---|---|
| dist/style.css | 끝에 "V4 디자인 다듬기" 묶음만 추가 (앞부분은 그대로) |
| dist/index.html | 첫 화면 사진을 figure.hero-photo로 감쌈, 3단계 안내(hero-steps) 추가, theme-color, 캐시 번호 v=10 |
| dist/manifest.webmanifest | theme_color 색만 변경 |
| dist/sw.js, Oven-Spoon-V4.html | build-pwa.py, build-preview.py로 다시 만듦 |
- app.js, recipes.js, catalog.js, photos.js는 안 건드렸어요. 다른 작업과 합칠 때 index.html의 캐시 번호만 맞추면 돼요.

## 고친 문제
- 390px 휴대폰에서 검색 버튼 오른쪽이 잘리던 문제 (첫 화면 글 상자가 화면보다 넓어지던 원인)
- 첫 화면 사진에서 분홍 꽃이 크게 보이던 것: 크루아상 쪽만 보이게 자름
- 휴대폰에서 분류 탭·필터가 여러 줄로 흩어지던 것: 한 줄 옆으로 밀기

## 검사
- verify.py PASS (208개, 사진 44장) / build-pwa PASS (61개)
- tests-two-tabs.js: 서버 21/21, 단일 HTML 21/21 PASS
- 320·360·390·768·1024·1440px 가로 넘침 없음 PASS
- 검색·분류·15분 이내·가이드 결과가 이전과 같음 PASS (바나나 14, 쿠키 61, 15분 16)
- 인터넷 끊고 다시 열기 PASS, 인쇄 화면 PASS, JS 오류 없음
- 글자 대비 5.8:1 이상 PASS
