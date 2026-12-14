-- An open tab from before the gold conversion must reload before saving.
-- Server-side reward RPCs run as their definer and can still update saves.
create function public.s2_require_stable_gold_save()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated'
    and (
      (current_setting('request.headers', true)::jsonb ->> 'x-client-info') is distinct from 'text-rpg-s2-stable-gold'
      or (new.data ->> 'stableGold') is distinct from 'true'
    ) then
    raise exception 'Reload the game before saving' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger s2_require_stable_gold_save
before insert or update on public.s2_saves_v2
for each row execute function public.s2_require_stable_gold_save();
