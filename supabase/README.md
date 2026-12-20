# 리뷰·별점 켜는 방법 (루그님이 한 번만 하면 돼요)

방문자는 가입 없이 닉네임만 쓰고 리뷰를 보고 쓸 수 있어요. 리뷰는 무료 DB인 Supabase에 저장돼요.

1. https://supabase.com 에 가입하고 **New project**를 만들어요. 이름은 `oven-spoon`, 지역은 **Northeast Asia (Seoul)**, 요금제는 **Free**를 골라요.
2. 왼쪽 메뉴 **SQL Editor**를 열고, 이 폴더의 `reviews.sql` 내용을 통째로 붙여 넣은 뒤 **Run**을 눌러요.
3. **Project Settings > API Keys**(또는 Connect 버튼)에서 두 가지를 복사해요.
   - Project URL: `https://xxxx.supabase.co`
   - **Publishable key**(`sb_publishable_...`) 또는 예전 이름 **anon public** 키
4. 두 값을 `dist/reviews-config.js`에 넣어요. (2026-12-20 프로젝트 oven-spoon-reviews, 서울 지역으로 연결 완료)
5. `python build-pwa.py` 를 실행하고 main에 올리면 홈페이지에 리뷰 칸이 켜져요.

## 꼭 지킬 것
- **secret 키나 service_role 키는 절대 넣지 마세요.** 이 저장소는 공개라서 누구나 볼 수 있어요. publishable(anon) 키는 공개돼도 괜찮아요. 읽기와 리뷰 쓰기만 할 수 있게 막아 두었어요.
- 나쁜 글은 Supabase의 **Table Editor > reviews**에서 그 줄을 지우면 사라져요.
- 무료 요금제는 **7일 동안 아무도 쓰지 않으면 잠시 멈출 수 있어요.** 그러면 Supabase 대시보드에서 Restore를 눌러 주세요. 그동안 사이트는 "리뷰를 불러오지 못했어요"라고만 나오고 다른 기능은 그대로 돼요.

## 도배 막는 장치
- 같은 접속 주소는 1분에 1개, 하루 20개까지만 쓸 수 있어요.
- 사이트 전체로 10분에 60개가 넘으면 잠시 막아요.
- 별점 1~5, 닉네임 20자, 후기 500자로 제한해요. 로봇이 채우는 숨은 칸도 있어요.
- 내가 쓴 리뷰는 같은 브라우저에서만 "내 리뷰 지우기"가 보여요.
