-- 005_reviews.sql — 외국인 여행자 리뷰 (촬영지 · 음식에 별점 1~5 + 코멘트)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 001 ~ 004 를 먼저 실행한 뒤에 실행합니다.

-- 로그인 없이 닉네임으로 씁니다. 그래서 user_id 가 없고, 도배를 막으려고 IP 의 해시값만 적습니다.
create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  kind        text not null check (kind in ('place', 'dish')),   -- place: 촬영지 / dish: 음식
  target      text not null,                                    -- scene_places.source_id 또는 dishes.source_id
  nickname    text not null default 'Traveler' check (char_length(nickname) between 1 and 20),
  rating      smallint not null check (rating between 1 and 5),
  comment     text not null check (char_length(comment) between 1 and 500),
  ip_hash     text not null,                                    -- 10분에 3개 제한에만 씀. 화면에는 보내지 않음
  created_at  timestamptz not null default now()
);

-- "이 장소의 리뷰를 새것부터"를 빨리 찾습니다.
create index if not exists reviews_target_idx on public.reviews (kind, target, created_at desc);
-- "이 IP 가 최근 몇 개 썼나"를 빨리 셉니다.
create index if not exists reviews_ip_idx on public.reviews (ip_hash, created_at desc);

-- 화면은 이 표를 직접 읽거나 쓰지 못합니다. 서버(service_role)만 다룹니다.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant  all on public.reviews to service_role;

notify pgrst, 'reload schema';
