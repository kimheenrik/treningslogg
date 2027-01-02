-- Egne treningsplaner for medlemmer. Krever database/medlemmer.sql. Rører ingen eksisterende tabeller.
-- ovelser: [{ "navn": "Knebøy", "sett": 3, "reps": "6–10" }, …]

create table trening.program_medlem (
  id        bigint generated always as identity primary key,
  bruker_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  navn      text not null check (length(trim(navn)) between 1 and 60),
  ovelser   jsonb not null check (jsonb_typeof(ovelser) = 'array' and length(ovelser::text) < 10000),
  opprettet timestamptz not null default now()
);
create index program_medlem_bruker_idx on trening.program_medlem (bruker_id);

alter table trening.program_medlem enable row level security;
create policy medlem_egne on trening.program_medlem for all to authenticated
  using (bruker_id = (select auth.uid()) and (select auth.jwt() -> 'app_metadata' ->> 'trening') = 'medlem')
  with check (bruker_id = (select auth.uid()) and (select auth.jwt() -> 'app_metadata' ->> 'trening') = 'medlem');

revoke all on trening.program_medlem from public, anon, authenticated;
grant select, insert, update, delete on trening.program_medlem to authenticated;

create view public.program_medlem with (security_invoker = true) as
  select id, navn, ovelser, opprettet from trening.program_medlem;
revoke all on public.program_medlem from public, anon, authenticated;
grant select, insert, update, delete on public.program_medlem to authenticated;
