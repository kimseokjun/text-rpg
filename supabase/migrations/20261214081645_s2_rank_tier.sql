-- 시즌 2 난이도 단계: 랭킹에 가장 높이 올라간 단계(0 지옥 · 1 악몽 · 2 종말)와 그 층
alter table public.s2_ranks_v2
  add column if not exists tier smallint not null default 0 check (tier between 0 and 2),
  add column if not exists tier_floor integer not null default 0 check (tier_floor between 0 and 70);
