-- Avis réservés aux commandes livrées. Peut être relancé sans risque.
begin;
create table if not exists public.avis (
  id bigint generated always as identity primary key,
  produit_id bigint not null references public.produits on delete cascade,
  client_id uuid not null default auth.uid() references public.profils on delete cascade,
  nom text not null check (length(trim(nom)) between 2 and 40),
  note int not null check (note between 1 and 5),
  texte text not null check (length(trim(texte)) between 3 and 500),
  visible boolean not null default true,
  cree_le timestamptz not null default now(),
  unique (produit_id, client_id));
alter table public.avis enable row level security;
drop policy if exists lire_avis on public.avis;
create policy lire_avis on public.avis for select using (visible or public.est_admin());
drop policy if exists donner_avis on public.avis;
create policy donner_avis on public.avis for insert to authenticated with check (
  client_id = auth.uid() and visible and exists (
    select 1 from public.commandes c join public.lignes l on l.commande_id = c.id
    where c.client_id = auth.uid() and c.statut = 'livree' and l.produit_id = avis.produit_id));
drop policy if exists moderer_avis on public.avis;
create policy moderer_avis on public.avis for update to authenticated using (public.est_admin()) with check (public.est_admin());
revoke all on public.avis from anon, authenticated;
grant select on public.avis to anon, authenticated;
grant insert (produit_id, nom, note, texte) on public.avis to authenticated;
grant update (visible) on public.avis to authenticated;
commit;
