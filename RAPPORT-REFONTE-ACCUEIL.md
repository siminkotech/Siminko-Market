# Refonte de l'accueil : rapport avant modification (24/12/2026)
Aucun code n'a été modifié pour ce rapport.

## 1. Réutilisés
Layout, Banniere, Grille, Fiche, Avis, Categories, contenu (Paramètres), useBoutique/pays, panierStore, Reseaux, Infos (abonnement), Demande.

## 2. À créer (src/accueil/)
Hero, Avantages, CategoriesPopulaires, Offres, Tendance, Collections, MeilleuresVentes, Pourquoi, Temoignages, Application, Newsletter ; éditeur des sections (activer, ordre).

## 3. Modifiés
pages.tsx, Layout.tsx, Banniere.tsx, contenu.tsx, index.css, index.html (Poppins, Inter).

## 4. Inchangés
Paiement, Panier, Suivi, Compte, Commandes, Admin (sauf ajout de l'éditeur), Demande, Demandes, supabase.ts, stores, schéma existant.

## 5. Risques
En-tête partagé par toutes les pages ; Paramètres (clés existantes à garder) ; polices globales, admin compris ; aucun test automatisé dans le projet ; boutique sans article après tout-a-zero.sql.

## 6. Optimisations
Images WebP avec dimensions, lazy loading, chargement différé de l'admin et des sections basses, une seule requête produits.

## À ne pas afficher sans preuve
Faux avis, notes, statistiques, compte à rebours sans date réelle, « garantie qualité », « retours faciles », « livraison rapide », Visa/PayPal, boutons Google Play/App Store sans application, favoris/vendeur/langue (fonctions absentes).
Sections sans données réelles : masquées.

## Étapes
1) Design (couleurs, polices, boutons, cartes) + en-tête. 2) Hero + avantages. 3) Catégories, collections, produits. 4) Pourquoi, avis, newsletter, pied de page. 5) Sections pilotables dans l'admin. 6) Performance, accessibilité, mobile.
