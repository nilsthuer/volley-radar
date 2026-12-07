-- VolleyRadar – Supabase Datenbank-Schema
-- Einfach im Supabase SQL-Editor ausführen, sobald das kostenlose Projekt angelegt ist.

-- 1. Turniere (von Vereinen gemeldet oder im Admin-Bereich gepflegt)
create table if not exists public.tournaments (
  id text primary key,
  title text not null,
  organizer text not null,
  date date not null,
  end_date date,
  date_confirmed boolean not null default true,
  date_note text,
  start_time text not null default '09:30',
  city text not null,
  zip text not null,
  state text not null default 'Thüringen',
  venue text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  surface text not null check (surface in ('halle', 'beach-outdoor', 'beach-indoor', 'rasen')),
  category text not null check (category in ('mixed', 'damen', 'herren', 'jugend', 'senioren')),
  format text not null check (format in ('6v6', '4v4', '3v3', '2v2')),
  level text not null check (level in ('hobby', 'ambitioniert', 'verband')),
  level_details text not null,
  license_required boolean not null default false,
  license_note text not null,
  gender_rule text,
  age_rule text,
  entry_fee_euro integer not null default 0,
  fee_note text,
  max_teams integer not null default 16,
  registered_teams integer,
  registration_status text not null default 'open' check (registration_status in ('open', 'few_spots', 'waitlist', 'full', 'announced')),
  registration_deadline text,
  registration_url text not null,
  contact_email text,
  source_name text not null default 'Direkt gemeldet',
  description text not null,
  highlights jsonb not null default '[]'::jsonb,
  referee_rule text not null default 'Nach Spielplan',
  catering text not null default 'Infos beim Veranstalter',
  featured boolean not null default false,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Termin-Erinnerungen für einzelne Turniere ohne fixen Termin
create table if not exists public.tournament_reminders (
  id uuid primary key default gen_random_uuid(),
  tournament_id text not null,
  tournament_title text not null,
  email text not null,
  notified boolean not null default false,
  created_at timestamptz not null default now(),
  unique (tournament_id, email)
);

-- 3. Regionale Turnier-Alerts (Stadt + Umkreis + Filter)
create table if not exists public.regional_alerts (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  city text not null,
  radius_km integer not null default 50,
  surfaces jsonb not null default '["halle","beach-outdoor"]'::jsonb,
  categories jsonb not null default '["mixed"]'::jsonb,
  only_no_license boolean not null default true,
  created_at timestamptz not null default now()
);

-- Rechte für öffentliche Website-Besucher (anon) setzen
grant usage on schema public to anon, authenticated;
grant select, insert on public.tournaments to anon, authenticated;
grant insert on public.tournament_reminders to anon, authenticated;
grant insert on public.regional_alerts to anon, authenticated;

-- Row Level Security aktivieren
alter table public.tournaments enable row level security;
alter table public.tournament_reminders enable row level security;
alter table public.regional_alerts enable row level security;

-- Öffentlicher Lesezugriff auf freigegebene Turniere
create policy "Public can read approved tournaments"
  on public.tournaments for select
  using (approved = true);

-- Besucher dürfen neue Turniere melden (initial approved = true oder false für Moderation)
create policy "Public can submit tournaments"
  on public.tournaments for insert
  with check (true);

-- Besucher dürfen Termin-Erinnerungen anlegen
create policy "Public can subscribe to tournament reminders"
  on public.tournament_reminders for insert
  with check (true);

-- Besucher dürfen regionale Alerts anlegen
create policy "Public can subscribe to regional alerts"
  on public.regional_alerts for insert
  with check (true);
