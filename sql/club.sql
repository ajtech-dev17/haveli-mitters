begin;
create table if not exists public.hm_club_entries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check(kind in ('Trial','Contact','Vote','Income','Expense')),
  details text not null check(length(trim(details)) between 1 and 4000),
  status text not null default 'Pending' check(status in ('Pending','Reviewed')),
  amount integer,
  check (case when kind in ('Income','Expense') then amount is not null and amount>0 else amount is null end)
);
alter table public.hm_club_entries enable row level security;
revoke all on public.hm_club_entries from public, anon, authenticated;
grant insert(kind,details,amount) on public.hm_club_entries to anon,authenticated;
grant select,update(status) on public.hm_club_entries to authenticated;
drop policy if exists club_incoming on public.hm_club_entries;
create policy club_incoming on public.hm_club_entries for insert to anon,authenticated with check(kind in ('Trial','Contact','Vote') and amount is null);
drop policy if exists club_management on public.hm_club_entries;
create policy club_management on public.hm_club_entries for all to authenticated using(public.hm_is_admin()) with check(public.hm_is_admin());
drop trigger if exists hm_policy_change on public.hm_media;
create trigger hm_policy_change after insert or update or delete on public.hm_media
for each statement execute function public.hm_bump_policy();
alter table public.hm_club_entries add column if not exists portrait text
  check (portrait is null or (kind='Trial' and length(portrait)<500000 and portrait like 'data:image/webp;base64,%'));
grant insert(portrait) on public.hm_club_entries to anon,authenticated;
create or replace function public.hm_portal_poll_totals() returns jsonb
language sql stable security definer set search_path='' as $$
  with options as (
    select trim(value) as choice, n
    from public.hm_settings, lateral regexp_split_to_table(config->'clubPages'->>'poll', E'\n') with ordinality as line(value,n)
    where id=1
  ), totals as (
    select choice,count(*) as votes from options join public.hm_club_entries
    on details='question · '||(select choice from options where n=1)||E'\nchoice · '||choice
    where kind='Vote' and n>1 group by choice
  ) select coalesce(jsonb_object_agg(choice,votes),'{}'::jsonb) from totals;
$$;
revoke all on function public.hm_portal_poll_totals() from public;
grant execute on function public.hm_portal_poll_totals() to anon,authenticated;
commit;
