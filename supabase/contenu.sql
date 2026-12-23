-- Textes de la boutique modifiables depuis /admin. Peut être relancé sans risque.
begin;
create table if not exists public.contenu (cle text primary key, valeur text not null default '' check (length(valeur) <= 500));
alter table public.contenu enable row level security;
drop policy if exists lire_contenu on public.contenu;
create policy lire_contenu on public.contenu for select using (true);
drop policy if exists admin_contenu on public.contenu;
create policy admin_contenu on public.contenu for all to authenticated using (public.est_admin()) with check (public.est_admin());
grant select on public.contenu to anon, authenticated;
grant insert, update on public.contenu to authenticated;
commit;
