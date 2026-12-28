-- 에프 베이킹: 리뷰의 접속 주소 요약값(ip_hash)만 30일 뒤 저절로 비우기
-- 리뷰 글, 별점, 닉네임, 쓴 시각은 그대로 둬요. 매일 새벽 3시 30분(한국 시각)에 돌아요.
-- 도배 검사는 하루치만 보므로 영향이 없어요. 다시 실행해도 예약은 하나만 남아요.
create extension if not exists pg_cron;

select cron.schedule(
  'reviews-ip-cleanup',
  '30 18 * * *',
  $$update public.reviews set ip_hash = null where ip_hash is not null and created_at < now() - interval '30 days'$$
);
