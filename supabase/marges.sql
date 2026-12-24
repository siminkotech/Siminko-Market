begin;
-- Table séparée : les clients ne doivent jamais voir les coûts.
create table if not exists public.couts (
  commande_id bigint not null references public.commandes on delete cascade,
  produit_id bigint not null, taille text not null, couleur text not null,
  quantite int not null, recette_gnf bigint, cout_gnf bigint,
  primary key (commande_id, produit_id, taille, couleur));
alter table public.couts enable row level security;
revoke all on public.couts from anon, authenticated;

create or replace function public.figer_cout() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.couts
  select new.commande_id, new.produit_id, new.taille, new.couleur, new.quantite,
    round(new.quantite * case when c.devise = 'GNF' then new.prix_unitaire else new.prix_unitaire * public.taux_fcfa() / 1000 end),
    (select new.quantite * (round(s.achat_usd * s.taux) + s.frais_gnf) from public.sources s where s.produit_id = new.produit_id and s.achat_usd > 0 and s.taux > 0)
  from public.commandes c where c.id = new.commande_id
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists figer_cout on public.lignes;
create trigger figer_cout after insert on public.lignes for each row execute function public.figer_cout();

-- Ventes payées et non annulées. Le bénéfice ne compte que les lignes dont le coût est connu.
create or replace function public.stats_marges(p_jours int) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'recette', coalesce(sum(k.recette_gnf) filter (where k.cout_gnf is not null), 0),
    'cout', coalesce(sum(k.cout_gnf) filter (where k.recette_gnf is not null), 0),
    'sans_cout', count(*) filter (where k.cout_gnf is null or k.recette_gnf is null))
  from public.couts k join public.commandes c on c.id = k.commande_id
  where public.est_admin() and c.paiement = 'confirme' and c.statut <> 'annulee'
    and c.creee_le >= date_trunc('day', now(), 'UTC') - make_interval(days => p_jours - 1) $$;
revoke execute on function public.stats_marges from public, anon;
grant execute on function public.stats_marges to authenticated;
commit;
