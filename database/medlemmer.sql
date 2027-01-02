-- Egen styrkelogg for andre enn eieren av appen.
-- Eierens tabell (trening.styrke_sett) og alt som leser den, er urørt.
-- En bruker er medlem når app_metadata.trening = 'medlem'. Det feltet kan bare settes
-- fra databasen, ikke av brukeren selv. Uten det får en ny konto ikke tilgang til noe.

create table trening.styrke_sett_medlem (
  id         bigint generated always as identity primary key,
  bruker_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dato       date not null default (now() at time zone 'Europe/Oslo')::date,
  ovelse     text not null check (length(trim(ovelse)) > 0),
  sett_nr    smallint not null check (sett_nr > 0),
  vekt_kg    numeric not null check (vekt_kg >= 0),
  reps       smallint check (reps >= 0),
  failure    boolean not null default false,
  oppvarming boolean not null default false,
  notat      text,
  opprettet  timestamptz not null default now()
);
create index styrke_sett_medlem_bruker_dato_idx on trening.styrke_sett_medlem (bruker_id, dato);

alter table trening.styrke_sett_medlem enable row level security;
create policy medlem_egne on trening.styrke_sett_medlem for all to authenticated
  using (bruker_id = (select auth.uid()) and (select auth.jwt() -> 'app_metadata' ->> 'trening') = 'medlem')
  with check (bruker_id = (select auth.uid()) and (select auth.jwt() -> 'app_metadata' ->> 'trening') = 'medlem');

revoke all on trening.styrke_sett_medlem from public, anon, authenticated;
grant select, insert, update, delete on trening.styrke_sett_medlem to authenticated;

create view public.styrke_sett_medlem with (security_invoker = true) as
  select id, dato, ovelse, sett_nr, vekt_kg, reps, failure, oppvarming, notat, opprettet
  from trening.styrke_sett_medlem;
revoke all on public.styrke_sett_medlem from public, anon, authenticated;
grant select, insert, update, delete on public.styrke_sett_medlem to authenticated;
