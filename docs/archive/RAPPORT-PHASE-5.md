# Siminko Market : phase 5, securite du site (26/12/2026)

## Fait
- public/_headers : anti-cadre, nosniff, Referrer-Policy, politique de contenu (Supabase, polices Google, Turnstile).
- Aucun SQL, aucun changement de design.

## Teste
- npm run build : reussi.
- wrangler dev + Chromium, Supabase et Turnstile simules : accueil, catalogue, produit, panier, suivi, compte, ecran de connexion /admin, demande, contact, FAQ. Aucun blocage ; un script d'un autre domaine est bien refuse.

## Non teste
Site en ligne, vrai Supabase, vrai widget Turnstile, pages /admin apres connexion, envoi de photos, paiement complet.

## Mise en ligne
Lancer deployer-phase-5.ps1, puis essayer : images, commande avec capture, messagerie, /admin (ajout d'une photo), verification anti-robot.
Si quelque chose est bloque : F12 > Console, copier la ligne « Content Security Policy ».

## Retour arriere
git revert HEAD, git push, npm run build, npx wrangler deploy.
