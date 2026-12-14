begin;
create table public.s2_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  username text not null default '',
  kind text not null check (char_length(kind) between 1 and 32),
  detail text not null default '' check (char_length(detail) <= 300),
  created_at timestamptz not null default now()
);
alter table public.s2_events enable row level security;
revoke all on public.s2_events from public, anon, authenticated;
grant insert (user_id, kind, detail), select on public.s2_events to authenticated;
create policy s2_events_own_insert on public.s2_events for insert to authenticated with check ((select auth.uid()) = user_id);
create policy s2_events_admin_read on public.s2_events for select to authenticated using ((select public.is_admin()));
create index s2_events_user_recent on public.s2_events (user_id, id desc);
create index s2_events_kind_recent on public.s2_events (kind, id desc);
create trigger s2_events_guard before insert on public.s2_events
  for each row execute function public.events_guard();

insert into public.s2_notices (kind, title, body, pinned)
values ('patch', '시즌 2 성장 활동 기록', '가이드, 장비, 소환과 던전 진행 기록을 운영자 화면에서 확인할 수 있어요.', false);
notify pgrst, 'reload schema';
commit;
