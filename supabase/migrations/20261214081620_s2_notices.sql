begin;

-- 공지사항 (패치 노트 · 예정 · 공지). 누구나 읽고, 관리자만 쓴다
create table public.s2_notices (
  id bigint generated always as identity primary key,
  kind text not null default 'patch' check (kind in ('patch', 'plan', 'notice')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 4000),
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notices enable row level security;
create policy "notices readable" on public.s2_notices for select using (true);
create policy "notices admin write" on public.s2_notices for insert to authenticated with check (public.is_admin());
create policy "notices admin edit" on public.s2_notices for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "notices admin delete" on public.s2_notices for delete to authenticated using (public.is_admin());
grant select on public.s2_notices to anon, authenticated;
grant insert, update, delete on public.s2_notices to authenticated;

notify pgrst, 'reload schema';
commit;
