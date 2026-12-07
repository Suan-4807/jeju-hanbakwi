-- 식당에 지도 좌표 칸을 더합니다. 관리자 화면(/admin)에서 입력하면 지도에 식당이 찍힙니다.
-- 비어 있으면(null) 지금처럼 지역(area) 기준으로만 보여 줍니다.
alter table public.eateries
  add column if not exists lat double precision,
  add column if not exists lng double precision;
