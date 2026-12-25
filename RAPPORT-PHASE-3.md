# Siminko Market : phase 3, anti-abus (25/12/2026)

## Fait
- worker/index.ts : seule entrée des visiteurs pour commandes, dépôt, capture, annulation, demandes de prix et newsletter.
- Turnstile vérifié par le serveur (commande, demande, newsletter) et par Supabase (inscription, connexion, mot de passe oublié, /admin).
- Limites : commandes 20/h par adresse et 5/h par téléphone ; demandes 10/h et 5/jour ; newsletter 10/h. Plus de limite globale.
- Capture : commande existante et jeton exigés, un fichier par commande, 5 Mo, type lu dans le fichier. Nettoyage chaque nuit.
- SQL : correctif-05 (ajouts), correctif-06 (fermeture), correctif-07 (retour arrière).

## Testé
- npm run build : réussi (avertissement : fichier principal de 540 Ko).
- Fonction serveur + SQL sur un PostgreSQL 16 local avec un Supabase imité, 16 tests réussis : commande, robot refusé, dépôt, capture, annulation, demande de prix, newsletter en double, limite de 5 commandes par heure et par téléphone, nettoyage, écritures directes refusées après le correctif 06, retour arrière puis nouvelle fermeture.
- Aucun défaut trouvé dans le code du site.

## Non testé
Vrai Supabase (ordre réel des anciens SQL inconnu), vrai stockage, navigateur, widget Turnstile, déploiement, script PowerShell.

## Mise en ligne (dans cet ordre)
1. Cloudflare > Turnstile : vérifier que le domaine siminko-market.santeviatunis216.workers.dev est autorisé pour la clé.
2. Supabase > SQL Editor : supabase/correctif-05-fonction-serveur.sql
3. Lancer deployer-phase-3.ps1 (il demande les secrets la première fois). Les commandes échouent entre le déploiement et la saisie des secrets.
4. Passer une commande d'essai avec capture, une demande de prix, une inscription newsletter.
5. Si tout passe : supabase/correctif-06-fermer-ecritures-directes.sql. Avant cette étape, les écritures directes restent ouvertes.
6. Supabase > Authentication > Attack Protection : activer CAPTCHA, fournisseur Turnstile, coller la clé secrète. Puis essayer la connexion /admin.

## Retour arrière
Désactiver le CAPTCHA dans Supabase, exécuter correctif-07, puis redéployer la version précédente (git revert, npm run build, npx wrangler deploy).

## Attention
- Ne jamais relancer les anciens fichiers SQL : ils peuvent rouvrir des droits ou remettre la limite globale.
- Quelqu'un qui connaît un numéro peut bloquer ses commandes pendant une heure en faisant 5 essais.
- Phase 7 : mentionner Turnstile dans la politique de confidentialité.
- Si le correctif 05 signale une table ou une fonction absente, rien n'est modifié : envoyer le message d'erreur exact.
