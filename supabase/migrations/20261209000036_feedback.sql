-- 개선 요청: 플레이어가 버그·밸런스·불편한 점을 보내고, 관리자가 모아 봄
create table if not exists public.feedback (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  username text not null default '',
  category text not null check (category in ('ui', 'balance', 'bug', 'idea', 'etc')),
  title text not null check (char_length(title) between 2 and 60),
  body text not null check (char_length(body) between 2 and 1000),
  status text not null default 'new' check (status in ('new', 'seen', 'done', 'rejected')),
  reply text not null default ''
);
create index if not exists feedback_created_idx on public.feedback (created_at desc);
create index if not exists feedback_user_idx on public.feedback (user_id, created_at desc);
alter table public.feedback enable row level security;

-- 본인 것 + 관리자는 전부 읽기
drop policy if exists feedback_read on public.feedback;
create policy feedback_read on public.feedback for select using (user_id = auth.uid() or public.is_admin());
-- 본인 이름으로만 쓰기 (상태·답변은 기본값으로)
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback for insert with check (user_id = auth.uid() and status = 'new' and reply = '');
-- 상태·답변 변경은 관리자만
drop policy if exists feedback_admin_update on public.feedback;
create policy feedback_admin_update on public.feedback for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists feedback_admin_delete on public.feedback;
create policy feedback_admin_delete on public.feedback for delete using (public.is_admin());

-- 도배 방지: 한 사람당 하루(한국 시간) 5건까지, 아이디는 서버에서 채움
create or replace function public.feedback_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.feedback f where f.user_id = new.user_id
      and f.created_at >= date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul') >= 5 then
    raise exception '개선 요청은 하루 5건까지 보낼 수 있어요';
  end if;
  new.username := coalesce((select username from public.profiles where id = new.user_id), '');
  return new;
end $$;
drop trigger if exists feedback_guard on public.feedback;
create trigger feedback_guard before insert on public.feedback for each row execute function public.feedback_guard();

insert into public.notices (kind, title, body, pinned) values
('patch', '새 기능: 개선 요청 보내기 📝', '· 마을 아래 아이콘 줄의 「개선 요청」에서 종류(화면·불편 / 밸런스 / 버그 / 아이디어 / 기타)를 고르고 제목과 내용을 써서 보낼 수 있어요
· 보낸 요청은 같은 화면에서 처리 상태(접수 · 확인 · 반영 · 보류)를 볼 수 있어요
· 하루 5건까지 보낼 수 있어요', false);
