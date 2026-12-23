begin;
alter table public.commandes add column if not exists preuve text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('preuves', 'preuves', false, 5242880, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists envoyer_preuve on storage.objects;
create policy envoyer_preuve on storage.objects for insert to anon, authenticated with check (bucket_id = 'preuves');
drop policy if exists admin_voir_preuve on storage.objects;
create policy admin_voir_preuve on storage.objects for select to authenticated using (bucket_id = 'preuves' and public.est_admin());

create or replace function public.commander_avec_preuve(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text, p_preuve text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  if not exists (select 1 from storage.objects where bucket_id = 'preuves' and name = p_preuve)
     or exists (select 1 from public.commandes where preuve = p_preuve) then raise exception 'Capture manquante'; end if;
  v_id := public.creer_commande(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  update public.commandes set preuve = p_preuve where id = v_id;
  return v_id;
end $$;
revoke execute on function public.commander_avec_preuve from public;
grant execute on function public.commander_avec_preuve to anon, authenticated;
revoke execute on function public.creer_commande from public, anon, authenticated;
-- Textes de la boutique modifiables depuis /admin. Peut être relancé sans risque.
create table if not exists public.contenu (cle text primary key, valeur text not null default '' check (length(valeur) <= 500));
alter table public.contenu enable row level security;
drop policy if exists lire_contenu on public.contenu;
create policy lire_contenu on public.contenu for select using (true);
drop policy if exists admin_contenu on public.contenu;
create policy admin_contenu on public.contenu for all to authenticated using (public.est_admin()) with check (public.est_admin());
grant select on public.contenu to anon, authenticated;
grant insert, update on public.contenu to authenticated;
-- Catégories modifiables depuis /admin. Peut être relancé sans risque.
create table if not exists public.categories (slug text primary key check (slug ~ '^[a-z0-9-]{1,40}$'), nom text not null check (length(trim(nom)) between 1 and 40), icone text not null default '📦' check (length(icone) <= 8));
insert into public.categories values ('telephones','Téléphones','📱'), ('mode','Mode','👟'), ('maison','Maison','🏠'), ('beaute','Beauté','🧴'), ('divers','Divers','📦') on conflict (slug) do nothing;
alter table public.produits drop constraint if exists produits_categorie_check;
alter table public.produits drop constraint if exists produits_categorie_fk;
alter table public.produits add constraint produits_categorie_fk foreign key (categorie) references public.categories (slug);
alter table public.categories enable row level security;
drop policy if exists lire_categories on public.categories;
create policy lire_categories on public.categories for select using (true);
drop policy if exists admin_categories on public.categories;
create policy admin_categories on public.categories for all to authenticated using (public.est_admin()) with check (public.est_admin());
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
commit;
