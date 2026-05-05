-- Storage buckets and policies
-- Run after 0001_init.sql
-- All BIMS storage buckets are prefixed with "bims-".

insert into storage.buckets (id, name, public)
values
  ('bims-assets', 'bims-assets', true),
  ('bims-certificates', 'bims-certificates', false)
on conflict (id) do nothing;

-- bims-assets: public read; active staff write
create policy "bims_assets_public_read"
on storage.objects for select
using (bucket_id = 'bims-assets');

create policy "bims_assets_staff_write"
on storage.objects for insert
with check (bucket_id = 'bims-assets' and bims.is_active_staff());

create policy "bims_assets_staff_update"
on storage.objects for update
using (bucket_id = 'bims-assets' and bims.is_active_staff())
with check (bucket_id = 'bims-assets' and bims.is_active_staff());

create policy "bims_assets_staff_delete"
on storage.objects for delete
using (bucket_id = 'bims-assets' and bims.is_active_staff());

-- bims-certificates: only staff can read/write
create policy "bims_certificates_staff_read"
on storage.objects for select
using (bucket_id = 'bims-certificates' and bims.is_active_staff());

create policy "bims_certificates_staff_write"
on storage.objects for insert
with check (bucket_id = 'bims-certificates' and bims.is_active_staff());

create policy "bims_certificates_staff_update"
on storage.objects for update
using (bucket_id = 'bims-certificates' and bims.is_active_staff())
with check (bucket_id = 'bims-certificates' and bims.is_active_staff());

create policy "bims_certificates_staff_delete"
on storage.objects for delete
using (bucket_id = 'bims-certificates' and bims.is_active_staff());
