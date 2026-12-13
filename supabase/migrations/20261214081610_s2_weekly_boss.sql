begin;

create schema s2_weekly_private;
revoke all on schema s2_weekly_private from public, anon, authenticated;
grant usage on schema s2_weekly_private to authenticated;

create table s2_weekly_private.bosses (
  week date primary key,
  hp integer not null check (hp between 0 and 8000)
);
create table s2_weekly_private.hits (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  week date not null references s2_weekly_private.bosses(week),
  damage integer not null check (damage between 1 and 1800),
  primary key (user_id, day)
);
create index s2_weekly_hits_week on s2_weekly_private.hits(week);
alter table s2_weekly_private.bosses enable row level security;
alter table s2_weekly_private.hits enable row level security;
revoke all on all tables in schema s2_weekly_private from public, anon, authenticated;

create function s2_weekly_private.play(strike boolean) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  game_time timestamp := (statement_timestamp() at time zone 'UTC') + interval '5 hours';
  game_day date := game_time::date;
  game_week date := date_trunc('week', game_time)::date;
  hp_left integer;
  power numeric;
  dealt integer := 0;
  earned integer;
  leaders jsonb;
begin
  if uid is null then raise exception '로그인이 필요해요'; end if;

  if strike then
    select s.power into power from public.s2_saves s where s.user_id = uid;
    if not found then raise exception '서버에 캐릭터를 저장한 뒤 도전해 주세요'; end if;
    insert into s2_weekly_private.bosses (week, hp) values (game_week, 8000)
      on conflict (week) do nothing;
    select b.hp into hp_left from s2_weekly_private.bosses b where b.week = game_week for update;
    if hp_left > 0 then
      insert into s2_weekly_private.hits (user_id, day, week, damage)
      values (uid, game_day, game_week, least(hp_left, round(greatest(350, least(1800, sqrt(power) * 16)))::integer))
      on conflict (user_id, day) do nothing returning damage into dealt;
      if dealt > 0 then
        update s2_weekly_private.bosses b set hp = b.hp - dealt where b.week = game_week;
      end if;
    end if;
  end if;

  select b.hp into hp_left from s2_weekly_private.bosses b where b.week = game_week;
  select (count(*) + 3 * count(distinct h.week) filter (where b.hp = 0))::integer into earned
    from s2_weekly_private.hits h join s2_weekly_private.bosses b on b.week = h.week
    where h.user_id = uid;
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', ranked.name, 'damage', ranked.damage, 'is_me', ranked.user_id = uid
  ) order by ranked.damage desc, ranked.user_id), '[]'::jsonb) into leaders
  from (
    select h.user_id, coalesce(max(p.username), '모험가') as name, sum(h.damage) as damage
      from s2_weekly_private.hits h left join public.profiles p on p.id = h.user_id
      where h.week = game_week group by h.user_id order by damage desc, h.user_id limit 10
  ) ranked;
  return jsonb_build_object(
    'hp', coalesce(hp_left, 8000), 'maxHp', 8000, 'dealt', coalesce(dealt, 0),
    'used', exists (select 1 from s2_weekly_private.hits h where h.user_id = uid and h.day = game_day),
    'earned', earned, 'leaders', leaders,
    'myDamage', (select coalesce(sum(h.damage), 0) from s2_weekly_private.hits h where h.user_id = uid and h.week = game_week),
    'resetsAt', ((game_week::timestamp + interval '163 hours') at time zone 'UTC')
  );
end;
$$;
revoke all on function s2_weekly_private.play(boolean) from public, anon, authenticated;
grant execute on function s2_weekly_private.play(boolean) to authenticated;

create function public.s2_weekly_boss(strike boolean default false) returns jsonb
language sql security invoker set search_path = ''
as $$ select s2_weekly_private.play(strike); $$;
revoke all on function public.s2_weekly_boss(boolean) from public, anon, authenticated;
grant execute on function public.s2_weekly_boss(boolean) to authenticated;

commit;
