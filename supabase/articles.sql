-- Contient aussi photos.sql : peut être exécuté même si photos.sql l'a déjà été.
begin;
alter table public.produits
  add column if not exists description text not null default '' check (length(description) <= 2000),
  add column if not exists photos text[] not null default '{}' check (cardinality(photos) <= 4),
  add column if not exists delai text not null default '' check (length(delai) <= 60);
alter table public.produits drop constraint if exists produits_categorie_check;
alter table public.produits add constraint produits_categorie_check check (categorie in ('telephones','mode','maison','beaute','divers'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('produits', 'produits', true, 2097152, array['image/jpeg']) on conflict (id) do nothing;
drop policy if exists admin_photos on storage.objects;
create policy admin_photos on storage.objects for all to authenticated
  using (bucket_id = 'produits' and public.est_admin())
  with check (bucket_id = 'produits' and public.est_admin());

-- Table séparée : les clients ne voient jamais le lien ni le prix d'achat.
create table if not exists public.sources (
  produit_id bigint primary key references public.produits on delete cascade,
  fournisseur text not null check (fournisseur in ('aliexpress','alibaba','autre')),
  lien text not null check (lien ~ '^https://' and length(lien) <= 2000),
  contact text not null default '' check (length(contact) <= 200),
  achat_usd numeric(12,2) not null default 0 check (achat_usd >= 0),
  taux integer not null default 0 check (taux >= 0),
  frais_gnf integer not null default 0 check (frais_gnf >= 0));
alter table public.sources enable row level security;
drop policy if exists admin_sources on public.sources;
create policy admin_sources on public.sources for all to authenticated using (public.est_admin()) with check (public.est_admin());
revoke all on public.sources from anon, authenticated;
grant select, insert, update, delete on public.sources to authenticated;
commit;
