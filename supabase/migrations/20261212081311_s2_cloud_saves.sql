begin;

create table if not exists public.s2_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  day integer not null check (day >= 0),
  power numeric not null check (power >= 0 and power < 'Infinity'::numeric),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.s2_saves enable row level security;
revoke all on public.s2_saves from public, anon, authenticated;
grant select, insert, update on public.s2_saves to authenticated;
drop policy if exists s2_saves_own on public.s2_saves;
create policy s2_saves_own on public.s2_saves for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table if not exists public.s2_ranks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null default '',
  power numeric not null default 0 check (power >= 0 and power < 'Infinity'::numeric),
  tower_best integer not null default 0 check (tower_best between 0 and 10000),
  raid_best bigint not null default 0 check (raid_best between 0 and 100000000000),
  raid_week integer not null default 0,
  max_floor integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.s2_ranks enable row level security;
revoke all on public.s2_ranks from public, anon, authenticated;
grant select on public.s2_ranks to authenticated;
grant insert, update on public.s2_ranks to authenticated;
drop policy if exists s2_ranks_read on public.s2_ranks;
create policy s2_ranks_read on public.s2_ranks for select to authenticated using (true);
drop policy if exists s2_ranks_own_insert on public.s2_ranks;
create policy s2_ranks_own_insert on public.s2_ranks for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists s2_ranks_own_update on public.s2_ranks;
create policy s2_ranks_own_update on public.s2_ranks for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop trigger if exists s2_ranks_guard on public.s2_ranks;
create trigger s2_ranks_guard before insert or update on public.s2_ranks
  for each row execute function public.ranks_guard();
create index if not exists s2_ranks_power_idx on public.s2_ranks (power desc);
create index if not exists s2_ranks_tower_idx on public.s2_ranks (tower_best desc);
create index if not exists s2_ranks_raid_idx on public.s2_ranks (raid_week, raid_best desc);

commit;
