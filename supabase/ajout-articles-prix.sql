-- Ajoute 11 articles, met tous les articles visibles en stock, ajoute les tailles
-- et des prix AU HASARD (200 000 à 500 000 GNF) à ceux qui n'en ont pas.
-- À exécuter UNE SEULE FOIS, après nouveaux-articles.sql.
begin;
do $$ begin
  if exists (select 1 from public.produits where photos::text like '%/catalogue/lot2-%') then
    raise exception 'Déjà exécuté : rien n''a été modifié.';
  end if;
  if public.taux_fcfa() is null then
    raise exception 'Réglez d''abord le taux dans /admin, puis relancez. Rien n''a été modifié.';
  end if;
end $$;

insert into public.categories (slug, nom, icone) values
  ('vestes','Vestes','🧥'), ('ensembles','Ensembles','👕'), ('sport','Sport & Loisirs','⚽')
on conflict (slug) do nothing;

insert into public.produits (nom, categorie, description, photos, couleurs, prix, rupture)
select v.nom, v.categorie, v.description, v.photos, v.couleurs, 0, false from (values
  ('Doudoune à capuche bicolore', 'vestes', 'Doudoune matelassée à capuche, fermeture zippée, empiècements côtelés et deux poches. Inscription sur la poitrine selon le modèle.', array['/catalogue/lot2-doudoune-capuche-1.webp','/catalogue/lot2-doudoune-capuche-2.webp'], array['Beige et marron','Noir','Vert','Vert d''eau','Rose']),
  ('Haltères réglables avec barre de liaison', 'sport', 'Haltères à disques amovibles, avec barre de liaison pour former une longue barre. Poids total à confirmer avant achat.', array['/catalogue/lot2-halteres.webp'], array[]::text[]),
  ('Veste en jean déchirée', 'vestes', 'Veste boutonnée à col, deux poches à rabat, effet déchiré sur les manches. Vendue sans le tee-shirt.', array['/catalogue/lot2-jean-dechire-noir.webp','/catalogue/lot2-jean-dechire-rose.webp'], array['Noir','Rose']),
  ('Doudoune grise à col fourrure', 'vestes', 'Doudoune courte femme, col montant garni de fourrure, fermeture zippée et pressions.', array['/catalogue/lot2-doudoune-grise.webp'], array['Gris']),
  ('Ensemble veste et jean à étoile', 'ensembles', 'Veste imprimée au dos et jean évasé, empiècements à carreaux marron.', array['/catalogue/lot2-ensemble-etoile.webp'], array['Gris et marron']),
  ('Ensemble cargo camel aspect cuir', 'ensembles', 'Veste boutonnée et pantalon évasé à poches multiples. Matière à confirmer.', array['/catalogue/lot2-ensemble-cargo-camel.webp'], array['Camel']),
  ('Survêtement à empiècements blancs', 'ensembles', 'Haut à capuche à col zippé et pantalon ample, coutures apparentes et empiècements blancs.', array['/catalogue/lot2-survetement-patchs.webp'], array['Marron','Bleu marine']),
  ('Ensemble en jean bicolore', 'ensembles', 'Veste courte zippée et jean très large, denim bleu et noir délavé. Ceinture à confirmer.', array['/catalogue/lot2-ensemble-jean-bicolore.webp'], array['Bleu et noir']),
  ('Ensemble en jean brut ample', 'ensembles', 'Veste courte boutonnée et jean large, denim bleu foncé, modèle homme ou femme.', array['/catalogue/lot2-ensemble-jean-brut.webp'], array['Bleu foncé']),
  ('Ensemble en jean à écussons', 'ensembles', 'Veste zippée et jean évasé, dégradé gris et noir avec nombreux écussons.', array['/catalogue/lot2-ensemble-jean-ecussons.webp'], array['Gris et noir']),
  ('Ensemble en jean délavé oversize', 'ensembles', 'Veste ample à pressions et pantalon large, denim à effet vieilli.', array['/catalogue/lot2-ensemble-jean-delave.webp'], array['Bleu délavé'])
) as v(nom, categorie, description, photos, couleurs);

-- Tailles, seulement si aucune n'est saisie. À confirmer avec le fournisseur.
update public.produits set tailles = case
    when categorie = 'chaussures' then array['39','40','41','42','43','44','45']
    when categorie = 'lingerie' then array['85B','85C','90B','90C','95C','95D','100C','100D']
    else array['S','M','L','XL','XXL'] end
  where not archive and cardinality(tailles) = 0
    and categorie in ('chaussures','lingerie','vestes','ensembles','pantalons','robes');

-- Prix au hasard, par pas de 5 000 GNF. Les prix déjà saisis sont conservés.
update public.produits set prix_gnf = 200000 + floor(random() * 61)::int * 5000
  where not archive and (prix_gnf is null or (prix_gnf = 500 and photos::text like '%/catalogue/%'));

update public.produits set rupture = false where not archive;
commit;
select nom, prix_gnf, prix as prix_fcfa, rupture, tailles from public.produits where not archive order by id;
