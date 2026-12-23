# PROMPT MASTER — SIMINKO MARKET ADMIN PRO
## Refonte complète de l'administration — Fidélité visuelle premium SaaS

Tu es un ingénieur Full Stack Senior, architecte SaaS, expert UX/UI et spécialiste des interfaces professionnelles de gestion e-commerce et dropshipping.
Tu travailles sur le projet existant **SIMINKO MARKET**.
Ta mission est de transformer entièrement l'interface `/admin` en une véritable application SaaS de gestion commerciale, avec un niveau de finition comparable aux meilleurs logiciels professionnels du marché.

**IMPORTANT : L'image de référence fournie constitue le modèle visuel obligatoire.**
Je ne veux pas une simple inspiration, ni une interprétation personnelle du design. Je veux retrouver exactement la même organisation visuelle, les mêmes proportions, la même structure, la même disposition des cartes, le même équilibre des espaces, le même style de navigation et la même identité graphique. Tu dois améliorer la qualité d'exécution sans dénaturer le modèle.

# 1. OBJECTIF VISUEL ABSOLU
Reproduire le tableau de bord de l'image de référence avec : une sidebar verticale à gauche ; une barre supérieure horizontale ; une bannière d'accueil violette ; quatre cartes statistiques principales ; un grand graphique d'évolution des ventes ; une section des produits les plus vendus ; une carte de performance globale ; une section de gestion des stocks ; un tableau des dernières commandes ; une section des activités récentes ; un pied de page professionnel.
L'ensemble doit apparaître dès l'ouverture de `/admin`.
Sur ordinateur, reprendre la composition générale de la référence : les principaux blocs doivent être visibles simultanément dans la zone de travail, sans devoir parcourir plusieurs pages pour découvrir les informations essentielles.
Ne pas transformer cette interface en une succession de grandes cartes verticales. Ne pas agrandir inutilement les éléments. Ne pas créer une interface surchargée. La priorité est une excellente densité d'information, une lecture rapide et une présentation élégante.

# 2. IDENTITÉ GRAPHIQUE SIMINKO MARKET
Respecter impérativement les couleurs du logo officiel.
Principales : bleu nuit `#0A102F`, violet principal `#6C2BD9`, violet clair `#A78BFA`, blanc `#FFFFFF`.
Fonctionnelles : vert succès `#10B981`, orange attention `#F59E0B`, rouge erreur `#EF4444`, bleu information `#3B82F6`, gris texte secondaire `#64748B`, gris fond secondaire `#F8F9FD`, bordure `#E8E7F3`.
Règles : le bleu nuit domine la navigation. Le violet est la couleur principale des boutons, actions, graphiques et éléments actifs. Le violet clair sert aux détails, fonds subtils et interactions. Le blanc domine l'espace de travail. Les couleurs fonctionnelles servent uniquement aux états et alertes. Ne pas ajouter de nouvelles couleurs décoratives.

# 3. SIDEBAR — NAVIGATION PROFESSIONNELLE
Sidebar fixe à gauche sur ordinateur. Largeur cible : 240 px. Fond `#0A102F`.
En-tête : logo officiel, nom de la plateforme, mention ADMIN PRO. Le logo conserve ses proportions et sa qualité.
Navigation : 1. Tableau de bord (`layout-dashboard`) 2. Commandes (`shopping-cart`) 3. Produits (`package`) 4. Fournisseurs (`factory`) 5. Achats fournisseurs (`shopping-basket`) 6. Paiements (`wallet`) 7. Marges & Bénéfices (`chart-no-axes-combined`) 8. Catégories (`folder`) 9. Promotions (`badge-percent`) 10. Clients (`users`) 11. Livraisons & Suivi (`truck`) 12. Rapports (`chart-column`) 13. Utilisateurs (`user-round`) 14. Paramètres (`settings`). Icônes Lucide cohérentes.
Effets : fond violet dégradé pour la page active, icône et texte blancs, indicateur actif discret, hover doux, léger déplacement de l'icône au survol, badges de notification, sous-menus déroulants fluides, état actif conservé.
En bas : encart SIMINKO MARKET, profil administrateur, avatar, nom et rôle, menu de profil, bouton de déconnexion. Ne jamais afficher de fausses informations personnelles.

# 4. TOPBAR
Hauteur cible 72 px, fond blanc.
À gauche : recherche globale, placeholder « Rechercher une commande, un produit, un client... », recherche dynamique, résultats par catégories, navigation directe, Ctrl + K, fermeture avec Échap.
À droite : notifications avec badge, sélecteur de langue FR, sélecteur de période, thème clair/sombre, menu administrateur. Les contrôles doivent être fonctionnels et non décoratifs.

# 5. BANNIÈRE D'ACCUEIL
Hauteur cible 100 px. `linear-gradient(110deg, #0A102F, #6C2BD9, #8150F5)`.
« Bonjour [nom administrateur] » — « Voici un aperçu de votre boutique aujourd'hui. »
À droite : illustration élégante du logo, motifs subtils, graphique décoratif, profondeur discrète. Élégante, sans prendre trop de place.

# 6. CARTES STATISTIQUES
Quatre cartes alignées horizontalement sur ordinateur.
1. Chiffre d'affaires : icône wallet, montant total, comparaison, pourcentage, mini graphique, violet.
2. Commandes : total, commandes nouvelles, évolution, mini graphique bleu.
3. Clients : enregistrés ou ayant commandé selon les données disponibles, évolution, mini graphique vert.
4. Bénéfice estimé : revenus, coûts d'achat, frais enregistrés, bénéfice estimé, mini graphique orange.
Chaque carte : fond blanc, bordure légère, coins arrondis, icône dans un cercle coloré très léger, typographie hiérarchisée, chiffres bien visibles, apparition discrète, hover subtil.
Les statistiques proviennent de Supabase. Ne jamais inventer des valeurs. Ne jamais présenter le chiffre d'affaires comme un bénéfice. Le bénéfice est calculé à partir des coûts réellement enregistrés, avec une indication lorsqu'un coût manque.

# 7. ÉVOLUTION DES VENTES
Sélecteur : 7, 30, 90 jours, cette année, période personnalisée.
Courbe violette, points interactifs, zone colorée, grille fine, axes dates et montants, infobulle avec montant exact, comparaison des périodes si possible. Tracé progressif, apparition fluide, transitions au changement de période. Bibliothèque adaptée au projet, une seule.

# 8. PRODUITS LES PLUS VENDUS
À droite du graphique. Cinq premiers : rang, miniature réelle (Supabase Storage), nom, ventes, barre de progression, part des ventes. Bouton « Voir tout → ». Affichage propre sans photo.

# 9. PERFORMANCE GLOBALE
Carte violette : pourcentage d'évolution, comparaison, graphique de progression, bouton « Voir le rapport », dégradé subtil. Ne pas inventer de performance si les données sont insuffisantes.

# 10. GESTION DES STOCKS
Trois catégories : en stock, stock faible, rupture. Nombre de produits, indicateur circulaire, produits à traiter, bouton de réapprovisionnement ou de vérification.
IMPORTANT DROPSHIPPING : ne pas assimiler la disponibilité fournisseur à un stock physique. Distinguer disponibilité fournisseur, disponibilité commerciale, produits indisponibles, commandes en attente d'achat, commandes fournisseurs en cours. Aucune quantité fictive.

# 11. DERNIÈRES COMMANDES
Tableau : numéro, client, montant, statut, date, consultation. Statuts : nouvelle, en attente de paiement, payée, en préparation, expédiée, livrée, annulée, avec pastilles. Pagination, tri, recherche, filtres, navigation vers la commande. Respecter les statuts existants.

# 12. ACTIVITÉS RÉCENTES
Événements réels : nouvelle commande, paiement reçu, expédition, livraison, produit indisponible, nouveau client, modification administrative importante. Icône, description, heure, indicateur visuel. Aucune activité simulée.

# 13. FOURNISSEURS ET ACHATS
Fournisseurs : nom, pays, contact, site, lien, produits associés, historique, suivi.
Achats : commande client associée, fournisseur, produit, coût, date, statut, numéro de suivi, lien d'achat.
Données d'achat et marges privées, jamais exposées sur la boutique.

# 14. TYPOGRAPHIE
Inter ou Manrope. Titres principaux 24-28 px, titres de cartes 15-17 px, chiffres 25-30 px, texte 13-14 px, secondaire 11-12 px. Éviter les textes trop petits, bonne lisibilité, espacements réguliers.

# 15. ICÔNES ET MICRO-INTERACTIONS
Uniquement Lucide, épaisseur homogène, alignement, tailles et couleurs cohérentes. Hover doux, transitions, boutons animés, menus fluides, modales, retour visuel, indicateurs de chargement, skeletons, toasts, confirmation avant suppression. 150 à 250 ms, ease-out, déplacements limités, respect de `prefers-reduced-motion`.

# 16. RESPONSIVE
Le design de référence est conservé sur tous les formats.
Ordinateur : sidebar et barre complètes, quatre cartes alignées, graphiques en colonnes, commandes et activités visibles, composition dense.
Tablette : sidebar rétractable, deux cartes par ligne, graphiques réorganisés, défilement horizontal des tableaux si nécessaire.
Mobile : véritable interface mobile : menu latéral, barre compacte, cartes en grille, graphiques adaptés, tableaux en cartes, grands boutons, formulaires faciles, aucun débordement, modales adaptées, navigation tactile.

# 17. AFFICHAGE IMMÉDIAT
Exigence fondamentale : à l'ouverture de `/admin`, voir immédiatement navigation, bannière, quatre indicateurs, ventes, produits populaires, performance, stocks, dernières commandes, activités. Rien de caché derrière des menus, pas d'écran vide ; le squelette apparaît immédiatement.

# 18. FONCTIONNALITÉS ET DONNÉES
Base Supabase existante, vraies tables et relations, vérifier les structures, respecter les RLS. Prévoir erreurs, chargement, données absentes, valeurs nulles, dates invalides, périodes sans ventes, GNF et FCFA avec le taux existant. Pas de calcul financier sensible uniquement dans le navigateur lorsque la base doit être la source de vérité.

# 19. PROTECTION DU PROJET EXISTANT
Préserver : boutique, catalogue, catégories, produits, variantes, panier, tunnel de commande, paiement manuel Orange Money / Wave, preuves de paiement, suivi, statuts, fournisseurs, conversion GNF / FCFA, authentification admin, sécurité Supabase et RLS.
Ne pas supprimer de fonctionnalité, de table ou de colonne. Ne pas simuler. Ne pas modifier les parcours clients sans nécessité ni les paramètres de production. Ne pas déployer automatiquement.
Architecture : React, TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), Cloudflare Workers avec assets statiques. Pas de migration d'architecture, pas de R2, pas de second backend.

# 20. MÉTHODE
Avant de coder : examiner la structure, la configuration, les composants, les tables, les fonctions et RLS, les pages `/admin`, les dépendances et l'image de référence. Proposer un plan des fichiers. Développer progressivement, réutiliser l'existant, éviter les migrations inutiles ; sinon les documenter et les rendre compatibles.

# 21. CONTRÔLE QUALITÉ
Vérifier TypeScript et build ; tester connexion admin, pages, statistiques, filtres, recherche, tableaux, menus, notifications, résolutions mobile/tablette/ordinateur ; absence de débordement et d'erreurs console ; conservation des fonctions. Comparaison visuelle avec la référence.

# 22. LIVRAISON
Projet complet, ZIP, rapport, liste des fichiers modifiés, migrations SQL, résultats des tests, commandes locales, instructions Git et Cloudflare. Ne jamais déployer sans autorisation explicite.

# DIRECTIVE FINALE
Ne transforme pas SIMINKO MARKET en un tableau de bord générique. Je veux exactement l'organisation et l'identité visuelle de la référence, avec une reproduction soignée des proportions, cartes, sidebar, graphiques, icônes, effets et espacements. Visuellement impressionnant, sobre, rapide, lisible et réellement fonctionnel. SIMINKO MARKET doit ressembler à un véritable logiciel SaaS premium de gestion de dropshipping. Fidélité, fluidité, stabilité et préservation du projet sont prioritaires.
