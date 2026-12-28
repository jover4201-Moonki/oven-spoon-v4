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

---

# 회원 레시피(회원가입·로그인·사진 올리기) 켜는 방법

같은 Supabase 프로젝트(oven-spoon-reviews)를 같이 써요. 사이트 쪽 코드는 `dist/members.js`, 연결값은 `dist/reviews-config.js`를 그대로 써요.

1. **SQL Editor**에 `member-recipes.sql`을 통째로 붙여 넣고 **Run**을 눌러요. (표, 사진 저장소 `recipe-photos`, 권한 규칙, 신고·탈퇴 기능이 한 번에 만들어져요. 여러 번 실행해도 괜찮아요.)
2. **Authentication > Sign In / Providers > Email**
   - Email 로그인 켜기.
   - **Confirm email 끄기**: Supabase 기본 메일 발송은 우리 팀 주소로만 가고 시간당 몇 통뿐이라서, 켜 두면 일반 방문자가 가입을 마칠 수 없어요. 나중에 메일 발송 서비스(SMTP)를 연결하면 다시 켜는 게 좋아요.
   - 비밀번호 최소 길이 8자.
3. **Authentication > URL Configuration**: Site URL을 `https://jover4201-moonki.github.io/oven-spoon-v4/`로 맞춰요.
4. `python build-pwa.py` 실행 후 main에 올리면 홈페이지 맨 아래 '회원 레시피' 칸이 켜져요.

## 정해 둔 제한
| 항목 | 제한 |
|---|---|
| 보기 | 가입 없이 누구나 |
| 올리기·고치기·지우기 | 로그인한 사람이 자기 글만(DB 권한 규칙으로 막음) |
| 사진 | 글 1개에 5장, 1장 2MB(사이트가 긴 쪽 1600px WebP로 자동 축소), JPG·WebP만, 한 사람 합계 100장 |
| 글 | 제목 2~60자, 재료 40줄, 순서 30단계, 소개 300자 |
| 도배 | 한 사람 1분에 1개·하루 10개, 사이트 전체 10분에 30개 |

## 부적절한 글 관리
- 로그인한 회원은 글마다 **신고**를 1번 할 수 있어요(광고·베낌·욕설·개인정보·위험한 방법·기타).
- **서로 다른 3명이 신고하면 자동으로 숨겨져요.** 숨겨진 글은 글쓴이만 볼 수 있어요.
- 신고 내용 보기: **Table Editor > member_recipe_reports**
- 숨기기/다시 보이기: **Table Editor > member_recipes**에서 `hidden`을 true/false로 바꿔요. 다시 보이게 할 때는 그 글의 신고 줄도 지워 주세요.
- 완전히 지우기: member_recipes에서 그 줄을 지우고, **Storage > recipe-photos > (사용자번호 폴더)**의 사진도 지워요.
- 나쁜 회원 막기: **Authentication > Users**에서 그 사람을 Ban(차단)하거나 지워요. 지우면 그 사람의 글도 같이 지워져요.

## 꼭 지킬 것
- secret·service_role 키는 저장소에 절대 넣지 마세요. 사이트에는 publishable 키만 들어가요.
- 무료 요금제 한도(https://supabase.com/pricing 기준 DB 500MB, 파일 1GB, 월 활성 회원 5만 명)를 넘으면 유료가 필요할 수 있어요. 사진을 줄여 올리므로 1장 약 0.2~0.5MB예요.

---

# 간편 회원가입(카카오톡·네이버·구글) 켜는 방법

사이트 코드는 `dist/members.js`에 들어 있어요. 세 곳 모두 Supabase의 **Custom OAuth/OIDC Provider**(무료 요금제 3개까지)로 연결해요. 이메일은 받지 않아요. 이메일을 받으면 같은 이메일의 다른 계정과 저절로 합쳐질 수 있는데, 지금은 이메일 가입 때 주소 확인을 하지 않아서 위험해요.

**돌아올 주소(Callback / Redirect URI, 세 곳 모두 같아요):** `https://vbygqrjvvmnvzeyrnpqs.supabase.co/auth/v1/callback`

| 곳 | 등록하는 곳 | Supabase Identifier | Issuer URL | Scopes |
|---|---|---|---|---|
| 카카오톡 | https://developers.kakao.com | `custom:kakao` | `https://kauth.kakao.com` | `openid` |
| 네이버 | https://developers.naver.com | `custom:naver` | `https://nid.naver.com` | `openid` |
| 구글 | https://console.cloud.google.com | `custom:google` | `https://accounts.google.com` | `openid` |

1. 각 곳에 앱을 등록하고 돌아올 주소를 넣은 뒤 Client ID와 Client Secret을 받아요. 카카오는 카카오 로그인과 **OpenID Connect**를 켜고, 동의항목은 켜지 않아요(닉네임은 우리가 직접 받아요). REST API 키를 Client ID로 써요.
2. Supabase **Authentication > Sign In / Providers > New Provider > Auto-discovery (OIDC)**에 위 표대로 넣어요. **이메일 없이도 가입 허용(email optional)**을 꼭 켜요.
3. **Authentication > URL Configuration**의 Redirect URLs에 `https://jover4201-moonki.github.io/oven-spoon-v4/`와 `https://jover4201-moonki.github.io/oven-spoon-v4/index.html`이 있어야 해요.
4. 등록을 마친 곳만 `dist/reviews-config.js`의 `social`에 `custom:kakao`처럼 넣어요. 비워 두면 버튼이 안 보여요.
5. 실제 계정으로 가입, 로그아웃, 다시 로그인, 탈퇴를 확인한 뒤 공개해요.

- **Client Secret은 Supabase 화면에만 넣어요.** 이 저장소, 대화, 메모에는 절대 쓰지 않아요.
- 구글은 앱을 공개 상태(Publish app)로, 네이버는 검수를 통과해야 모든 사람이 쓸 수 있어요(네이버 검수 조건은 등록할 때 화면에서 확인).
- 닉네임은 `user_metadata.oven_nickname`에 따로 저장해요. 로그인할 때마다 카카오·네이버·구글의 이름(실명일 수 있음)이 `user_metadata`에 덮어써지므로 그 이름은 화면에 쓰지 않아요.

## 공개 순서와 검수 준비 (2026-12-28 조사)

1. 홈페이지를 카카오톡 가입과 개인정보처리방침까지 넣어 먼저 공개해요(시행일 넣기, Redirect URLs에 공개 주소 넣기). 구글은 공개된 홈페이지와 방침 주소가 필요하고, 네이버도 검수자가 볼 수 있는 주소가 있는 편이 좋아요.
2. 구글: 방침 주소를 넣고 앱 게시. `openid`만 쓰면 앱 검수는 의무가 아니에요. 이름과 로고를 보이려면 브랜드 확인이 필요한데, 내 소유 도메인이 필요해서 `github.io`로는 어려울 수 있어요(추정). 근거: https://support.google.com/cloud/answer/13463073 , https://support.google.com/cloud/answer/15549049
3. 네이버: 로고 등록 → `네이버 로그인 검수상태`에서 신청. 가입 과정을 처음부터 끝까지 캡처해서 한 장으로 묶어요. 제공 정보는 하나도 고르지 않아요. 비공식 자료로만 확인했으니 신청 화면의 안내를 먼저 봐요. 근거: https://imweb.me/faq/71732 , https://github.com/Twin-Fang/elum/issues/379
