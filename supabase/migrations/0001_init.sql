-- BIMS schema, RLS, helpers
-- Idempotency: this file is the initial migration; assumes a clean DB.
-- All BIMS objects live in the `bims` schema. The `auth` schema is owned by Supabase.

create extension if not exists "pgcrypto";

create schema if not exists bims;

-- Allow PostgREST (anon/authenticated) and Supabase service role to access the schema.
grant usage on schema bims to anon, authenticated, service_role;
grant all on all tables in schema bims to anon, authenticated, service_role;
grant all on all sequences in schema bims to anon, authenticated, service_role;
grant all on all routines in schema bims to anon, authenticated, service_role;
alter default privileges in schema bims grant all on tables to anon, authenticated, service_role;
alter default privileges in schema bims grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema bims grant all on routines to anon, authenticated, service_role;

-- ============================================================
-- updated_at helper
-- ============================================================
create or replace function bims.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- profiles  (1:1 with auth.users)
-- ============================================================
create table bims.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin','staff','clerk')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
before update on bims.profiles
for each row execute function bims.set_updated_at();

-- Auto-create profile on auth user creation. First user becomes admin.
create or replace function bims.handle_new_user()
returns trigger language plpgsql security definer set search_path = bims, auth, public as $$
declare
  is_first boolean;
begin
  select count(*) = 0 into is_first from bims.profiles;
  insert into bims.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case when is_first then 'admin' else 'staff' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function bims.handle_new_user();

-- Helper used in RLS policies
create or replace function bims.is_active_staff()
returns boolean language sql stable security definer set search_path = bims, public as $$
  select exists(
    select 1 from bims.profiles
    where id = auth.uid() and active = true
  );
$$;

create or replace function bims.is_admin()
returns boolean language sql stable security definer set search_path = bims, public as $$
  select exists(
    select 1 from bims.profiles
    where id = auth.uid() and active = true and role = 'admin'
  );
$$;

grant execute on function bims.is_active_staff() to anon, authenticated, service_role;
grant execute on function bims.is_admin() to anon, authenticated, service_role;

-- ============================================================
-- barangay_settings (singleton)
-- ============================================================
create table bims.barangay_settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Barangay',
  address text,
  city text,
  province text,
  region text,
  logo_url text,
  punong_barangay_name text,
  secretary_name text,
  treasurer_name text,
  default_clearance_fee numeric(10,2) not null default 0,
  default_indigency_fee numeric(10,2) not null default 0,
  default_residency_fee numeric(10,2) not null default 0,
  updated_at timestamptz not null default now()
);

create trigger barangay_settings_updated_at
before update on bims.barangay_settings
for each row execute function bims.set_updated_at();

insert into bims.barangay_settings (id, name) values (1, 'Barangay')
on conflict (id) do nothing;

-- ============================================================
-- households
-- ============================================================
create table bims.households (
  id uuid primary key default gen_random_uuid(),
  household_no text not null unique,
  address_line text,
  purok_sitio text,
  head_constituent_id uuid,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger households_updated_at
before update on bims.households
for each row execute function bims.set_updated_at();

create index households_purok_idx on bims.households (purok_sitio);

-- ============================================================
-- constituents
-- ============================================================
create table bims.constituents (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  middle_name text,
  last_name text not null,
  suffix text,
  sex text not null check (sex in ('M','F')),
  birthdate date,
  civil_status text check (civil_status in ('single','married','widowed','separated','divorced')),
  contact_no text,
  email text,
  occupation text,
  citizenship text default 'Filipino',
  household_id uuid references bims.households(id) on delete set null,
  relationship_to_head text check (relationship_to_head in ('head','spouse','child','parent','sibling','other')),
  is_voter boolean not null default false,
  photo_url text,
  date_of_residency date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger constituents_updated_at
before update on bims.constituents
for each row execute function bims.set_updated_at();

create index constituents_last_first_idx on bims.constituents (last_name, first_name);
create index constituents_household_idx on bims.constituents (household_id);

-- Now that constituents exists, add the FK on households.head_constituent_id
alter table bims.households
  add constraint households_head_fk
  foreign key (head_constituent_id)
  references bims.constituents(id)
  on delete set null;

-- ============================================================
-- cases (blotter + complaint)
-- ============================================================
create table bims.cases (
  id uuid primary key default gen_random_uuid(),
  case_no text not null unique,
  case_type text not null check (case_type in ('blotter','complaint')),
  complainant_id uuid references bims.constituents(id) on delete set null,
  complainant_name text,
  respondent_id uuid references bims.constituents(id) on delete set null,
  respondent_name text,
  incident_date timestamptz,
  reported_date timestamptz not null default now(),
  location text,
  narrative text,
  status text not null default 'filed'
    check (status in ('filed','in_progress','resolved','dismissed','endorsed')),
  resolution text,
  resolved_at timestamptz,
  recorded_by uuid references bims.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger cases_updated_at
before update on bims.cases
for each row execute function bims.set_updated_at();

create index cases_type_status_idx on bims.cases (case_type, status);
create index cases_reported_idx on bims.cases (reported_date desc);

-- ============================================================
-- certificate_requests
-- ============================================================
create table bims.certificate_requests (
  id uuid primary key default gen_random_uuid(),
  control_no text not null unique,
  constituent_id uuid not null references bims.constituents(id) on delete restrict,
  certificate_type text not null check (certificate_type in ('clearance','indigency','residency')),
  purpose text,
  status text not null default 'pending'
    check (status in ('pending','issued','denied','cancelled')),
  fee_amount numeric(10,2) not null default 0,
  paid boolean not null default false,
  requested_at timestamptz not null default now(),
  issued_at timestamptz,
  issued_by uuid references bims.profiles(id) on delete set null,
  pdf_url text,
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger certificate_requests_updated_at
before update on bims.certificate_requests
for each row execute function bims.set_updated_at();

create index cert_constituent_idx on bims.certificate_requests (constituent_id);
create index cert_type_status_idx on bims.certificate_requests (certificate_type, status);

-- ============================================================
-- next_doc_number(prefix, year)
-- Allocates a per-prefix per-year sequence and returns "PREFIX-YYYY-0001"
-- ============================================================
create table bims.doc_counters (
  prefix text not null,
  year int not null,
  last_value int not null default 0,
  primary key (prefix, year)
);

create or replace function bims.next_doc_number(p_prefix text, p_year int default null)
returns text language plpgsql security definer set search_path = bims, public as $$
declare
  yr int := coalesce(p_year, extract(year from now())::int);
  v int;
begin
  insert into bims.doc_counters (prefix, year, last_value)
  values (p_prefix, yr, 1)
  on conflict (prefix, year)
  do update set last_value = bims.doc_counters.last_value + 1
  returning last_value into v;
  return p_prefix || '-' || yr::text || '-' || lpad(v::text, 4, '0');
end;
$$;

revoke all on function bims.next_doc_number(text, int) from public;
grant execute on function bims.next_doc_number(text, int) to authenticated, service_role;

-- ============================================================
-- RLS
-- ============================================================
alter table bims.profiles enable row level security;
alter table bims.barangay_settings enable row level security;
alter table bims.households enable row level security;
alter table bims.constituents enable row level security;
alter table bims.cases enable row level security;
alter table bims.certificate_requests enable row level security;
alter table bims.doc_counters enable row level security;

-- profiles: users can read all active staff; only admins can mutate
create policy profiles_select on bims.profiles
  for select using (bims.is_active_staff());
create policy profiles_insert on bims.profiles
  for insert with check (bims.is_admin());
create policy profiles_update on bims.profiles
  for update using (bims.is_admin()) with check (bims.is_admin());
create policy profiles_delete on bims.profiles
  for delete using (bims.is_admin());

-- Allow each user to read their own profile (covers initial sign-in load)
create policy profiles_self_select on bims.profiles
  for select using (id = auth.uid());

-- barangay_settings: any active staff reads; admin only updates
create policy settings_select on bims.barangay_settings
  for select using (bims.is_active_staff());
create policy settings_update on bims.barangay_settings
  for update using (bims.is_admin()) with check (bims.is_admin());

-- Generic policy template: active staff can read/insert/update; admins delete
create policy households_select on bims.households
  for select using (bims.is_active_staff());
create policy households_insert on bims.households
  for insert with check (bims.is_active_staff());
create policy households_update on bims.households
  for update using (bims.is_active_staff()) with check (bims.is_active_staff());
create policy households_delete on bims.households
  for delete using (bims.is_admin());

create policy constituents_select on bims.constituents
  for select using (bims.is_active_staff());
create policy constituents_insert on bims.constituents
  for insert with check (bims.is_active_staff());
create policy constituents_update on bims.constituents
  for update using (bims.is_active_staff()) with check (bims.is_active_staff());
create policy constituents_delete on bims.constituents
  for delete using (bims.is_admin());

create policy cases_select on bims.cases
  for select using (bims.is_active_staff());
create policy cases_insert on bims.cases
  for insert with check (bims.is_active_staff());
create policy cases_update on bims.cases
  for update using (bims.is_active_staff()) with check (bims.is_active_staff());
create policy cases_delete on bims.cases
  for delete using (bims.is_admin());

create policy cert_select on bims.certificate_requests
  for select using (bims.is_active_staff());
create policy cert_insert on bims.certificate_requests
  for insert with check (bims.is_active_staff());
create policy cert_update on bims.certificate_requests
  for update using (bims.is_active_staff()) with check (bims.is_active_staff());
create policy cert_delete on bims.certificate_requests
  for delete using (bims.is_admin());

-- doc_counters: only the SECURITY DEFINER function should mutate; staff can read
create policy doc_counters_select on bims.doc_counters
  for select using (bims.is_active_staff());

-- ============================================================
-- Storage buckets are created in 0002_storage.sql.
-- Expected buckets:
--   assets        (public read for logos/photos)
--   certificates  (private, signed-URL access)
-- ============================================================
