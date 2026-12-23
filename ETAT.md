# Siminko Market : état par rapport au cahier des charges (23/12/2026)

Le cahier des charges est dans CAHIER-DES-CHARGES.md, sans modification.

## Devises
Le client choisit GNF ou FCFA. Prix saisi en GNF, FCFA calculé par la base avec le taux réglé dans /admin (supabase/devise.sql). Paiement fermé pour un pays sans numéro.

## Modèle de la boutique (précisé par le propriétaire)
Le propriétaire est intermédiaire. Il vérifie chez AliExpress ou Alibaba que l'article est disponible, l'ajoute dans /admin, et les clients commandent dans la boutique. Pas de demande de devis, pas d'import automatique pour l'instant.

| Phase | Fait | Reste |
|---|---|---|
| 1. Architecture et design | Structure React, TypeScript, Tailwind, mobile d'abord | Rien de bloquant |
| 2. Boutique | Accueil, catégories, catalogue (recherche, filtres, tri, disponibilité), fiche produit (photos, description, prix), panier | Réductions modifiables depuis /admin. Variantes (taille, couleur), produits similaires, quantité et délai de livraison : faits |
| 3. Base et backend | Supabase (PostgreSQL, sécurité RLS, fonctions SQL), stockage des photos et preuves | API Worker (nécessaire pour le paiement automatique) |
| 4. Authentification et espace client | Connexion administrateur avec rôle | Inscription, connexion et profil client, historique, notifications. Suivi par numéro et téléphone : fait |
| 5. Administration | Produits (ajout, modification, suppression, photos, prix, rupture), commandes, numéros de paiement | Chiffre d'affaires, clients, produits populaires, statistiques, quantités en stock, catégories modifiables |
| 6. Commandes et paiement | Statuts de commande et de paiement, paiement manuel Orange Money / Wave avec capture, tunnel en 3 étapes | MTN Money, paiement automatique par agrégateur, historique des changements de paiement |
| 7. Fournisseurs et import | Lien source, vendeur, prix d'achat, coût et marge par article (privés), lien d'achat sur chaque commande | Liste de fournisseurs réutilisables, import automatique |
| 8. Optimisation finale | Photos réduites avant envoi | Vitesse, anti-robot, SEO, tests mobiles et automatiques, mentions légales |

## Écarts avec le cahier des charges
- Hébergement : Cloudflare Workers avec fichiers statiques, à la place de Pages + Workers séparés.
- Stockage : Supabase Storage, à la place de Cloudflare R2.
- Dossier réel sur le PC : C:\Users\user\Desktop\Travail\Siminko-Market (et non ...\mamadou\siminko-market).

## À vérifier
- Exécution de supabase/articles.sql, puis devise.sql, puis variantes.sql, puis suivi.sql, et déploiement de cette version.
- Essai réel du paiement et des photos sur téléphone.

## Ordre proposé
Statistiques admin, espace client, paiement automatique, optimisation finale.
