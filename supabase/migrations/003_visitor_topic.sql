-- 003_visitor_topic.sql — 내 주제(외국인 여행 준비) 테이블: 촬영지 · 제주 음식 · 식당
-- 002 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 supabase/seed_visitor.sql 로 넣습니다.

-- 1) 드라마 · 영화 촬영지 -----------------------------------------------------
create table if not exists public.scene_places (
  id                bigint generated always as identity primary key,
  source_id         text not null unique,      -- 화면 데이터의 id (예: gimnyeong-beach)
  show_ko           text not null,             -- 작품 이름
  show_en           text not null,
  show_kind         text not null,             -- netflix · drama · film
  title_ko          text not null,             -- 장소 이름
  title_en          text not null,
  title_zh          text,                      -- 중국어(번체) 이름
  area              text not null default '',
  area_en           text not null default '',
  lat               double precision,
  lng               double precision,
  scene             text not null default '',  -- 어떤 장면인지
  scene_en          text not null default '',
  video_youtube_id  text,                      -- 권리자 공식 유튜브 영상
  image_url         text,
  image_credit      text,                      -- 사진 저작자 · 라이선스
  image_source_url  text,
  image_caption     text,                      -- 사진 설명 (예: 그 장소 사진이 아닐 때 알림)
  ferry_ko          text,                      -- 섬이면 배 타는 곳
  ferry_en          text,
  ferry_lat         double precision,
  ferry_lng         double precision,
  source_label      text not null default '',  -- 촬영지 정보의 출처
  source_url        text not null default ''
);

-- 2) 제주 음식 ----------------------------------------------------------------
create table if not exists public.dishes (
  id                bigint generated always as identity primary key,
  source_id         text not null unique,      -- 예: momguk
  name_ko           text not null,
  name_en           text not null,
  name_zh           text not null default '',
  wrong_translation text,                      -- 번역기가 흔히 틀리는 말 (예: Body Soup)
  roman             text not null default '',
  about             text not null default '',
  about_en          text not null default '',
  pork              boolean not null default false,
  other_meat        boolean not null default false,  -- 돼지고기 말고 다른 육류
  cooking_wine      boolean not null default false,  -- 맛술을 흔히 넣는지
  vegan             boolean not null default false,
  spicy             smallint not null default 0,          -- 0 안 매움 · 1 조금 · 2 매움
  allergens         text[] not null default '{}',
  tastes            text[] not null default '{}',     -- soup · noodle · meat · seafood · snack
  official7         boolean not null default false,       -- 제주 7대 향토음식
  image_url         text,
  image_credit      text,
  image_source_url  text,
  image_note        text
);

-- 3) 식당 (음식별 "먹을 수 있는 곳") --------------------------------------------
create table if not exists public.eateries (
  id            bigint generated always as identity primary key,
  source_id     text not null unique,          -- 예: jamae-guksu
  name_ko       text not null,
  name_en       text not null,
  kind          text not null,                 -- restaurant · street · market · shop · stall
  area          text not null default '',
  area_en       text not null default '',
  dish_ids      text[] not null default '{}',  -- 판다고 확인된 음식 (dishes.source_id)
  check_menu    text[] not null default '{}',  -- 메뉴 확인이 필요한 음식
  note          text not null default '',
  note_en       text not null default '',
  source_label  text not null default '',
  source_url    text not null default ''
);

create index if not exists eateries_dish_ids_idx on public.eateries using gin (dish_ids);

-- 4) 보안: 001 과 같게, 서버(service_role)만 읽고 씁니다.
alter table public.scene_places enable row level security;
alter table public.dishes       enable row level security;
alter table public.eateries     enable row level security;

revoke all on public.scene_places, public.dishes, public.eateries from anon, authenticated;
grant  all on public.scene_places, public.dishes, public.eateries to service_role;
