# Siminko Market : rapport au 23/12/2026

## Le site
Boutique React, TypeScript, Tailwind, Supabase, hébergée sur Cloudflare Workers. Le propriétaire est intermédiaire : il achète chez AliExpress ou Alibaba après la commande du client.

## En place dans le code
- Catalogue, catégories, fiches produits (jusqu'à 4 photos), panier.
- Paiement manuel Orange Money / Wave avec capture, à vérifier par le propriétaire.
- Suivi de commande par le client, administration, calcul des marges.
- Suivi des achats fournisseur (supabase/achats.sql, src/SuiviAchat.tsx).
- Import de 7 articles d'énergie (supabase/catalogue-energie.sql).

## Confirmé par le propriétaire
Suivi des achats fonctionnel et import des 7 articles effectué. L'assistant n'a lui-même ni compilé ni testé le site.

## Reste à faire
- Les 7 articles : annonce exacte, photos autorisées, vrai poids et devis du transitaire avant mise en vente.
- Les 43 autres références : prix, poids et fret manquants.
- Douane, taxes, frais d'arrivée et livraison absents des marges.
- Batteries lithium : accord écrit du transporteur.
- MTN MoMo, paiement automatique, espace client à vérifier, numéro de colis visible par le client, mentions légales, tests sur mobile.

## Installation
1. npm install
2. npm run build
3. npm run deploy

Base existante : ne pas rejouer schema.sql. Base neuve : l'ordre complet des scripts SQL n'a pas été vérifié.

## Ajout du 24/12/2026 : catalogue Ruidian
- 44 articles (31 stylets, 9 claviers, 4 accessoires) : supabase/catalogue-ruidian.sql, images dans public/catalogue. Cette section remplace ce qui précède sur les 7 articles d'énergie et les 43 autres références (retirés par le script).
- Sans prix GNF : « Prix bientôt disponible », commande impossible.
- Anciens articles : supprimés (copie dans le schéma « sauvegarde ») ; ceux liés à une commande sont cachés (colonne produits.archive).
- Photos remplaçables dans /admin. Anciennes images de test et 20-articles.sql retirés.
- Testé : npm run build ; script SQL sur une base PostgreSQL locale avec Supabase simulé. NON testé : vraie base, déploiement, affichage dans un navigateur et sur mobile.
- Script SQL exécuté sur la vraie base (confirmé par le propriétaire) : 44 nouveaux, 3 anciens cachés. Ne pas le relancer. Déploiement à confirmer.

## Étape du 24/12/2026 : accueil, menu, pages, commandes
- Accueil : bloc des catégories retiré, 4 articles à la place.
- Menu : catégories qui ont des articles ; 10 articles par page (?page=2).
- Fluidité : articles gardés en mémoire, retour en haut, fondu court.
- supabase/remise-a-zero-commandes.sql : efface les commandes (copie dans « sauvegarde »), à exécuter une fois.
- Testé : compilation, SQL sur base locale. Non testé : navigateur, mobile, vraie base.

## Étape 3 : accueil et en-tête
- Grande barre de recherche, menu centré sans les catégories (elles restent dans Boutique).
- Accueil réorganisé : bienvenue, 4 articles, comment commander, contact. Police Nunito.
- Testé : compilation. Non testé : affichage dans un navigateur et sur mobile.

## Étape 4 : police de l’admin
- Admin en Nunito, comme la boutique (remplace la demande Times New Roman de PHASES.md).
- Testé : compilation. Non testé : affichage.

## Étape 5
- Boutons « Annuler » à côté des « Enregistrer » de l’admin.
- Paramètres : textes de l’en-tête, menu, accueil, pages d’information et liens des réseaux sociaux (cachés si vides). Nécessite supabase/contenu.sql (déjà dans mise-a-jour-admin.sql).
- Icônes : react-icons 5.5.0. Les 4 articles de l’accueil sont centrés.
- Testé : compilation. Non testé : clics, enregistrement réel, affichage.

## Étape 6 : bannière
- Nouvelle bannière (src/Banniere.tsx, public/banniere-visuel.webp) : logo, violet, textes modifiables dans Paramètres. Une image envoyée dans Paramètres la remplace.
- Testé : compilation. Non testé : affichage.

## Étape 7 : demandes de prix
- /demande (formulaire client), demandes et devis dans /admin > Commandes, envoi par WhatsApp.
- Accueil : deux parcours (sur demande, boutique). Commandes et paiements inchangés.
- SQL : supabase/demandes.sql puis, si voulu, supabase/tout-a-zero.sql (efface articles et commandes).
- Testé : compilation, SQL local. Non testé : affichage, envoi réel. Pas d’anti-spam ni de photo jointe.

## Refonte accueil, étape 1/6 : style et en-tête
- Palette, Poppins/Inter (admin : Inter), boutons et cartes arrondis, nouvel en-tête avec menu Catégories.
- Supabase et configuration Cloudflare non modifiés. Testé : compilation. Non testé : affichage, clics.

## Refonte accueil, étape 2/6 : bannière et avantages
- Bannière avec dégradé, lueurs et deux boutons ; 4 avantages modifiables dans Paramètres.
- Supabase et Cloudflare non modifiés. Testé : compilation. Non testé : affichage.

## Refonte accueil, étape 3/6 : catégories, collections, produits
- Catégories (vide = demande de prix), offres réelles, 4 articles puis Voir plus, collections.
- Meilleures ventes et compte à rebours non ajoutés (pas de données). Supabase et Cloudflare non modifiés.
- Testé : compilation. Non testé : affichage.

## Refonte accueil, étape 4/6
- « Pourquoi nous », vrais avis seulement, newsletter et pied de page restylés.
- Section application mobile non ajoutée (pas d’application). Supabase et Cloudflare non modifiés. Testé : compilation. Non testé : affichage, inscription réelle.

## Refonte accueil, étape 5/6 : sections pilotables
- Admin > Paramètres : activer, désactiver, réordonner (clé « sections » dans la table contenu existante, aucun SQL).
- Newsletter et pied de page non déplaçables. Testé : compilation, lecture de l’ordre. Non testé : clics et enregistrement réel.

## Refonte accueil, étape 6/6 : performance, accessibilité, mobile
- Admin, paiement, compte, suivi, panier, fiche, demande chargés à la demande ; préconnexion des polices ; lien « Aller au contenu ».
- Correctif : bouton caché qui s’affichait sur mobile ; bannière sans recadrage du téléphone.
- Testé avec de fausses données (Chromium, 360 et 1280 px) : accueil, boutique, demande, panier, admin (écran de connexion) sans débordement ni erreur.
- Non testé : vraie base, paiement, vrai téléphone. Supabase et Cloudflare non modifiés.

## 24/12/2026 : accueil sur téléphone, photo, défilement
- Téléphone : texte et espaces réduits, accueil environ 40 % plus court (mesuré à 360 px avec de faux articles). Le menu défile avec la page ; logo et recherche restent en haut.
- Bannière : écran du téléphone redessiné dans public/banniere-visuel.webp.
- Défilement : flou et halos animés retirés, retour en haut immédiat, images décodées à part.
- Testé : compilation ; 15 adresses à 320, 360, 390, 768, 1024 et 1280 px sans débordement ; panier, Voir plus, menu, recherche, pagination (Chromium, fausses données).
- Non testé : vraie base, paiement, envoi des formulaires, admin connecté, vrai téléphone.

## 24/12/2026 : texte et menu
- Boutique : texte un peu plus petit (ordinateur et téléphone), grand titre de l’accueil réduit, menu centré. Texte de l’administration réduit aussi.

## 24/12/2026 : boutique réorganisée
- Cartes plus petites, sans sous-description, tailles ni couleurs. Bouton « Choisir la taille ».
- Boutique : rayons avec nombre d'articles, recherche, tri, stock, filtre par taille, 20 articles par page.
- Fiche : fil d'Ariane, choix de la taille par le client, description, informations, avis, 6 articles similaires.
- Fichiers : src/Grille.tsx, src/Catalogue.tsx, src/Fiche.tsx. Supabase et Cloudflare non modifiés.
- Testé : compilation ; boutique et fiche à 360 et 1280 px avec de faux articles ; taille obligatoire avant l'ajout au panier.
- Non testé : vraie base, paiement, vrai téléphone.

## 24/12/2026 : cartes alignées
- Cadre photo identique (3:4, bords légèrement recadrés), titre sur 2 lignes, bouton Acheter ; prix affiché sur la fiche.
- Fiche : photo contenue dans son cadre, bouton Ajouter au panier toujours visible (grisé si indisponible).
- Testé : 5 vraies photos, faux prix, 360 et 1564 px. Non testé : vraie base, vrai téléphone.

## Étape : filtres à gauche et fenêtre d’achat
- Filtres à gauche sur ordinateur (en haut sur téléphone). « Acheter » ouvre une fenêtre avec 3 vignettes (détails de la photo si l’article en a moins de 4), puis retour à la boutique après ajout.
- Testé : affichage et clics dans un navigateur avec des données d’exemple. Non testé : npm run build (paquets indisponibles), vraie base, déploiement.

## 24/12/2026 : nouveaux articles
- 13 articles du propriétaire : supabase/nouveaux-articles.sql, photos public/catalogue/art-*. À exécuter une fois.
- Anciens articles supprimés (ceux liés à une commande sont cachés). Anciennes photos et scripts « mode » retirés.
- Prix 0 et indisponibles : à saisir dans /admin avec les tailles.

## 24/12/2026 : lot 2
- supabase/ajout-articles-prix.sql : 11 articles, photos public/catalogue/lot2-*. Tous en stock.
- Prix AU HASARD (200 000 à 500 000 GNF) et tailles par défaut : à vérifier avant toute vente.

## 24/12/2026 : comptes, messagerie, assistant
- Commande sans compte inchangée. Suivi et messages : compte obligatoire.
- supabase/messagerie.sql, supabase/functions/assistant/index.ts, src/Fil.tsx, src/Messages.tsx.
- Secrets de la fonction : ANTHROPIC_API_KEY, CALLMEBOT_PHONE, CALLMEBOT_APIKEY, SITE_URL. « Verify JWT » désactivé (vérifié dans le code).
- Non testé en ligne : assistant et alerte WhatsApp.

## 24/12/2026 : IA retirée (aucun service payant)
- La fonction « assistant » n'appelle plus Anthropic : message d'attente + alerte WhatsApp (CallMeBot), une fois par 30 min et par client.
- Fichiers : supabase/functions/assistant/index.ts, src/Fil.tsx, src/Compte.tsx, src/Messages.tsx. Aucun SQL à relancer.
- À faire en ligne : redéployer la fonction dans Supabase, supprimer le secret ANTHROPIC_API_KEY.
