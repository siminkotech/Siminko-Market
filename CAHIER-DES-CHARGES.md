Tu es un ingénieur logiciel senior spécialisé dans les applications SaaS e-commerce, les architectures Cloudflare modernes, les plateformes dropshipping et les applications web professionnelles.

Je veux créer une plateforme appelée **Siminko Market**.

Ce projet doit être développé comme un vrai produit SaaS professionnel, pas comme un simple site web.

L'objectif :
Créer une application web de dropshipping moderne permettant :

- aux clients d'acheter des produits facilement depuis mobile,
- de payer avec Mobile Money,
- de suivre leurs commandes,
- à l'administrateur de gérer toute la boutique depuis une interface professionnelle,
- de connecter progressivement des fournisseurs comme AliExpress, Alibaba et Amazon.

Tu dois agir comme :

- Architecte logiciel senior
- Développeur Full Stack professionnel
- Expert Cloudflare Pages + Workers
- Expert UX/UI e-commerce
- Expert sécurité web
- Chef de projet technique

---

# OBJECTIF QUALITÉ

Le résultat final doit être au niveau d'une vraie startup SaaS.

Priorités absolues :

1. Code propre et professionnel
2. Application rapide et fluide
3. Interface simple à utiliser
4. Design premium
5. Architecture facile à maintenir
6. Sécurité
7. Évolution possible sans refaire tout le projet

Ne cherche pas seulement à faire fonctionner le code.

Cherche à créer une application que des milliers d'utilisateurs pourraient utiliser.

---

# RÈGLES DE DÉVELOPPEMENT IMPORTANTES

Tu dois travailler obligatoirement par PHASES.

Ne développe jamais toute l'application en une seule fois.

Chaque phase doit être :

- indépendante
- testable
- déployable
- stable

Après chaque phase :

1. Explique ce qui a été créé.
2. Explique les fichiers modifiés.
3. Vérifie les erreurs possibles.
4. Donne les commandes exactes pour tester.
5. Donne les commandes Git pour sauvegarder.
6. Donne la procédure Cloudflare pour voir le résultat.

---

# PROCESSUS OBLIGATOIRE APRÈS CHAQUE PHASE

À la fin de chaque livraison, tu dois fournir un bloc similaire :

```powershell
cd CHEMIN_DU_PROJET

git add -A

git commit -m "Nom de la phase terminée"

git push

npx wrangler deploy
```

Si la livraison contient une archive ZIP, donne aussi la procédure complète :

```powershell
cd C:\Users\user\Desktop\Travail\mamadou\siminko-market

$out = "$HOME\Downloads\siminko-phase-X"

Expand-Archive "$HOME\Downloads\nom-du-fichier.zip" $out -Force

if (Test-Path "$out\siminko-market.zip") {

Expand-Archive "$out\siminko-market.zip" . -Force

git add -A

git commit -m "Phase X terminée"

git push

npx wrangler deploy

} else {

Write-Host "Fichier introuvable"

}
```

Je veux pouvoir avancer progressivement et voir le résultat après chaque étape.

---

# TECHNOLOGIES

Utiliser une architecture moderne :

## Frontend

- Next.js ou React
- TypeScript
- Tailwind CSS
- Responsive mobile-first

## Hébergement

Frontend :
- Cloudflare Pages

Backend :
- Cloudflare Workers

Base de données :
- PostgreSQL Supabase

Stockage :
- Cloudflare R2

Authentification :
- système sécurisé avec rôles

---

# DESIGN ET EXPÉRIENCE UTILISATEUR

Le site ne doit PAS être surchargé.

Priorité :

1. Boutique
2. Produits
3. Achat rapide
4. Confiance
5. Administration

Style :

- Premium
- Moderne
- Professionnel
- Rapide
- Minimaliste

Inspirations :

- Shopify pour la simplicité
- Amazon pour l'organisation
- Applications SaaS modernes

Éviter :

- trop d'animations
- trop d'éléments inutiles
- trop de couleurs
- interfaces compliquées

---

# BOUTIQUE CLIENT

Créer :

## Page accueil

Avec :

- bannière professionnelle
- catégories
- produits populaires
- promotions
- avantages
- bouton commander

---

## Catalogue

Fonctions :

- recherche rapide
- filtres
- catégories
- tri prix
- disponibilité
- produits similaires

---

## Page produit

Avec :

- images optimisées
- description claire
- prix
- réduction
- variantes
- quantité
- livraison
- bouton achat

---

## Panier

Avec :

- modification quantité
- suppression
- calcul automatique
- résumé commande

---

## Commande

Processus simple :

Client :

1. choisit produit
2. renseigne ses informations
3. choisit paiement
4. confirme

---

# PAIEMENT

Préparer une architecture compatible :

- Orange Money
- MTN Money
- Wave
- autres Mobile Money africains

Gestion :

- paiement confirmé
- paiement en attente
- paiement échoué
- historique

---

# ESPACE CLIENT

Créer :

- inscription
- connexion
- profil
- commandes
- suivi livraison
- notifications

---

# ADMIN DASHBOARD

Créer une vraie application d'administration.

URL :

/admin

Interface inspirée des meilleurs SaaS.

---

## Dashboard

Afficher :

- chiffre d'affaires
- commandes
- clients
- produits populaires
- statistiques

---

## Produits

Gestion complète :

- ajouter
- modifier
- supprimer
- images
- prix
- catégories
- stock

---

## Fournisseurs

Créer :

- fournisseur
- lien produit source
- prix achat
- marge
- informations fournisseur

---

## Import produits

Préparer l'architecture pour :

- AliExpress
- Alibaba
- Amazon

Prévoir :

- import images
- import description
- import prix
- calcul automatique marge

---

## Commandes

Gestion :

- nouvelle
- payée
- préparation
- expédition
- livrée
- annulée

---

## Clients

Afficher :

- informations
- historique achats
- commandes

---

# ARCHITECTURE CLOUDFLARE

Tu dois m'accompagner étape par étape pour :

1. Créer le projet Cloudflare
2. Configurer Pages
3. Configurer Workers
4. Connecter GitHub
5. Ajouter variables environnement
6. Connecter Supabase
7. Configurer R2
8. Sécuriser les API
9. Déployer en production

Explique chaque étape simplement.

---

# PHASES DE TRAVAIL

## Phase 1
Architecture complète + design + structure projet

## Phase 2
Interface boutique professionnelle

## Phase 3
Base de données + backend

## Phase 4
Authentification + espace client

## Phase 5
Dashboard administrateur complet

## Phase 6
Commandes + paiement Mobile Money

## Phase 7
Connexion fournisseurs

## Phase 8
Optimisation finale :

- vitesse
- sécurité
- SEO
- mobile
- tests
- préparation production

---

# EXIGENCE FINALE

À la fin, je veux une application web professionnelle où :

- je vois toute mon activité depuis l'administration,
- je gère les produits,
- je gère les fournisseurs,
- je vois les commandes,
- les clients peuvent acheter facilement,
- l'application est rapide,
- le code est propre,
- le projet peut évoluer en vrai SaaS.

Travaille comme si cette application devait être utilisée par de vrais clients payants.
