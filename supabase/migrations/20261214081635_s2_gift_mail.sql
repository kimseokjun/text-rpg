begin;

create table public.s2_gift_mail (
  id bigint generated always as identity primary key,
  recipient uuid not null references public.profiles(id) on delete cascade,
  note text not null,
  gift jsonb not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index s2_gift_mail_pending on public.s2_gift_mail (recipient, id desc) where claimed_at is null;
alter table public.s2_gift_mail enable row level security;
revoke all on public.s2_gift_mail from public, anon, authenticated;
grant select on public.s2_gift_mail to authenticated;
create policy s2_gift_mail_recipient on public.s2_gift_mail for select to authenticated
  using (recipient = (select auth.uid()));

create function public.s2_send_gift(p_user uuid, p_note text, p_gift jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception '관리자만 보낼 수 있어요'; end if;
  if p_note is null or char_length(btrim(p_note)) not between 1 and 120 then
    raise exception '메시지를 1~120자로 입력해 주세요';
  end if;
  if p_gift is null or jsonb_typeof(p_gift) <> 'object' or p_gift = '{}'::jsonb then
    raise exception '보낼 재화를 넣어 주세요';
  end if;
  if exists (
    select 1 from jsonb_each(p_gift) g
    where g.key not in ('gold','stones','blessings','gems','skillBooks','petTickets','lamp')
       or jsonb_typeof(g.value) <> 'number'
       or g.value::text !~ '^[1-9][0-9]{0,8}$'
  ) then raise exception '재화별 수량은 1~999,999,999의 정수여야 해요'; end if;
  insert into public.s2_gift_mail (recipient, note, gift) values (p_user, btrim(p_note), p_gift);
end;
$$;

create function public.s2_claim_gift(p_id bigint, p_revision integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  rewards jsonb;
  new_revision integer;
begin
  if owner_id is null then raise exception '로그인이 필요해요'; end if;
  update public.s2_gift_mail set claimed_at = now()
    where id = p_id and recipient = owner_id and claimed_at is null
    returning gift into rewards;
  if not found then raise exception '받을 수 있는 우편이 없어요'; end if;

  update public.s2_saves_v2 s
     set data = s.data || (select jsonb_object_agg(g.key, coalesce((s.data->>g.key)::numeric, 0) + g.value::numeric)
                              from jsonb_each(rewards) g),
         revision = s.revision + 1, updated_at = now()
   where s.user_id = owner_id and s.revision = p_revision
   returning s.revision into new_revision;
  if not found then raise exception '저장 상태가 변경됐어요. 새로고침 후 다시 받아 주세요'; end if;
  return jsonb_build_object('gift', rewards, 'revision', new_revision);
end;
$$;

revoke all on function public.s2_send_gift(uuid, text, jsonb), public.s2_claim_gift(bigint, integer) from public, anon, authenticated;
grant execute on function public.s2_send_gift(uuid, text, jsonb), public.s2_claim_gift(bigint, integer) to authenticated;

insert into public.s2_notices (kind, title, body, pinned)
values ('patch', '이벤트와 우편함 추가', '사냥 화면에서 이벤트를 확인하고, 우편함에서 운영자 선물을 받을 수 있어요.', false);
notify pgrst, 'reload schema';
commit;
