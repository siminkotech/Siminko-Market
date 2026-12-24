-- Ajoute les articles du catalogue CTECHi. Ne supprime et ne cache rien.
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor.
begin;
do $$ begin
  if exists (select 1 from public.produits where photos::text like '%/catalogue-ctechi/%') then
    raise exception 'Catalogue CTECHi déjà importé : rien n''a été modifié.';
  end if;
end $$;

insert into public.categories (slug, nom, icone) values
  ('stations-energie', 'Stations d’énergie', '🔋'), ('panneaux-solaires', 'Panneaux solaires', '☀️'),
  ('onduleurs', 'Onduleurs', '⚡'), ('demarreurs', 'Boosters auto', '🚗')
on conflict (slug) do nothing;

-- Sans prix en GNF et « en rupture » : visibles, mais impossibles à commander.
with ajoutes as (
insert into public.produits (nom, categorie, description, photos, prix, rupture)
select v.nom, v.categorie, v.description, array[v.photo], 1, true from (values
  ('Kit solaire 3 en 1 CTECHi GT-F300D', 'stations-energie', 'Onduleur, contrôleur solaire et batterie LiFePO4.
Puissance : 300 W (pointe 600 W). Capacité : 1004,8 Wh.
Sortie secteur : 220-240 V (50 Hz). Sortie USB-A : 5 W.
Entrée secteur : 300 W. Entrée solaire : 11-55 V, 10 A, 300 W max.
Poids : 11 kg. Taille : 300 x 240 x 140 mm.
Panneau solaire non compris.', '/catalogue-ctechi/gt-f300d.webp'),
  ('Kit solaire 3 en 1 CTECHi GT-F500D', 'stations-energie', 'Onduleur, contrôleur solaire et batterie LiFePO4.
Puissance : 500 W (pointe 1000 W). Capacité : 1004,8 Wh.
Sortie secteur : 220-240 V (50 Hz) ou 100-120 V (50/60 Hz). Sortie USB-A : 5 W.
Entrée secteur : 500 W. Entrée solaire : 11-55 V, 10 A, 300 W max.
Poids : 11 kg. Taille : 300 x 240 x 140 mm.
Panneau solaire non compris.', '/catalogue-ctechi/gt-f500d.webp'),
  ('Kit solaire 3 en 1 CTECHi GT-F300D2', 'stations-energie', 'Onduleur, contrôleur solaire et batterie LiFePO4.
Puissance : 300 W (pointe 600 W). Capacité : 2009,6 Wh.
Sortie secteur : 220-240 V (50 Hz). Sortie USB-A : 5 W.
Entrée secteur : 300 W. Entrée solaire : 11-55 V, 10 A, 300 W max.
Poids : 19 kg. Taille : 280 x 280 x 220 mm.
Panneau solaire non compris.', '/catalogue-ctechi/gt-f300d2.webp'),
  ('Kit solaire 3 en 1 CTECHi GT-F500D2', 'stations-energie', 'Onduleur, contrôleur solaire et batterie LiFePO4.
Puissance : 500 W (pointe 1000 W). Capacité : 2009,6 Wh.
Sortie secteur : 220-240 V (50 Hz) ou 100-120 V (50/60 Hz). Sortie USB-A : 5 W.
Entrée secteur : 500 W. Entrée solaire : 11-55 V, 10 A, 300 W max.
Poids : 19 kg. Taille : 280 x 280 x 220 mm.
Panneau solaire non compris.', '/catalogue-ctechi/gt-f500d2.webp'),
  ('Kit solaire 3 en 1 CTECHi GT-F1000D2', 'stations-energie', 'Onduleur, contrôleur solaire et batterie LiFePO4.
Puissance : 1000 W (pointe 2000 W). Capacité : 2009,6 Wh.
Sortie secteur : 220-240 V (50 Hz) ou 100-120 V (50/60 Hz). Sortie USB-A : 5 W.
Entrée secteur : 1000 W. Entrée solaire : 11-55 V, 10 A, 550 W max.
Poids : 19 kg. Taille : 280 x 280 x 220 mm.
Panneau solaire non compris.', '/catalogue-ctechi/gt-f1000d2.webp'),
  ('Station d’énergie CTECHi GT280', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 280 W (pointe 480 W). Capacité : 192 / 230 / 307 / 384 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 2,6 à 4 kg. Taille : 242 x 88 x 205 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt280.webp'),
  ('Station d’énergie CTECHi CT-F300D', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 300 W (pointe 500 W). Capacité : 896 / 1004 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 9,2 kg. Taille : 305 x 127 x 214 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/ct-f300d.webp'),
  ('Station d’énergie CTECHi GT500', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 500 W (pointe 1000 W). Capacité : 345 / 518 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 6,6 à 7 kg. Taille : 284 x 161 x 230 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt500.webp'),
  ('Station d’énergie CTECHi GT1200', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 1200 W (pointe 2500 W). Capacité : 1008 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 11,8 kg. Taille : 400 x 210 x 290 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt1200.webp'),
  ('Station d’énergie CTECHi GT1500', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 1500 W (pointe 2500 W). Capacité : 1008 / 1209 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 14,9 à 17 kg. Taille : 400 x 210 x 290 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt1500.webp'),
  ('Station d’énergie CTECHi GT2400', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 2400 W (pointe 4800 W). Capacité : 2048 Wh.
Sortie secteur : à confirmer.
Poids : 22,5 kg. Taille : 392 x 279 x 323 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt2400.webp'),
  ('Station d’énergie CTECHi GT200', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 200 W (pointe 400 W). Capacité : 192 / 230 / 307 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 3,1 à 4 kg. Taille : 242 x 88 x 205 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt200.webp'),
  ('Station d’énergie CTECHi GT300', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 300 W (pointe 450 W). Capacité : 307 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 3,82 à 4,4 kg. Taille : 257 x 160 x 165 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt300.webp'),
  ('Station d’énergie CTECHi GT600', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 600 W (pointe 1200 W). Capacité : 384 / 691 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 6,4 à 7,8 kg. Taille : 298 x 174 x 193 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/gt600.webp'),
  ('Station d’énergie CTECHi ST2000', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 2200 W (pointe 4000 W). Capacité : 1536 / 2073 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 23,1 à 27,6 kg. Taille : 411 x 260 x 355 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/st2000.webp'),
  ('Station d’énergie CTECHi CT3000S', 'stations-energie', 'Station portable à batterie LiFePO4.
Puissance : 3000 W (pointe 6000 W). Capacité : 3840 Wh.
Sortie secteur : 220-240 V ou 100-120 V.
Poids : 29 kg. Taille : 570 x 400 x 230 mm.
Avant commande, confirmez la capacité, la tension et le type de prise.', '/catalogue-ctechi/ct3000s.webp'),
  ('Panneau solaire pliable CTECHi SP-10', 'panneaux-solaires', 'Puissance : 10 W. Rendement annoncé : 24 %.
Taille dépliée : 393 x 224 x 3 mm. Poids : 200 g.', '/catalogue-ctechi/sp-10.webp'),
  ('Panneau solaire pliable CTECHi SP-20', 'panneaux-solaires', 'Puissance : 20 W. Rendement annoncé : 24 %.
Taille dépliée : 670 x 217 x 2 mm. Poids : 396 g.', '/catalogue-ctechi/sp-20.webp'),
  ('Panneau solaire pliable CTECHi SP-30', 'panneaux-solaires', 'Puissance : 30 W. Rendement annoncé : 24 %.
Taille dépliée : 904 x 255 x 3 mm. Poids : 580 g.', '/catalogue-ctechi/sp-30.webp'),
  ('Panneau solaire pliable CTECHi SP-40', 'panneaux-solaires', 'Puissance : 40 W. Rendement annoncé : 24 %.
Taille dépliée : 1142 x 250 x 3 mm. Poids : 750 g.', '/catalogue-ctechi/sp-40.webp'),
  ('Panneau solaire pliable CTECHi SP-100', 'panneaux-solaires', 'Puissance : 100 W. Rendement annoncé : 23 %.
Taille dépliée : 1315 x 535 x 6 mm. Poids : 4,5 kg.', '/catalogue-ctechi/sp-100.webp'),
  ('Panneau solaire pliable CTECHi SP-200', 'panneaux-solaires', 'Puissance : 200 W. Rendement annoncé : 23 %.
Taille dépliée : 2435 x 535 x 6 mm. Poids : 7,5 kg.', '/catalogue-ctechi/sp-200.webp'),
  ('Panneau solaire pliable CTECHi SP-300', 'panneaux-solaires', 'Puissance : 300 W. Rendement annoncé : 23 %.
Taille dépliée : 2080 x 910 x 20 mm. Poids : 11,8 kg.', '/catalogue-ctechi/sp-300.webp'),
  ('Panneau solaire souple CTECHi CTSP-200', 'panneaux-solaires', 'Panneau monocristallin 200 W, rendement annoncé 23 % ou plus.
Tension de fonctionnement : 36 V, courant 5,15 A. Circuit ouvert : 43,7 V. Court-circuit : 6,15 A.
Sortie MC4. Taille : 1162 x 1113 mm. Poids : 4,3 kg.', '/catalogue-ctechi/ctsp-200.webp'),
  ('Panneau solaire souple CTECHi CTSP-400', 'panneaux-solaires', 'Panneau monocristallin 400 W, rendement annoncé 23 % ou plus.
Tension de fonctionnement : 54 V, courant 7,4 A. Circuit ouvert : 64,8 V. Court-circuit : 8,9 A.
Sortie MC4. Taille : 2371 x 1001 mm. Poids : 6,35 kg.', '/catalogue-ctechi/ctsp-400.webp'),
  ('Onduleur CTECHi 220 V Li HV C1K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 1 kVA / 900 W.
Batterie intégrée 600 Wh, plus de 40 minutes à demi-charge.
Version tour : 10,8 kg. Version rack : 12,5 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c1k.webp'),
  ('Onduleur CTECHi 220 V Li HV C1KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 1 kVA / 900 W.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 5 kg. Version rack : 6,5 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c1ks.webp'),
  ('Onduleur CTECHi 220 V Li HV C2K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 2 kVA / 1,8 kW.
Batterie intégrée 1000 Wh, plus de 30 minutes à demi-charge.
Version tour : 16,5 kg. Version rack : 21,6 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c2k.webp'),
  ('Onduleur CTECHi 220 V Li HV C2KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 2 kVA / 1,8 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 5,5 kg. Version rack : 6,8 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c2ks.webp'),
  ('Onduleur CTECHi 220 V Li HV C3K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 3 kVA / 2,7 kW.
Batterie intégrée 1000 Wh, plus de 20 minutes à demi-charge.
Version tour : 18 kg. Version rack : 24,5 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c3k.webp'),
  ('Onduleur CTECHi 220 V Li HV C3KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 3 kVA / 2,7 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 7,9 kg. Version rack : 8,2 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c3ks.webp'),
  ('Onduleur CTECHi 220 V Li HV C6KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 6 kVA / 5,4 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 14,8 kg. Version rack : 11,5 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c6ks.webp'),
  ('Onduleur CTECHi 220 V Li HV C10KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 10 kVA / 9 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 16 kg. Version rack : 13,5 kg. Précisez la version voulue.', '/catalogue-ctechi/220v-c10ks.webp'),
  ('Onduleur CTECHi 110 V Li LV C1K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 1 kVA / 900 W.
Batterie intégrée 600 Wh, plus de 40 minutes à demi-charge.
Version tour : 10,8 kg. Version rack : 12,5 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c1k.webp'),
  ('Onduleur CTECHi 110 V Li LV C1KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 1 kVA / 900 W.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 5 kg. Version rack : 6,5 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c1ks.webp'),
  ('Onduleur CTECHi 110 V Li LV C2K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 2 kVA / 1,8 kW.
Batterie intégrée 1000 Wh, plus de 30 minutes à demi-charge.
Version tour : 16,5 kg. Version rack : 21,6 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c2k.webp'),
  ('Onduleur CTECHi 110 V Li LV C2KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 2 kVA / 1,8 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 5,5 kg. Version rack : 6,8 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c2ks.webp'),
  ('Onduleur CTECHi 110 V Li LV C3K', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 3 kVA / 2,7 kW.
Batterie intégrée 1000 Wh, plus de 20 minutes à demi-charge.
Version tour : 18 kg. Version rack : 24,5 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c3k.webp'),
  ('Onduleur CTECHi 110 V Li LV C3KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 3 kVA / 2,7 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 7,9 kg. Version rack : 8,2 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c3ks.webp'),
  ('Onduleur CTECHi 110 V Li LV C6KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 6 kVA / 5,4 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 16 kg. Version rack : 15 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c6ks.webp'),
  ('Onduleur CTECHi 110 V Li LV C10KS', 'onduleurs', 'Onduleur en ligne, sinusoïde pure, 10 kVA / 9 kW.
BATTERIE EXTERNE NON COMPRISE.
Version tour : 26,1 kg. Version rack : 26,1 kg. Précisez la version voulue.
ATTENTION : appareil 110 V. Ne convient pas au réseau 220 V.', '/catalogue-ctechi/110v-c10ks.webp'),
  ('Booster de démarrage CTECHi CT-07', 'demarreurs', 'Batterie 10 000 mAh. Courant de démarrage 600 A, pointe 1200 A.
USB-C 45 W et USB-A. Lampe puissante.
Poids : 410 g. Taille : 176 x 83 x 31,5 mm.', '/catalogue-ctechi/ct-07.webp'),
  ('Booster de démarrage CTECHi CT-22', 'demarreurs', 'Batterie 10 000 mAh. Courant de démarrage 1500 A, pointe 3000 A.
USB-C 45 W et USB-A. Lampe puissante.
Poids : 480 g. Taille : 191 x 89 x 39,5 mm.', '/catalogue-ctechi/ct-22.webp'),
  ('Booster de démarrage CTECHi CT-23', 'demarreurs', 'Batterie 10 000 mAh. Courant de démarrage 1500 A, pointe 3000 A.
USB-C 45 W et USB-A. Lampe puissante.
Poids : 420 g. Taille : 192 x 78 x 41,5 mm.', '/catalogue-ctechi/ct-23.webp'),
  ('Booster et gonfleur CTECHi CTQ-05', 'demarreurs', 'Démarrage 12 V et gonflage des pneus (4 à 150 PSI).
Batterie 10 000 mAh (14 500 mAh en option). Courant 1000 A, 2000 A max.
Moteurs essence jusqu’à 6 L, diesel jusqu’à 3 L.
Poids : 780 g. Taille : 199 x 97 x 50 mm.', '/catalogue-ctechi/ctq-05.webp'),
  ('Booster et gonfleur CTECHi CTQ-08', 'demarreurs', 'Démarrage 12 V et gonflage des pneus (4 à 150 PSI).
Batterie 10 000 mAh (14 500 mAh en option). Courant 1000 A, 2000 A max.
Moteurs essence jusqu’à 6 L, diesel jusqu’à 3 L.
Poids : 780 g. Taille : 199 x 97 x 50 mm.', '/catalogue-ctechi/ctq-08.webp'),
  ('Lampe booster CTECHi CT-06A', 'demarreurs', 'Lampe puissante avec trépied, pensée pour la pêche.
Batterie 10 000 mAh. Courant de démarrage 600 A, pointe 1200 A.
Poids : 355 g. Taille : 227 x 55 x 55 mm.', '/catalogue-ctechi/ct-06a.webp'),
  ('Lampe booster CTECHi CT-06B', 'demarreurs', '4 lampes puissantes, plusieurs modes, avec trépied.
Batterie 10 000 mAh. Courant de démarrage 600 A, pointe 1200 A.
Poids : 355 g. Taille : 227 x 55 x 55 mm.', '/catalogue-ctechi/ct-06b.webp')
) as v(nom, categorie, description, photo)
returning id)
-- Fournisseur, visible par l'administrateur seul.
insert into public.sources (produit_id, fournisseur, lien, contact)
select id, 'autre', 'https://www.ctechipower.com', 'info@ctechi.com.cn' from ajoutes;
commit;

select count(*) as articles_ctechi from public.produits where photos::text like '%/catalogue-ctechi/%';
