-- « Aujourd'hui » = depuis minuit, heure de Guinée et du Sénégal (UTC).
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
