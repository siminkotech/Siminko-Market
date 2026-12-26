-- Phase 6. Un seul calcul du bénéfice, coût figé à la vente. Relançable, n'efface rien.
begin;
alter table public.sources
  add column if not exists douane_gnf int check (douane_gnf >= 0),
  add column if not exists taxes_gnf int check (taxes_gnf >= 0),
  add column if not exists livraison_gnf int check (livraison_gnf >= 0);

create table if not exists public.couts (
  commande_id bigint not null references public.commandes on delete cascade,
  produit_id bigint not null, taille text not null, couleur text not null,
  quantite int not null, recette_gnf bigint, cout_gnf bigint,
  primary key (commande_id, produit_id, taille, couleur));
alter table public.couts enable row level security;
revoke all on public.couts from anon, authenticated;
alter table public.couts add column if not exists complet boolean not null default false;

-- Coût unitaire actuel. NULL tant qu'un élément manque (0 est une valeur saisie).
create or replace function public.cout_unitaire(p_produit bigint) returns bigint language sql stable security definer set search_path = '' as $$
  select round(achat_usd * taux)::bigint + frais_gnf + douane_gnf + taxes_gnf + livraison_gnf
  from public.sources where produit_id = p_produit and achat_usd > 0 and taux > 0 $$;

create or replace function public.figer_cout() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_cout bigint := public.cout_unitaire(new.produit_id);
begin
  insert into public.couts (commande_id, produit_id, taille, couleur, quantite, recette_gnf, cout_gnf, complet)
  select new.commande_id, new.produit_id, new.taille, new.couleur, new.quantite,
    round(new.quantite * case when c.devise = 'GNF' then new.prix_unitaire else new.prix_unitaire * public.taux_fcfa() / 1000 end),
    new.quantite * v_cout, v_cout is not null
  from public.commandes c where c.id = new.commande_id
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists figer_cout on public.lignes;
create trigger figer_cout after insert on public.lignes for each row execute function public.figer_cout();

-- Toutes les lignes des ventes payées et non annulées : seule source du bénéfice.
create or replace function public.lignes_vendues()
returns table (commande_id bigint, produit_id bigint, taille text, couleur text, quantite int, client text,
  creee_le timestamptz, recette_gnf bigint, cout_gnf bigint, complet boolean)
language sql stable security definer set search_path = '' as $$
  select l.commande_id, l.produit_id, l.taille, l.couleur, l.quantite, c.nom, c.creee_le,
    coalesce(k.recette_gnf, case when c.devise = 'GNF' then l.quantite::bigint * l.prix_unitaire end),
    k.cout_gnf, coalesce(k.complet and k.recette_gnf is not null, false)
  from public.lignes l
  join public.commandes c on c.id = l.commande_id
  left join public.couts k on k.commande_id = l.commande_id and k.produit_id = l.produit_id and k.taille = l.taille and k.couleur = l.couleur
  where public.est_admin() and c.paiement = 'confirme' and c.statut <> 'annulee'
  order by c.id desc, l.produit_id, l.taille, l.couleur $$;

-- Complète une ligne incomplète avec la fiche fournisseur actuelle. Ne modifie jamais un coût déjà complet.
create or replace function public.completer_cout(p_commande bigint, p_produit bigint, p_taille text, p_couleur text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_cout bigint := public.cout_unitaire(p_produit);
begin
  if not coalesce(public.est_admin(), false) then raise exception 'Réservé à l''administrateur'; end if;
  if v_cout is null then return false; end if;
  insert into public.couts as k (commande_id, produit_id, taille, couleur, quantite, recette_gnf, cout_gnf, complet)
  select l.commande_id, l.produit_id, l.taille, l.couleur, l.quantite,
    round(l.quantite * case when c.devise = 'GNF' then l.prix_unitaire else l.prix_unitaire * public.taux_fcfa() / 1000 end),
    l.quantite * v_cout, true
  from public.lignes l join public.commandes c on c.id = l.commande_id
  where l.commande_id = p_commande and l.produit_id = p_produit and l.taille = p_taille and l.couleur = p_couleur
  on conflict (commande_id, produit_id, taille, couleur) do update
    set cout_gnf = excluded.cout_gnf, recette_gnf = coalesce(k.recette_gnf, excluded.recette_gnf), complet = true
    where not k.complet or k.recette_gnf is null;
  return found;
end $$;

revoke execute on function public.cout_unitaire, public.figer_cout, public.lignes_vendues, public.completer_cout from public, anon, authenticated;
grant execute on function public.lignes_vendues, public.completer_cout to authenticated;
commit;
