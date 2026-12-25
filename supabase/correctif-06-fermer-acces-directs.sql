-- Phase 3, étape 4. APRÈS le déploiement et l'activation du Captcha. Ferme les accès directs. Relançable.
-- Ensuite, ne plus relancer les anciens scripts (preuve, mise-a-jour-admin, demandes, phase 2) : ils rouvriraient les accès.
begin;
do $$ begin
  if to_regprocedure('public.commander_serveur(text,uuid,jsonb,text,text,text,text)') is null
  then raise exception 'Exécutez d''abord correctif-05-anti-abus.sql'; end if;
end $$;

-- Sans la limite globale de 30 commandes par heure (les limites sont dans commander_serveur).
create or replace function public.creer_commande(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_n int;
begin
  if length(trim(p_nom)) not between 2 and 80 or p_telephone !~ '^\+?[0-9 ]{8,20}$'
     or length(trim(p_adresse)) not between 5 and 300 or p_pays is null or p_pays not in ('sn','ci','gn')
     or jsonb_array_length(p_articles) not between 1 and 20 then raise exception 'Informations invalides'; end if;
  insert into public.commandes (client_id, nom, telephone, adresse, pays, devise, paiement_mode)
    values (auth.uid(), p_nom, p_telephone, p_adresse, p_pays,
      case when p_pays = 'gn' then 'GNF' else 'FCFA' end, case when p_pays = 'gn' then 'orange' else 'wave' end)
    returning id into v_id;
  insert into public.lignes (commande_id, produit_id, quantite, prix_unitaire, taille, couleur)
    select v_id, p.id, a.quantite, case when p_pays = 'gn' then p.prix_gnf else p.prix end,
      coalesce(a.taille, ''), coalesce(a.couleur, '')
    from jsonb_to_recordset(p_articles) as a(produit_id bigint, quantite int, taille text, couleur text)
    join public.produits p on p.id = a.produit_id and not p.rupture and (p_pays <> 'gn' or p.prix_gnf is not null)
      -- L'option doit exister sur le produit ; vide si le produit n'en a pas.
      and case when cardinality(p.tailles) = 0 then coalesce(a.taille, '') = '' else coalesce(a.taille, '') = any(p.tailles) end
      and case when cardinality(p.couleurs) = 0 then coalesce(a.couleur, '') = '' else coalesce(a.couleur, '') = any(p.couleurs) end;
  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_articles) then raise exception 'Article indisponible'; end if;
  update public.commandes set total = (select sum(quantite * prix_unitaire) from public.lignes where commande_id = v_id) where id = v_id;
  return v_id;
end $$;

revoke execute on function public.creer_commande, public.commander_avec_preuve, public.creer_commande_attente,
  public.signaler_depot, public.joindre_preuve, public.annuler_attente from public, anon, authenticated;

drop policy if exists envoyer_demande on public.demandes;
revoke insert on public.demandes from anon, authenticated;
drop policy if exists sabonner on public.abonnes;
revoke insert on public.abonnes from anon, authenticated;
-- Plus aucun dépôt de fichier direct : la capture passe par le serveur.
drop policy if exists envoyer_preuve on storage.objects;
commit;
