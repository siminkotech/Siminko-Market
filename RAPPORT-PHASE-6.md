# Siminko Market : phase 6, administration (26/12/2026)

## Fait
- Commandes et demandes : 20 par page, recherche et filtres (plus de limite à 50 ou 100).
- Clients et achats : toutes les commandes chargées (plus de limite à 500), filtre par pays / par statut.
- Un seul calcul du bénéfice (src/benefice.ts) pour le tableau de bord et les ventes : coût figé à la vente, toutes devises converties en GNF, même période. Le second bloc (Marges.tsx) est supprimé.
- Fiche fournisseur : champs douane, taxes, livraison. Vide = « coût incomplet » ; 0 = aucun frais.
- Une ligne incomplète est exclue du bénéfice. Bouton « compléter » : fige le coût avec la fiche ACTUELLE, après confirmation.
- Période de 365 jours ajoutée.
- Base : supabase/correctif-11-cout-complet.sql.

## Testé
- npm run build : réussi.
- SQL sur PostgreSQL local (schéma réduit) : script relancé deux fois, ancienne ligne incomplète, vente FCFA, coût figé après changement de prix d'achat, accès refusé au visiteur.
- Chromium avec données simulées : même bénéfice au tableau de bord et dans les ventes, pagination des commandes, page Clients, aucune erreur.

## Non testé
Vrai Supabase, site en ligne, vraies recherches et filtres, enregistrement d'une fiche fournisseur, bouton « compléter » à l'écran, mobile.

## Mes actions
1. Lancer deployer-phase-6.ps1 : il copie le SQL, vous le collez dans Supabase > SQL Editor > Run, PUIS vous appuyez sur Entrée.
2. Dans /admin > Produits, pour chaque article : remplir douane, taxes, livraison. Si l'ancien « Transport et douane » contenait la douane, la déplacer dans « Douane » (sinon comptée deux fois).
3. Seulement ensuite, compléter les anciennes ventes.

Au début, les anciennes ventes affichent toutes « coût incomplet » et le bénéfice peut être à 0 : c'est normal.

## Retour arrière
git revert HEAD, git push, npm run build, npx wrangler deploy. Le SQL peut rester : il ne fait qu'ajouter.
