-- DÉFINITIF : supprime les anciens articles et leurs copies de sauvegarde, puis ajoute les 13 nouveaux.
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor.
begin;
alter table public.produits add column if not exists archive boolean not null default false;
do $$ begin
  if exists (select 1 from public.produits where photos::text like '%/catalogue/art-%') then
    raise exception 'Déjà exécuté : rien n''a été modifié.';
  end if;
end $$;

-- Un article présent dans une commande ne peut pas être effacé sans abîmer la commande : il est caché.
update public.produits set archive = true, rupture = true
  where id in (select produit_id from public.lignes);
delete from public.produits where id not in (select produit_id from public.lignes where produit_id is not null);
drop table if exists sauvegarde.produits, sauvegarde.sources, sauvegarde.avis,
  sauvegarde_raz.produits, sauvegarde_raz.sources, sauvegarde_raz.avis;

-- Prix 0 = « Prix bientôt disponible ».
alter table public.produits drop constraint if exists produits_prix_check;
alter table public.produits add constraint produits_prix_check check (prix >= 0);

insert into public.categories (slug, nom, icone) values
  ('chaussures','Chaussures','👞'), ('pantalons','Pantalons','👖'), ('ensembles','Ensembles','👕'),
  ('vestes','Vestes','🧥'), ('robes','Robes','👗'), ('lingerie','Lingerie','👙')
on conflict (slug) do nothing;

insert into public.produits (nom, categorie, description, photos, couleurs, prix, rupture)
select v.nom, v.categorie, v.description, v.photos, v.couleurs, 0, true from (values
  ('Baskets en maille à motif géométrique', 'chaussures', 'Baskets à lacets, dessus en maille à motif géométrique, semelle crantée.', array['/catalogue/art-baskets-blanc.webp','/catalogue/art-baskets-noir.webp'], array['Blanc','Noir et blanc']),
  ('Bottines Timberland jaunes', 'chaussures', 'Bottines montantes à lacets, col rembourré marron, semelle crantée.', array['/catalogue/art-bottes-jaunes-2.webp','/catalogue/art-bottes-jaunes-1.webp'], array['Jaune']),
  ('Bottines montantes noires doublées', 'chaussures', 'Bottines à lacets avec doublure visible au col, semelle crantée.', array['/catalogue/art-bottes-noires.webp'], array['Noir']),
  ('Chaussures de randonnée Adidas orange', 'chaussures', 'Chaussures à semelle crantée, orange et beige, laçage à serrage rapide.', array['/catalogue/art-adidas-orange.webp'], array['Orange']),
  ('Pantalon large blanc à lignes noires', 'pantalons', 'Pantalon ample à taille élastique, lignes noires contrastées.', array['/catalogue/art-pantalon-blanc.webp'], array['Blanc']),
  ('Pantalon large kaki à bandes courbes', 'pantalons', 'Pantalon ample à taille élastique, bandes courbes claires.', array['/catalogue/art-pantalon-kaki.webp'], array['Kaki']),
  ('Pantalon large rose numéro 22', 'pantalons', 'Pantalon ample à cordon, bandes blanches et numéro 22.', array['/catalogue/art-pantalon-rose.webp'], array['Rose']),
  ('Pantalon large noir et rouge', 'pantalons', 'Pantalon ample à cordon, côtés rouges à bandes blanches.', array['/catalogue/art-pantalon-rouge.webp'], array['Noir et rouge']),
  ('Ensemble dégradé bleu et blanc', 'ensembles', 'Veste zippée et pantalon large assortis.', array['/catalogue/art-ensemble-degrade.webp'], array['Bleu et blanc']),
  ('Ensemble en jean camouflage', 'ensembles', 'Veste boutonnée et pantalon cargo à effet déchiré.', array['/catalogue/art-ensemble-camouflage.webp'], array['Camouflage']),
  ('Veste en jean effet patchwork', 'vestes', 'Veste à boutons pression et deux poches à rabat.', array['/catalogue/art-veste-patchwork.webp'], array['Bleu']),
  ('Robe longue marron deux tons', 'robes', 'Robe longue à manches longues, nœud à la taille. Précisez si le collier est inclus.', array['/catalogue/art-robe-marron.webp'], array['Marron']),
  ('Soutien-gorge enveloppant noir', 'lingerie', 'Soutien-gorge à dos large et fermeture à agrafes.', array['/catalogue/art-soutien-gorge-1.webp','/catalogue/art-soutien-gorge-2.webp'], array['Noir'])
) as v(nom, categorie, description, photos, couleurs);

delete from public.categories c where c.slug in ('stylets','claviers','accessoires')
  and not exists (select 1 from public.produits p where p.categorie = c.slug);
commit;
select nom, categorie, archive as cache from public.produits order by archive, id;
