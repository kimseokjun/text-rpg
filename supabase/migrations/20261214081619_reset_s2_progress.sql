begin;

-- The hourly refresh locks the hall before reading ranks. Keep the same order.
lock table public.s2_hall_hourly in access exclusive mode;
alter table public.s2_saves rename to s2_saves_v2;
alter table public.s2_ranks rename to s2_ranks_v2;

delete from public.s2_saves_v2;
delete from public.s2_ranks_v2;
delete from public.s2_hall_hourly;
delete from s2_weekly_private.hits;
delete from s2_weekly_private.bosses;

create or replace function public.refresh_s2_hall_hourly() returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  lock table public.s2_hall_hourly in share row exclusive mode;
  delete from public.s2_hall_hourly;
  insert into public.s2_hall_hourly (user_id, username, power, place, updated_at)
  select user_id, username, power, rank() over (order by power desc), statement_timestamp()
  from public.s2_ranks_v2
  where power > 0;
end;
$$;

create or replace function s2_weekly_private.play(strike boolean) returns jsonb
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
    select s.power into power from public.s2_saves_v2 s where s.user_id = uid;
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

insert into public.notices (kind, title, body, pinned)
values ('patch', '시즌 2 진행 초기화', '시즌 2 진행과 순위가 초기화됐어요. 기존 계정으로 로그인해 새 캐릭터를 만들 수 있어요.', false);

notify pgrst, 'reload schema';
commit;
