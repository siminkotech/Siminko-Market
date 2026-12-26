# Siminko Market : phase 4, suivi des commandes (26/12/2026)

## Fait
- Code secret de 8 caractères par commande (anciennes comprises).
- Suivi et rattachement à un compte : numéro + code. Le téléphone ne suffit plus.
- 10 essais faux par heure et par compte : un inconnu ne bloque pas le vrai client.
- Code affiché au paiement, dans le message WhatsApp, dans « Mon compte » et dans /admin.

## Testé
- npm run build : réussi.
- SQL sur PostgreSQL 16 avec une base imitée et simplifiée : relance du correctif 08, ancien et nouveau code, 10 essais faux puis blocage, autre compte non bloqué, rattachement, correctifs 09 et 10.
- Phase 3 : le build passe. Ses 16 tests n'ont pas été relancés.

## Non testé
Vrai Supabase, navigateur, déploiement, script PowerShell, site en ligne.

## Mise en ligne (dans cet ordre)
1. Supabase > SQL Editor : supabase/correctif-08-code-suivi.sql
2. deployer-phase-4.ps1
3. Passer une commande, noter le code, la suivre avec un compte. Essayer une ancienne commande avec le code lu dans /admin.
4. Seulement si tout passe : supabase/correctif-09-fermer-ancien-suivi.sql (avant cela, l'ancien suivi par téléphone reste ouvert).

## Retour arrière
Exécuter correctif-10, puis redéployer la version précédente (git revert HEAD, npm run build, npx wrangler deploy).
