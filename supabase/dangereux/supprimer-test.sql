-- Efface les articles de test, les 7 articles de démonstration d'origine et les commandes d'essai.
-- Les commandes contenant au moins un vrai article sont conservées.
begin;
create temp table a_effacer on commit drop as
  select id from public.produits p where description = 'Article de test, non disponible à la vente.'
    or (nom in ('Écouteurs sans fil','Batterie externe 20 000 mAh','Baskets légères','Sac bandoulière','Mixeur portable','Lampe solaire','Tondeuse rechargeable') and description = '' and cardinality(photos) = 0
        and not exists (select 1 from public.sources s where s.produit_id = p.id));
delete from public.commandes c
  where exists (select 1 from public.lignes l where l.commande_id = c.id)
    and not exists (select 1 from public.lignes l where l.commande_id = c.id and l.produit_id not in (select id from a_effacer));
delete from public.produits p where p.id in (select id from a_effacer)
  and not exists (select 1 from public.lignes l where l.produit_id = p.id);
commit;
