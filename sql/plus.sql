begin;
alter table public.hm_players add column if not exists in_squad boolean not null default true;
create table if not exists public.hm_rsvp(
 match_id uuid references public.hm_matches on delete cascade,
 player_id uuid references public.hm_players on delete cascade,
 answer text not null check(answer in ('Available','Unavailable','Maybe')),
 primary key(match_id,player_id));
alter table public.hm_rsvp enable row level security;
revoke all on public.hm_rsvp from public,anon,authenticated;
grant select,insert,update on public.hm_rsvp to authenticated;
drop policy if exists hm_response on public.hm_rsvp;
create policy hm_response on public.hm_rsvp for all to authenticated
 using(public.hm_is_admin() or public.hm_owns_player(player_id))
 with check((public.hm_is_admin() or public.hm_owns_player(player_id)) and exists(select 1 from public.hm_matches m where m.id=match_id and m.published and m.status='upcoming' and m.starts_at>now()));
create table if not exists public.hm_bin(
 id uuid primary key default gen_random_uuid(), kind text not null, label text,
 saved jsonb not null, scorecard jsonb, deleted_at timestamptz default now());
alter table public.hm_bin enable row level security;
revoke all on public.hm_bin from public,anon,authenticated;
grant select,delete on public.hm_bin to authenticated;
drop policy if exists hm_bin_admin on public.hm_bin;
create policy hm_bin_admin on public.hm_bin for all to authenticated using(public.hm_is_admin());
create or replace function public.hm_capture_change() returns trigger language plpgsql security definer set search_path='' as $$
declare j jsonb; rows_saved jsonb;
begin
 if not public.hm_is_admin() then return coalesce(new,old); end if;
 j:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
 if tg_op='DELETE' then
   if tg_table_name='hm_matches' then
     select jsonb_agg(to_jsonb(s)) into rows_saved from public.hm_stats s where s.match_id=old.id;
   end if;
   insert into public.hm_bin(kind,label,saved,scorecard) values(tg_table_name,coalesce(j->>'name',j->>'title',j->>'opponent'),j,rows_saved);
 end if;
 insert into public.hm_audit(actor,action,detail) values(auth.uid(),tg_op||' '||tg_table_name,jsonb_build_object('record',j->>'id'));
 return coalesce(new,old);
end $$;
revoke all on function public.hm_capture_change() from public,anon,authenticated;
do $$ declare k text;begin
 foreach k in array array['hm_players','hm_media','hm_matches','hm_settings'] loop
 execute format('drop trigger if exists hm_track on public.%I',k);
 execute format('create trigger hm_track before insert or update %s on public.%I for each row execute function public.hm_capture_change()',case when k='hm_settings' then '' else 'or delete' end,k);
 end loop;
end $$;
create or replace function public.hm_recover(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare r public.hm_bin;
begin
 if not public.hm_is_admin() then raise exception 'Admin only'; end if;
 select * into strict r from public.hm_bin where id=p_id for update;
 r.saved:=r.saved||'{"published":false}'::jsonb;
 if r.kind='hm_players' then
 insert into public.hm_players select * from jsonb_populate_record(null::public.hm_players,r.saved||'{"in_squad":false}'::jsonb);
 elsif r.kind='hm_media' then
 insert into public.hm_media select * from jsonb_populate_record(null::public.hm_media,r.saved);
 elsif r.kind='hm_matches' then
 insert into public.hm_matches select * from jsonb_populate_record(null::public.hm_matches,r.saved);
 insert into public.hm_stats select * from jsonb_populate_recordset(null::public.hm_stats,coalesce(r.scorecard,'[]'));
 else raise exception 'Unknown record';end if;
 delete from public.hm_bin where id=p_id;
 insert into public.hm_audit(actor,action,detail) values(auth.uid(),'RESTORE '||r.kind,jsonb_build_object('record',r.saved->>'id'));
end $$;
revoke all on function public.hm_recover(uuid) from public,anon;
grant execute on function public.hm_recover(uuid) to authenticated;
notify pgrst,'reload schema';
commit;
