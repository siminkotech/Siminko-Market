-- Ajoute tailles (à vérifier avec le fournisseur) et couleurs aux 9 articles de mode.
-- Ne touche pas un article dont les tailles sont déjà saisies.
update public.produits p set tailles = array['S','M','L','XL','XXL'], couleurs = array[v.couleur]
from (values
  ('/catalogue/mode-ensemble-jean-rouge.webp', 'Rouge et bleu'),
  ('/catalogue/mode-ensemble-cargo-bleu.webp', 'Bleu'),
  ('/catalogue/mode-ensemble-jean-clair.webp', 'Bleu clair'),
  ('/catalogue/mode-tenue-denim-bleu.webp', 'Bleu'),
  ('/catalogue/mode-survetement-bleu-ciel.webp', 'Bleu ciel'),
  ('/catalogue/mode-jogging-degrade.webp', 'Bordeaux et crème'),
  ('/catalogue/mode-jogging-bandes.webp', 'Gris clair'),
  ('/catalogue/mode-veste-bordeaux.webp', 'Bordeaux'),
  ('/catalogue/mode-chemise-pantalon-vert.webp', 'Vert et blanc')
) as v(photo, couleur)
where v.photo = any(p.photos) and cardinality(p.tailles) = 0;
select nom, tailles, couleurs from public.produits order by categorie, id;
