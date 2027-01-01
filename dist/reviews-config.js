// 리뷰·별점 저장소(Supabase) 연결 정보.
// url: 프로젝트 주소(https://xxxx.supabase.co), key: publishable(anon) 키.
// 이 키는 공개돼도 괜찮은 키예요(읽기와 리뷰 쓰기만 허용). service_role/secret 키는 절대 넣지 마세요.
window.OVEN_REVIEWS = { url: 'https://vbygqrjvvmnvzeyrnpqs.supabase.co', key: 'sb_publishable_8ax9iZ5ZEEPy-jFYNM8pWQ_DW5epr_P',
  // 간편 가입: Supabase에 등록을 마친 곳만 'custom:kakao', 'custom:naver', 'custom:google'을 넣어요.
  // 비워 두면 그 버튼은 보이지 않아요. Client Secret은 여기에 절대 넣지 마세요(Supabase 화면에만 넣어요).
  social: { kakao: 'custom:kakao', naver: 'custom:naver', google: 'custom:google' } };
