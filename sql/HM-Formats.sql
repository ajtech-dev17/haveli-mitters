-- Run once on the existing Haveli Mitters v3 database.
begin;
alter table public.hm_matches add column if not exists overs_limit integer check(overs_limit between 1 and 100);
create or replace function public.hm_save_formatted_match(p_id uuid,p_revision integer,p_match jsonb,p_stats jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare mid uuid; lim int:=(p_match->>'overs_limit')::int;
begin
 if not public.hm_is_admin() then raise exception 'Admin access required'; end if;
 if lim is not null and (lim not between 1 and 100 or greatest((p_match->>'team_balls')::int,(p_match->>'opponent_balls')::int)>lim*6)
 then raise exception 'Check overs limit and innings lengths'; end if;
 mid:=public.hm_save_match(p_id,p_revision,p_match,p_stats);
 update public.hm_matches set overs_limit=lim where id=mid and overs_limit is distinct from lim;
 return mid;
end $$;
revoke all on function public.hm_save_formatted_match(uuid,integer,jsonb,jsonb) from public,anon;
grant execute on function public.hm_save_formatted_match(uuid,integer,jsonb,jsonb) to authenticated;
create or replace function public.hm_sync_overs() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.hm_matches set overs_limit=(new.config->>'overs')::int where id=new.match_id and overs_limit is distinct from (new.config->>'overs')::int;
 return new;
end $$;
revoke all on function public.hm_sync_overs() from public,anon,authenticated;
drop trigger if exists hm_sync_overs on public.hm_live_matches;
create trigger hm_sync_overs after insert or update of config on public.hm_live_matches for each row execute function public.hm_sync_overs();
update public.hm_matches m set overs_limit=(l.config->>'overs')::int from public.hm_live_matches l where l.match_id=m.id and m.overs_limit is null;
notify pgrst,'reload schema';
commit;
