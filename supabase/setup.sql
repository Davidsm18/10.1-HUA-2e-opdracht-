-- =====================================================================
-- Ontmoet de Oudegracht — database-opzet voor Supabase
-- Gebruik: Supabase dashboard → SQL Editor → New query → plak dit hele
-- bestand → Run. Het script kan veilig vaker worden uitgevoerd.
-- Stap 6 onderaan: zet daar het e-mailadres van de CMS-gebruiker(s) in.
-- =====================================================================

-- 1. Tabellen --------------------------------------------------------------
create table if not exists public.og_punten (
  id           text primary key default gen_random_uuid()::text,
  code         text not null,
  volgorde     integer not null default 0,
  type         text not null default 'plek' check (type in ('brug', 'plek', 'start')),
  actief       boolean not null default true,
  titel        jsonb not null default '{}'::jsonb,   -- { "nl": "...", "en": "..." }
  tekst        jsonb not null default '{}'::jsonb,
  kijkvraag    jsonb not null default '{}'::jsonb,
  lat          double precision,                      -- de plek bepaalt wanneer de boot er in de film is
  lng          double precision,
  voorloop     real,                                  -- info zoveel seconden vóór aankomst tonen (leeg = standaard)
  geluid       text not null default 'geen',
  afbeeldingen jsonb not null default '[]'::jsonb,   -- lijst met archiefbeelden/uploads
  updated_at   timestamptz not null default now()
);

create table if not exists public.og_instellingen (
  id         integer primary key default 1 check (id = 1),  -- altijd precies één rij
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Wie mag de inhoud beheren? (e-mailadressen van CMS-gebruikers)
create table if not exists public.og_beheerders (
  email text primary key
);

-- 2. 'Laatst gewijzigd' automatisch bijhouden -----------------------------------
create or replace function public.og_zet_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists og_punten_updated on public.og_punten;
create trigger og_punten_updated before update on public.og_punten
  for each row execute function public.og_zet_updated_at();

drop trigger if exists og_instellingen_updated on public.og_instellingen;
create trigger og_instellingen_updated before update on public.og_instellingen
  for each row execute function public.og_zet_updated_at();

-- 3. Is de ingelogde gebruiker een beheerder? ------------------------------------
create or replace function public.og_is_beheerder()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.og_beheerders
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 4. Beveiliging (Row Level Security) -------------------------------------------
-- Iedereen (ook de app op het digibord) mag LEZEN, alleen beheerders mogen WIJZIGEN.
alter table public.og_punten enable row level security;
alter table public.og_instellingen enable row level security;
alter table public.og_beheerders enable row level security;  -- geen policies: niet via de API leesbaar

drop policy if exists "og_punten lezen" on public.og_punten;
create policy "og_punten lezen" on public.og_punten
  for select using (true);

drop policy if exists "og_punten beheren" on public.og_punten;
create policy "og_punten beheren" on public.og_punten
  for all to authenticated
  using (public.og_is_beheerder())
  with check (public.og_is_beheerder());

drop policy if exists "og_instellingen lezen" on public.og_instellingen;
create policy "og_instellingen lezen" on public.og_instellingen
  for select using (true);

drop policy if exists "og_instellingen beheren" on public.og_instellingen;
create policy "og_instellingen beheren" on public.og_instellingen
  for all to authenticated
  using (public.og_is_beheerder())
  with check (public.og_is_beheerder());

-- 5. Opslag voor geüploade foto's (en eventueel de film) ----------------------------
insert into storage.buckets (id, name, public)
values ('oudegracht', 'oudegracht', true)
on conflict (id) do nothing;

drop policy if exists "oudegracht lezen" on storage.objects;
create policy "oudegracht lezen" on storage.objects
  for select using (bucket_id = 'oudegracht');

drop policy if exists "oudegracht uploaden" on storage.objects;
create policy "oudegracht uploaden" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'oudegracht' and public.og_is_beheerder());

drop policy if exists "oudegracht wijzigen" on storage.objects;
create policy "oudegracht wijzigen" on storage.objects
  for update to authenticated
  using (bucket_id = 'oudegracht' and public.og_is_beheerder());

drop policy if exists "oudegracht verwijderen" on storage.objects;
create policy "oudegracht verwijderen" on storage.objects
  for delete to authenticated
  using (bucket_id = 'oudegracht' and public.og_is_beheerder());

-- 6. Beheerders toevoegen ---------------------------------------------------------
-- Maak eerst in Supabase → Authentication → Users een gebruiker aan (Add user),
-- haal het streepje (--) voor de regel hieronder weg, vul het e-mailadres in en Run.
-- insert into public.og_beheerders (email) values ('naam@voorbeeld.nl') on conflict do nothing;

-- De inhoud (punten, teksten, foto's) zet je daarna met één klik in de database:
-- log in op /cms en klik op 'Standaardinhoud in de database zetten'.
