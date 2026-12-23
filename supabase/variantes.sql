-- Tailles et couleurs. À exécuter après articles.sql et devise.sql. Peut être relancé sans risque.
begin;
alter table public.produits
  add column if not exists tailles text[] not null default '{}' check (cardinality(tailles) <= 10),
  add column if not exists couleurs text[] not null default '{}' check (cardinality(couleurs) <= 10);
alter table public.lignes
  add column if not exists taille text not null default '',
  add column if not exists couleur text not null default '';
-- Un même article peut figurer deux fois dans une commande, avec des options différentes.
alter table public.lignes drop constraint if exists lignes_pkey;
alter table public.lignes add constraint lignes_pkey primary key (commande_id, produit_id, taille, couleur);

-- Même signature qu'avant : les droits d'exécution sont conservés.
create or replace function public.creer_commande(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_n int;
begin
  if length(trim(p_nom)) not between 2 and 80 or p_telephone !~ '^\+?[0-9 ]{8,20}$'
     or length(trim(p_adresse)) not between 5 and 300 or p_pays is null or p_pays not in ('sn','ci','gn')
     or jsonb_array_length(p_articles) not between 1 and 20 then raise exception 'Informations invalides'; end if;
  if (select count(*) from public.commandes where telephone = p_telephone and creee_le > now() - interval '1 hour') >= 3
     or (select count(*) from public.commandes where creee_le > now() - interval '1 hour') >= 30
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
      -- L'option doit exister sur le produit ; vide si le produit n'en a pas.
      and case when cardinality(p.tailles) = 0 then coalesce(a.taille, '') = '' else coalesce(a.taille, '') = any(p.tailles) end
      and case when cardinality(p.couleurs) = 0 then coalesce(a.couleur, '') = '' else coalesce(a.couleur, '') = any(p.couleurs) end;
  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_articles) then raise exception 'Article indisponible'; end if;
  update public.commandes set total = (select sum(quantite * prix_unitaire) from public.lignes where commande_id = v_id) where id = v_id;
  return v_id;
end $$;
commit;
