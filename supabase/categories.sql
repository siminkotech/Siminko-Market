-- Catégories modifiables depuis /admin. Peut être relancé sans risque.
begin;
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
