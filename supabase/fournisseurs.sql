begin;
create table if not exists public.fournisseurs (
  id bigint generated always as identity primary key,
  nom text not null unique check (length(trim(nom)) between 1 and 80),
  pays text not null default '' check (length(pays) <= 60),
  contact text not null default '' check (length(contact) <= 200),
  site text not null default '' check (site = '' or (site ~ '^https://' and length(site) <= 500)));
alter table public.fournisseurs enable row level security;
drop policy if exists admin_fournisseurs on public.fournisseurs;
create policy admin_fournisseurs on public.fournisseurs for all to authenticated using (public.est_admin()) with check (public.est_admin());
revoke all on public.fournisseurs from anon, authenticated;
grant select, insert, update, delete on public.fournisseurs to authenticated;
alter table public.sources add column if not exists fournisseur_id bigint references public.fournisseurs on delete set null;
commit;
