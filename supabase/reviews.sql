-- 오븐 한 스푼: 레시피 리뷰·별점 테이블
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 한 번 누르면 돼요.
-- 방문자는 가입 없이 닉네임으로 리뷰를 보고 쓸 수 있어요.
-- 도배 방지: 같은 접속 주소는 1분에 1개·하루 20개까지, 사이트 전체는 10분에 60개까지.
-- 관리: Table Editor > reviews 에서 나쁜 글을 지우면 돼요.

create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  recipe_id   text        not null check (recipe_id ~ '^[a-z0-9-]{1,60}$'),
  nickname    text        not null check (char_length(btrim(nickname)) between 1 and 20),
  rating      smallint    not null check (rating between 1 and 5),
  body        text        not null default '' check (char_length(body) <= 500),
  created_at  timestamptz not null default now(),
  owner_token uuid        not null,          -- 글쓴이 브라우저만 아는 삭제 열쇠(공개 안 됨)
  ip_hash     text                            -- 도배 방지용 접속 주소 요약값(공개 안 됨)
);
create index if not exists reviews_recipe_idx on public.reviews (recipe_id, created_at desc);
create index if not exists reviews_ip_idx on public.reviews (ip_hash, created_at desc);

alter table public.reviews enable row level security;

-- 공개되는 칸만 읽기·쓰기 허용
revoke all on public.reviews from anon, authenticated;
grant select (id, recipe_id, nickname, rating, body, created_at) on public.reviews to anon, authenticated;
grant insert (recipe_id, nickname, rating, body, owner_token) on public.reviews to anon, authenticated;

drop policy if exists "reviews are public" on public.reviews;
create policy "reviews are public" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "anyone can write a review" on public.reviews;
create policy "anyone can write a review" on public.reviews for insert to anon, authenticated with check (true);

-- 글을 넣기 직전에 도배 검사
create or replace function public.reviews_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  headers json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  ip text := coalesce(headers->>'cf-connecting-ip', headers->>'x-real-ip', split_part(headers->>'x-forwarded-for', ',', 1), '');
begin
  new.nickname   := btrim(new.nickname);
  new.body       := btrim(new.body);
  new.created_at := now();
  new.ip_hash    := md5('oven-spoon:' || ip);
  if exists (select 1 from reviews where ip_hash = new.ip_hash and created_at > now() - interval '1 minute') then
    raise exception 'too_fast' using errcode = 'P0001';
  end if;
  if (select count(*) from reviews where ip_hash = new.ip_hash and created_at > now() - interval '1 day') >= 20 then
    raise exception 'daily_limit' using errcode = 'P0001';
  end if;
  if (select count(*) from reviews where created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'site_busy' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists reviews_guard on public.reviews;
create trigger reviews_guard before insert on public.reviews for each row execute function public.reviews_guard();

-- 내가 쓴 리뷰 지우기(삭제 열쇠가 맞을 때만)
create or replace function public.delete_my_review(review_id bigint, token uuid) returns boolean
language sql security definer set search_path = public as $$
  with gone as (delete from reviews where id = review_id and owner_token = token returning 1)
  select exists (select 1 from gone);
$$;
revoke all on function public.delete_my_review(bigint, uuid) from public;
grant execute on function public.delete_my_review(bigint, uuid) to anon, authenticated;
