-- 밸런스 통계용: 관리자만 최근 활동한 플레이어 저장 데이터를 한 번에 읽음 (집계는 클라이언트에서, 아이디 없이)
create or replace function public.admin_all_saves(p_days int default 30) returns table (data jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query select s.data, s.updated_at from public.saves s where s.updated_at >= now() - make_interval(days => greatest(1, least(p_days, 365)));
end $$;
grant execute on function public.admin_all_saves(int) to authenticated;
