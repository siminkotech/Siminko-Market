-- DÉFINITIF : efface TOUS les articles, TOUTES les commandes et les anciennes sauvegardes,
-- puis ajoute les 9 articles de mode. À exécuter UNE SEULE FOIS.
begin;
alter table public.produits add column if not exists archive boolean not null default false;
do $$ begin
  if exists (select 1 from public.produits where photos::text like '%/catalogue/mode-%') then
    raise exception 'Déjà exécuté : rien n''a été modifié.';
  end if;
end $$;
delete from public.commandes where id > 0;
delete from public.produits where id > 0;
alter table public.commandes alter column id restart with 1;
drop schema if exists sauvegarde cascade;
drop schema if exists sauvegarde_raz cascade;
insert into public.categories (slug, nom, icone) values
  ('ensembles','Ensembles','👕'), ('pantalons','Pantalons','👖'), ('vestes','Vestes','🧥')
on conflict (slug) do nothing;
insert into public.produits (nom, categorie, description, photos, prix, rupture)
select v.nom, v.categorie, v.description, array[v.photo], 1, true from (values
  ('Ensemble jean texturé rouge et bleu', 'ensembles', 'Veste boutonnée et pantalon droit assortis, denim à motif effiloché.', '/catalogue/mode-ensemble-jean-rouge.webp'),
  ('Ensemble cargo en jean bleu', 'ensembles', 'Veste zippée et pantalon cargo à poches, denim bleu à effet déchiré.', '/catalogue/mode-ensemble-cargo-bleu.webp'),
  ('Ensemble jean clair délavé', 'ensembles', 'Veste boutonnée et pantalon droit, denim clair à motif ajouré.', '/catalogue/mode-ensemble-jean-clair.webp'),
  ('Tenue denim bleu', 'ensembles', 'Présentation : veste en jean, col roulé, jean et bottines. Précisez ici les pièces vendues.', '/catalogue/mode-tenue-denim-bleu.webp'),
  ('Survêtement bleu ciel', 'ensembles', 'Sweat à capuche et pantalon ample à liserés noirs.', '/catalogue/mode-survetement-bleu-ciel.webp'),
  ('Jogging large dégradé bordeaux', 'pantalons', 'Pantalon femme à jambes larges, taille élastique, lignes ondulées sur les côtés.', '/catalogue/mode-jogging-degrade.webp'),
  ('Jogging large à bandes rouges', 'pantalons', 'Pantalon ample gris clair, bandes latérales rouges et noires, cordon de serrage.', '/catalogue/mode-jogging-bandes.webp'),
  ('Veste courte bordeaux aspect cuir', 'vestes', 'Col montant, fermeture croisée à pressions, taille élastique. Matière à confirmer.', '/catalogue/mode-veste-bordeaux.webp'),
  ('Chemise dégradée verte et pantalon blanc', 'ensembles', 'Chemise vert et blanc avec pantalon à pinces. Précisez si le tee-shirt est inclus.', '/catalogue/mode-chemise-pantalon-vert.webp')
) as v(nom, categorie, description, photo);
delete from public.categories c where c.slug in ('stylets','claviers','accessoires')
  and not exists (select 1 from public.produits p where p.categorie = c.slug);
commit;
select nom, categorie from public.produits order by id;
