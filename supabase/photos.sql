begin;
alter table public.produits
  add column if not exists description text not null default '' check (length(description) <= 2000),
  add column if not exists photos text[] not null default '{}' check (cardinality(photos) <= 4);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('produits', 'produits', true, 2097152, array['image/jpeg']) on conflict (id) do nothing;
drop policy if exists admin_photos on storage.objects;
create policy admin_photos on storage.objects for all to authenticated
  using (bucket_id = 'produits' and public.est_admin())
  with check (bucket_id = 'produits' and public.est_admin());
commit;
