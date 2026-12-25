-- Phase 3, étape 1. À exécuter AVANT de déployer. Relançable, n'efface aucune donnée de la boutique.
begin;
create table if not exists public.limites (cle text not null, cree_le timestamptz not null default now());
create index if not exists limites_cle on public.limites (cle, cree_le);
alter table public.limites enable row level security;
revoke all on public.limites from anon, authenticated;

create or replace function public.api_limiter(p_cle text, p_max int, p_secondes int)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(p_cle));
  if (select count(*) from public.limites where cle = p_cle and cree_le > now() - make_interval(secs => p_secondes)) >= p_max
    then return false; end if;
  insert into public.limites (cle) values (p_cle);
  return true;
end $$;

-- Même fonction qu'avant, sans la limite globale de 30 commandes par heure.
-- La limite par téléphone compte les chiffres seuls : espaces et indicatif ne la contournent pas.
create or replace function public.creer_commande(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_n int;
begin
  if length(trim(p_nom)) not between 2 and 80 or p_telephone !~ '^\+?[0-9 ]{8,20}$'
     or length(trim(p_adresse)) not between 5 and 300 or p_pays is null or p_pays not in ('sn','ci','gn')
     or jsonb_array_length(p_articles) not between 1 and 20
     then raise exception 'Informations invalides'; end if;
  if (select count(*) from public.commandes where creee_le > now() - interval '1 hour'
        and right(regexp_replace(telephone, '[^0-9]', '', 'g'), 8) = right(regexp_replace(p_telephone, '[^0-9]', '', 'g'), 8)) >= 5
     then raise exception 'Trop de commandes'; end if;
  insert into public.commandes (client_id, nom, telephone, adresse, pays, devise, paiement_mode)
    values (auth.uid(), p_nom, p_telephone, p_adresse, p_pays,
      case when p_pays = 'gn' then 'GNF' else 'FCFA' end, case when p_pays = 'gn' then 'orange' else 'wave' end)
    returning id into v_id;
  insert into public.lignes (commande_id, produit_id, quantite, prix_unitaire, taille, couleur)
    select v_id, p.id, a.quantite, case when p_pays = 'gn' then p.prix_gnf else p.prix end,
      coalesce(a.taille, ''), coalesce(a.couleur, '')
    from jsonb_to_recordset(p_articles) as a(produit_id bigint, quantite int, taille text, couleur text)
    join public.produits p on p.id = a.produit_id and not p.rupture and (p_pays <> 'gn' or p.prix_gnf is not null)
      and case when cardinality(p.tailles) = 0 then coalesce(a.taille, '') = '' else coalesce(a.taille, '') = any(p.tailles) end
      and case when cardinality(p.couleurs) = 0 then coalesce(a.couleur, '') = '' else coalesce(a.couleur, '') = any(p.couleurs) end;
  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_articles) then raise exception 'Article indisponible'; end if;
  update public.commandes set total = (select sum(quantite * prix_unitaire) from public.lignes where commande_id = v_id) where id = v_id;
  return v_id;
end $$;

create or replace function public.api_commande(p_client uuid, p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_res jsonb;
begin
  v_res := public.creer_commande_attente(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  if p_client is not null then
    update public.commandes set client_id = p_client where id = (v_res->>'id')::bigint;
  end if;
  return v_res;
end $$;

create or replace function public.api_etat_preuve(p_id bigint, p_jeton uuid)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select case when preuve is null then 'a_joindre' else 'jointe' end
    from public.commandes where id = p_id and jeton = p_jeton), 'absente') $$;

-- Captures sans commande (ni commande supprimée gardée en copie), vieilles de plus d'un jour.
create or replace function public.api_orphelins()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.limites where cree_le < now() - interval '2 days';
  return (select coalesce(jsonb_agg(name), '[]') from (
    select o.name from storage.objects o where o.bucket_id = 'preuves' and o.created_at < now() - interval '1 day'
      and not exists (select 1 from public.commandes c where c.preuve = o.name)
      and not exists (select 1 from sauvegarde.commandes_supprimees s where s.commande->>'preuve' = o.name)
    limit 100) x);
end $$;

revoke execute on function public.api_limiter, public.api_commande, public.api_etat_preuve, public.api_orphelins from public, anon, authenticated;
grant execute on function public.api_limiter, public.api_commande, public.api_etat_preuve, public.api_orphelins,
  public.signaler_depot, public.joindre_preuve, public.annuler_attente to service_role;
grant insert on public.demandes, public.abonnes to service_role;
commit;
