-- 오븐 한 스푼: 회원 레시피(회원가입·로그인한 사람만 올리기, 보기는 누구나)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 한 번 누르면 돼요.
-- 여러 번 실행해도 괜찮아요(이미 있으면 덮어써요).
--
-- 규칙
--  * 보기: 가입 없이 누구나(숨김 처리된 글은 글쓴이만 보여요).
--  * 올리기·고치기·지우기: 로그인한 사람이 자기 글만.
--  * 사진: 글 1개에 5장까지, 1장 2MB까지(사이트가 자동으로 줄여서 올려요), JPG·WebP만.
--          한 사람이 올린 사진은 모두 합쳐 100장까지.
--  * 도배 방지: 한 사람이 1분에 1개, 하루 10개까지. 사이트 전체는 10분에 30개까지.
--  * 신고: 로그인한 사람이 글마다 1번. 서로 다른 3명이 신고하면 글이 자동으로 숨겨져요.
--  * 관리: Table Editor > member_recipes 에서 hidden 을 true/false 로 바꾸거나 줄을 지우면 돼요.

-- 1) 레시피 표 ------------------------------------------------------------
create or replace function public.texts_ok(arr text[], max_len int) returns boolean
language sql immutable as $$
  select coalesce(bool_and(char_length(btrim(x)) between 1 and max_len), true) from unnest(arr) x;
$$;

create table if not exists public.member_recipes (
  id           uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  author_name  text        not null check (char_length(btrim(author_name)) between 1 and 20),
  title        text        not null check (char_length(btrim(title)) between 2 and 60),
  category     text        not null check (category in ('bread','cookies','muffins','cakes','toast','etc')),
  device       text        not null default '' check (device in ('', '에어프라이어', '오븐', '둘 다')),
  minutes      int         check (minutes between 1 and 1440),
  temp         text        not null default '' check (char_length(temp) <= 30),
  summary      text        not null default '' check (char_length(summary) <= 300),
  ingredients  text[]      not null check (cardinality(ingredients) between 1 and 40 and public.texts_ok(ingredients, 100)),
  steps        text[]      not null check (cardinality(steps) between 1 and 30 and public.texts_ok(steps, 600)),
  photos       text[]      not null default '{}' check (cardinality(photos) <= 5),
  hidden       boolean     not null default false,   -- 관리자가 숨김(또는 신고 3번이면 자동)
  report_count int         not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists member_recipes_new_idx  on public.member_recipes (created_at desc);
create index if not exists member_recipes_user_idx on public.member_recipes (user_id, created_at desc);

alter table public.member_recipes enable row level security;

revoke all on public.member_recipes from anon, authenticated;
grant select on public.member_recipes to anon, authenticated;
grant insert (author_name, title, category, device, minutes, temp, summary, ingredients, steps, photos) on public.member_recipes to authenticated;
grant update (author_name, title, category, device, minutes, temp, summary, ingredients, steps, photos) on public.member_recipes to authenticated;
grant delete on public.member_recipes to authenticated;

drop policy if exists "member recipes are public" on public.member_recipes;
create policy "member recipes are public" on public.member_recipes for select to anon, authenticated
  using (not hidden or user_id = (select auth.uid()));
drop policy if exists "members add own recipes" on public.member_recipes;
create policy "members add own recipes" on public.member_recipes for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "members edit own recipes" on public.member_recipes;
create policy "members edit own recipes" on public.member_recipes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "members delete own recipes" on public.member_recipes;
create policy "members delete own recipes" on public.member_recipes for delete to authenticated
  using (user_id = (select auth.uid()));

-- 글을 넣거나 고치기 직전 검사
create or replace function public.member_recipes_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  p text;
begin
  new.author_name := btrim(new.author_name);
  new.title       := btrim(new.title);
  new.summary     := btrim(new.summary);
  new.temp        := btrim(new.temp);
  new.updated_at  := now();
  -- 사진은 자기 폴더(사용자번호/파일이름.webp|jpg)에 있는 것만
  foreach p in array new.photos loop
    if p !~ ('^' || new.user_id::text || '/[a-z0-9-]{8,60}\.(webp|jpg)$') then
      raise exception 'bad_photo' using errcode = 'P0001';
    end if;
  end loop;
  if tg_op = 'INSERT' then
    new.created_at   := now();
    new.hidden       := false;
    new.report_count := 0;
    if exists (select 1 from member_recipes where user_id = new.user_id and created_at > now() - interval '1 minute') then
      raise exception 'too_fast' using errcode = 'P0001';
    end if;
    if (select count(*) from member_recipes where user_id = new.user_id and created_at > now() - interval '1 day') >= 10 then
      raise exception 'daily_limit' using errcode = 'P0001';
    end if;
    if (select count(*) from member_recipes where created_at > now() - interval '10 minutes') >= 30 then
      raise exception 'site_busy' using errcode = 'P0001';
    end if;
  else
    new.id := old.id; new.user_id := old.user_id; new.created_at := old.created_at;
    -- 관리자(대시보드)가 아니면 숨김·신고 수는 못 바꿔요
    -- (신고 함수는 oven.trusted 표시를 켜고 들어와요)
    if coalesce(auth.role(), '') in ('anon', 'authenticated') and coalesce(current_setting('oven.trusted', true), '') <> '1' then
      new.hidden := old.hidden; new.report_count := old.report_count;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists member_recipes_guard on public.member_recipes;
create trigger member_recipes_guard before insert or update on public.member_recipes
  for each row execute function public.member_recipes_guard();

-- 2) 신고 ---------------------------------------------------------------
create table if not exists public.member_recipe_reports (
  id         bigint generated always as identity primary key,
  recipe_id  uuid        not null references public.member_recipes(id) on delete cascade,
  reporter   uuid        not null references auth.users(id) on delete cascade,
  reason     text        not null check (reason in ('spam', 'copy', 'rude', 'private', 'unsafe', 'etc')),
  note       text        not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  unique (recipe_id, reporter)
);
alter table public.member_recipe_reports enable row level security;
revoke all on public.member_recipe_reports from anon, authenticated;   -- 대시보드에서만 봐요

create or replace function public.report_member_recipe(target uuid, why text, memo text default '')
returns boolean language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n int;
begin
  if me is null then raise exception 'login_required' using errcode = 'P0001'; end if;
  if exists (select 1 from member_recipes where id = target and user_id = me) then
    raise exception 'own_recipe' using errcode = 'P0001';
  end if;
  if (select count(*) from member_recipe_reports where reporter = me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'daily_limit' using errcode = 'P0001';
  end if;
  insert into member_recipe_reports (recipe_id, reporter, reason, note)
    values (target, me, why, left(btrim(coalesce(memo, '')), 200))
    on conflict (recipe_id, reporter) do nothing;
  select count(*) into n from member_recipe_reports where recipe_id = target;
  perform set_config('oven.trusted', '1', true);
  update member_recipes set report_count = n, hidden = hidden or n >= 3 where id = target;
  perform set_config('oven.trusted', '', true);
  return true;
end $$;
revoke all on function public.report_member_recipe(uuid, text, text) from public, anon;
grant execute on function public.report_member_recipe(uuid, text, text) to authenticated;

-- 3) 사진 저장소 -----------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-photos', 'recipe-photos', true, 2097152, array['image/webp', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp', 'image/jpeg'];

create or replace function public.my_photo_count() returns int
language sql stable security definer set search_path = storage, public as $$
  select count(*)::int from storage.objects
  where bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text;
$$;
revoke all on function public.my_photo_count() from public, anon;
grant execute on function public.my_photo_count() to authenticated;

drop policy if exists "recipe photos: upload to own folder" on storage.objects;
create policy "recipe photos: upload to own folder" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'recipe-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and name ~ '^[0-9a-f-]{36}/[a-z0-9-]{8,60}\.(webp|jpg)$'
    and public.my_photo_count() < 100
  );
drop policy if exists "recipe photos: see own files" on storage.objects;
create policy "recipe photos: see own files" on storage.objects for select to authenticated
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));
drop policy if exists "recipe photos: delete own files" on storage.objects;
create policy "recipe photos: delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = (select auth.uid()::text));

-- 4) 탈퇴: 내 계정을 지우면 내 레시피·신고도 같이 지워져요(사진은 사이트가 먼저 지워요)
create or replace function public.delete_my_account() returns boolean
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login_required' using errcode = 'P0001'; end if;
  delete from auth.users where id = me;
  return true;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
