begin;

create extension if not exists pg_cron;

create table public.s2_hall_hourly (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  power numeric not null,
  place bigint not null,
  updated_at timestamptz not null
);
create index s2_hall_hourly_place_idx on public.s2_hall_hourly (place, user_id);
alter table public.s2_hall_hourly enable row level security;
revoke all on public.s2_hall_hourly from public, anon, authenticated;
grant select on public.s2_hall_hourly to authenticated;
create policy s2_hall_hourly_read on public.s2_hall_hourly for select to authenticated
  using (true);

create function public.refresh_s2_hall_hourly() returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  lock table public.s2_hall_hourly in share row exclusive mode;
  delete from public.s2_hall_hourly;
  insert into public.s2_hall_hourly (user_id, username, power, place, updated_at)
  select user_id, username, power, rank() over (order by power desc), statement_timestamp()
  from public.s2_ranks
  where power > 0;
end;
$$;
revoke execute on function public.refresh_s2_hall_hourly() from public, anon, authenticated;

create function public.s2_hall_hourly_ranks() returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'top', coalesce(jsonb_agg(jsonb_build_object(
      'username', top.username, 'power', top.power, 'place', top.place,
      'is_me', top.user_id = (select auth.uid())
    ) order by top.place, top.user_id), '[]'::jsonb),
    'mine', (select place from public.s2_hall_hourly where user_id = (select auth.uid())),
    'updated_at', max(top.updated_at)
  )
  from (select * from public.s2_hall_hourly order by place, user_id limit 50) top;
$$;
revoke execute on function public.s2_hall_hourly_ranks() from public, anon, authenticated;
grant execute on function public.s2_hall_hourly_ranks() to authenticated;

select public.refresh_s2_hall_hourly();
select cron.schedule('text-rpg-s2-hourly-hall', '0 * * * *', 'select public.refresh_s2_hall_hourly()');

commit;
