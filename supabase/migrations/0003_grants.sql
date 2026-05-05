-- Grants and permissions for the `bims` schema.
-- Idempotent: safe to re-run.
-- Apply after 0001_init.sql / 0002_storage.sql, and after exposing
-- the `bims` schema in Supabase Dashboard → Settings → API → Exposed schemas.
--
-- RLS still gates actual row visibility — these grants only allow PostgREST
-- (the anon / authenticated JWT roles) to *attempt* table-level operations.

-- ============================================================
-- Schema-level usage
-- ============================================================
grant usage on schema bims to anon, authenticated, service_role;

-- ============================================================
-- Existing objects: tables, sequences, routines
-- ============================================================
grant select, insert, update, delete on all tables    in schema bims to authenticated;
grant select                              on all tables    in schema bims to anon;
grant all                                 on all tables    in schema bims to service_role;

grant usage, select, update               on all sequences in schema bims to authenticated, service_role;
grant usage, select                       on all sequences in schema bims to anon;

grant execute                             on all routines  in schema bims to authenticated, service_role;
grant execute                             on all routines  in schema bims to anon;

-- ============================================================
-- Future objects created in this schema inherit the same privileges
-- ============================================================
alter default privileges in schema bims
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema bims
  grant select on tables to anon;
alter default privileges in schema bims
  grant all on tables to service_role;

alter default privileges in schema bims
  grant usage, select, update on sequences to authenticated, service_role;
alter default privileges in schema bims
  grant usage, select on sequences to anon;

alter default privileges in schema bims
  grant execute on routines to authenticated, service_role;
alter default privileges in schema bims
  grant execute on routines to anon;

-- ============================================================
-- Tighten: doc_counters mutations should only happen via the
-- security-definer function `bims.next_doc_number`, not directly.
-- RLS already restricts SELECT to active staff; revoke direct write grants.
-- ============================================================
revoke insert, update, delete on bims.doc_counters from anon, authenticated;

-- ============================================================
-- next_doc_number: callable only by authenticated users (and service_role).
-- Override the broad routine grant above for this specific function.
-- ============================================================
revoke execute on function bims.next_doc_number(text, int) from public, anon;
grant  execute on function bims.next_doc_number(text, int) to authenticated, service_role;
