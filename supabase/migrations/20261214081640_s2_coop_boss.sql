-- 시즌 2 협동 월드보스: 모두가 체력 하나를 같이 깎는 주간 보스.
--  · 주: 월요일 오전 4시(한국 시간) ~ 다음 월요일 오전 4시
--  · 도전: 하루 3회 (오전 4시 초기화). 피해는 서버가 서버에 저장된 전투력으로 계산
--    피해 = 100 × log10(전투력 + 10)² × (0.9 ~ 1.1)   → 전투력 차이가 커도 기여가 극단적으로 쏠리지 않게
--  · 체력: 첫 주 300,000. 지난주가 3일 안에 잡히면 ×1.5, 5일 안에 ×1.2, 그 뒤면 그대로, 못 잡으면 ×0.7 (최소 100,000)
--  · 보상은 처치된 주에만 기여 비율 구간으로 받는다 (게임이 받아서 세이브에 넣음). 금액표는 src/data/coopBoss.ts
begin;

create schema if not exists s2_coop_private;
revoke all on schema s2_coop_private from public, anon, authenticated;
grant usage on schema s2_coop_private to authenticated;

create table s2_coop_private.bosses (
  week date primary key,
  max_hp bigint not null check (max_hp > 0),
  hp bigint not null check (hp >= 0),
  started_at timestamptz not null default now(),
  killed_at timestamptz
);
create table s2_coop_private.hits (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  week date not null references s2_coop_private.bosses(week),
  day date not null,
  damage bigint not null check (damage > 0),
  created_at timestamptz not null default now()
);
create index s2_coop_hits_week on s2_coop_private.hits(week, user_id);
create index s2_coop_hits_day on s2_coop_private.hits(user_id, day);
create table s2_coop_private.claims (
  week date not null references s2_coop_private.bosses(week),
  user_id uuid not null references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  primary key (week, user_id)
);
alter table s2_coop_private.bosses enable row level security;
alter table s2_coop_private.hits enable row level security;
alter table s2_coop_private.claims enable row level security;
revoke all on all tables in schema s2_coop_private from public, anon, authenticated;

-- 이번 주 보스를 만든다 (지난주 결과로 체력 조정)
create function s2_coop_private.ensure(game_week date) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  prev record;
  hours numeric;
  mult numeric := 1;
  new_hp bigint := 300000;
begin
  if exists (select 1 from s2_coop_private.bosses b where b.week = game_week) then return; end if;
  select * into prev from s2_coop_private.bosses b where b.week < game_week order by b.week desc limit 1;
  if found then
    if prev.killed_at is null then mult := 0.7;
    else
      hours := extract(epoch from (prev.killed_at - prev.started_at)) / 3600;
      mult := case when hours < 72 then 1.5 when hours < 120 then 1.2 else 1 end;
    end if;
    new_hp := greatest(100000, round(prev.max_hp * mult / 10000) * 10000);
  end if;
  insert into s2_coop_private.bosses (week, max_hp, hp) values (game_week, new_hp, new_hp)
    on conflict (week) do nothing;
end;
$$;
revoke all on function s2_coop_private.ensure(date) from public, anon, authenticated;

-- action: 'status' | 'strike' | 'claim' (claim은 p_week 필요)
create function s2_coop_private.play(action text, p_week date) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  game_time timestamp := (statement_timestamp() at time zone 'UTC') + interval '5 hours';
  game_day date := game_time::date;
  game_week date := date_trunc('week', game_time)::date;
  daily_limit constant integer := 3;
  boss record;
  pw numeric;
  used integer;
  dmg bigint := 0;
  killed_now boolean := false;
  my_total bigint;
  all_total bigint;
  my_rank integer;
  leaders jsonb;
  claimable jsonb;
begin
  if uid is null then raise exception '로그인이 필요해요'; end if;
  perform s2_coop_private.ensure(game_week);

  if action = 'strike' then
    select s.power into pw from public.s2_saves_v2 s where s.user_id = uid;
    if not found then raise exception '서버에 캐릭터를 저장한 뒤 도전해 주세요'; end if;
    select * into boss from s2_coop_private.bosses b where b.week = game_week for update;
    if boss.hp <= 0 then raise exception '이번 주 월드보스는 이미 쓰러졌어요'; end if;
    select count(*) into used from s2_coop_private.hits h where h.user_id = uid and h.day = game_day;
    if used >= daily_limit then raise exception '오늘 도전 3회를 다 썼어요 (오전 4시 초기화)'; end if;
    dmg := greatest(1, round(100 * power(log(10, pw + 10), 2) * (0.9 + random() * 0.2)))::bigint;
    dmg := least(dmg, boss.hp);
    insert into s2_coop_private.hits (user_id, week, day, damage) values (uid, game_week, game_day, dmg);
    update s2_coop_private.bosses b set hp = b.hp - dmg,
      killed_at = case when b.hp - dmg <= 0 then now() else null end
      where b.week = game_week;
    killed_now := boss.hp - dmg <= 0;
  elsif action = 'claim' then
    if p_week is null then raise exception '보상 주차가 없어요'; end if;
    if not exists (select 1 from s2_coop_private.bosses b where b.week = p_week and b.killed_at is not null) then
      raise exception '아직 처치되지 않았어요';
    end if;
    if not exists (select 1 from s2_coop_private.hits h where h.week = p_week and h.user_id = uid) then
      raise exception '이 주에 참여하지 않았어요';
    end if;
    insert into s2_coop_private.claims (week, user_id) values (p_week, uid) on conflict do nothing;
    if not found then raise exception '이미 보상을 받았어요'; end if;
    select coalesce(sum(h.damage), 0) into my_total from s2_coop_private.hits h where h.week = p_week and h.user_id = uid;
    select coalesce(sum(h.damage), 0) into all_total from s2_coop_private.hits h where h.week = p_week;
    select 1 + count(*) into my_rank from (
      select h.user_id from s2_coop_private.hits h where h.week = p_week group by h.user_id having sum(h.damage) > my_total
    ) better;
    return jsonb_build_object('claimed', p_week, 'myDamage', my_total, 'total', all_total, 'rank', my_rank);
  elsif action <> 'status' then
    raise exception '알 수 없는 요청이에요';
  end if;

  select * into boss from s2_coop_private.bosses b where b.week = game_week;
  select count(*) into used from s2_coop_private.hits h where h.user_id = uid and h.day = game_day;
  select coalesce(sum(h.damage), 0) into my_total from s2_coop_private.hits h where h.week = game_week and h.user_id = uid;
  select coalesce(sum(h.damage), 0) into all_total from s2_coop_private.hits h where h.week = game_week;
  select coalesce(jsonb_agg(jsonb_build_object('name', r.name, 'damage', r.damage, 'hits', r.hits, 'is_me', r.user_id = uid)
    order by r.damage desc, r.user_id), '[]'::jsonb) into leaders
  from (
    select h.user_id, coalesce(max(p.username), '모험가') as name, sum(h.damage) as damage, count(*) as hits
      from s2_coop_private.hits h left join public.profiles p on p.id = h.user_id
      where h.week = game_week group by h.user_id order by damage desc, h.user_id limit 10
  ) r;
  -- 처치됐고 참여했고 아직 안 받은 주 (최근 4주)
  select coalesce(jsonb_agg(w.week order by w.week desc), '[]'::jsonb) into claimable
  from (
    select distinct b.week from s2_coop_private.bosses b
      join s2_coop_private.hits h on h.week = b.week and h.user_id = uid
      where b.killed_at is not null and b.week >= game_week - 28
        and not exists (select 1 from s2_coop_private.claims c where c.week = b.week and c.user_id = uid)
  ) w;
  return jsonb_build_object(
    'week', game_week, 'hp', boss.hp, 'maxHp', boss.max_hp, 'killedAt', boss.killed_at,
    'dealt', dmg, 'killedNow', killed_now, 'used', used, 'limit', daily_limit,
    'myDamage', my_total, 'total', all_total, 'leaders', leaders, 'claimable', claimable,
    'resetsAt', ((game_week::timestamp + interval '163 hours') at time zone 'UTC')
  );
end;
$$;
revoke all on function s2_coop_private.play(text, date) from public, anon, authenticated;
grant execute on function s2_coop_private.play(text, date) to authenticated;

create function public.s2_coop_boss(action text default 'status', p_week date default null) returns jsonb
language sql security invoker set search_path = ''
as $$ select s2_coop_private.play(action, p_week); $$;
revoke all on function public.s2_coop_boss(text, date) from public, anon, authenticated;
grant execute on function public.s2_coop_boss(text, date) to authenticated;

commit;
