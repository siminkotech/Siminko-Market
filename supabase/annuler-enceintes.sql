-- Retire les enceintes Leadingplus, et rien d'autre. Peut être relancé sans risque.
begin;
alter table public.produits add column if not exists archive boolean not null default false;

-- Une enceinte présente dans une commande est cachée, pour garder l'historique.
update public.produits p set archive = true, rupture = true
where p.photos::text like '%/catalogue-enceintes/%'
  and exists (select 1 from public.lignes l where l.produit_id = p.id);

-- Les autres sont supprimées.
delete from public.sources s using public.produits p
where s.produit_id = p.id and p.photos::text like '%/catalogue-enceintes/%' and not p.archive;
delete from public.produits p
where p.photos::text like '%/catalogue-enceintes/%' and not p.archive;

delete from public.categories c
where c.slug = 'enceintes' and not exists (select 1 from public.produits p where p.categorie = c.slug);
commit;

select count(*) as enceintes_visibles from public.produits
where photos::text like '%/catalogue-enceintes/%' and not archive;
