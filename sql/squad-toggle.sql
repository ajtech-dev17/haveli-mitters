-- Existing HM installation. Run in the Supabase SQL Editor as project owner.
begin;
alter table public.hm_players add column if not exists in_squad boolean not null default true;
alter table public.hm_players alter column in_squad set default true;
notify pgrst, 'reload schema';
commit;
select count(*) as total_players,
 count(*) filter(where in_squad and published and status='active') as selected_active_published
from public.hm_players;
