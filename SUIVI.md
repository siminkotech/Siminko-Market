# Siminko Market : suivi (26/12/2026)

Documents de référence : CAHIER-DES-CHARGES.md (inchangé), PROMPT-CORRECTIONS.md (plan en phases). Anciens rapports : docs/archive/.

## État des phases
| Phase | État |
|---|---|
| 0 État réel de la base | non faite |
| 1 Prix et articles | annulée (prix modifiés dans /admin) |
| 2 Commande avant paiement | mise en ligne à confirmer |
| 3 Anti-abus, 4 Suivi | en ligne |
| 5 En-têtes de sécurité | à confirmer |
| 6 Administration, 7 Textes légaux | codées, mise en ligne à confirmer ; champs légaux à remplir |
| 8 Finition | codée, testée en local |
| 9 Vérification en ligne | à faire |

## Phase 8
- supabase/installation.sql : base NEUVE seulement (sans articles de démonstration). Ensuite créer votre compte et mettre son rôle « admin » dans la table profils. Les secrets (Supabase, Cloudflare) restent à configurer à la main.
- Scripts destructifs et retours arrière : supabase/dangereux/.
- npm test : prix, commande, droits d'accès, suivi (base en mémoire).
- Fichier JavaScript principal : 540 Ko → 56 Ko. Les bibliothèques sont dans des fichiers séparés, gardés en cache ; le premier chargement pèse à peu près autant.
- 3 photos ramenées sous 150 Ko.

## Testé
Installation sur base vide (imitation locale de Supabase), 4 tests au vert, compilation, ouverture des pages publiques dans Chromium avec données simulées.

## Non testé
Installation sur un vrai projet Supabase neuf, site en ligne, aspect des 3 photos sur téléphone.

## Retour arrière
git revert HEAD, git push, npm run build, npx wrangler deploy.

## Phase 9 (en cours)
- Fonction « assistant » supprimée à la demande du propriétaire : plus de message automatique ni d’alerte WhatsApp. La messagerie reste.
- Essais sur téléphone : à faire.
