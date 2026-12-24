# Siminko Market : phase 2 et suppression de commande (25/12/2026)

## Décision
Phase 1 annulée : le propriétaire modifie lui-même les prix dans /admin.

## Fait
- La commande est enregistrée avant le paiement ; la capture est jointe ensuite et l'envoi peut être refait.
- Sans capture ni dépôt signalé, elle est annulée après 24 h.
- /admin > Commandes : bouton « Supprimer la commande » avec confirmation. Une copie est gardée dans la base (schéma sauvegarde) ; la capture reste dans le stockage.

## Testé
npm run build, SQL sur base locale simulée, parcours de paiement dans Chromium avec base simulée.

## Non testé
Vraie base, déploiement, téléphone réel, bouton de suppression dans un navigateur.

## Attention
- Les prix au hasard restent commandables tant qu'ils ne sont pas modifiés.
- La création de commandes ne demande plus de capture : le blocage par fausses commandes est plus facile jusqu'à la phase 3.

## Mise en ligne
1. SQL Editor : supabase/a-executer-phase-2.sql
2. Déployer.
3. SQL Editor : supabase/correctif-03-fermer-ancien-paiement.sql
