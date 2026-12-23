-- Suivi des achats chez le fournisseur, visible par l'administrateur seul. Peut être relancé sans risque.
begin;
create table if not exists public.achats (
  commande_id bigint not null references public.commandes on delete cascade,
  produit_id bigint not null, taille text not null default '', couleur text not null default '',
  numero_achat text not null default '' check (length(numero_achat) <= 80),
  numero_suivi text not null default '' check (length(numero_suivi) <= 80),
  statut text not null default 'a_acheter' check (statut in ('a_acheter','achete','expedie','recu')),
  modifie_le timestamptz not null default now(),
  primary key (commande_id, produit_id, taille, couleur));
alter table public.achats enable row level security;
drop policy if exists admin_achats on public.achats;
create policy admin_achats on public.achats for all to authenticated using (public.est_admin()) with check (public.est_admin());
revoke all on public.achats from anon, authenticated;
grant select, insert, update on public.achats to authenticated;
commit;
