# Siminko Market : phase 3, anti-abus (25/12/2026)

## Vérification de la phase 2
Compilation réussie ; tous les scripts passent sur une base locale simulée ; parcours commande puis capture réussi dans Chromium.
Deux remarques : a-executer-phase-2.sql contient deux fois le même bloc (sans effet) ; les fonctions de la phase 2 étaient appelables directement par tous (fermé par la phase 3).

## Fait
- Serveur Cloudflare (worker/index.ts) : seule entrée des visiteurs pour commandes, capture, demandes de prix et newsletter.
- Turnstile sur ces formulaires (vérifié par le serveur) et sur connexion, inscription, mot de passe oublié (vérifié par Supabase).
- Limites (par heure / par 24 h) : commandes 10/30 par visiteur et 5/15 par téléphone ; demandes 5/20 et 3/10 ; newsletter 5/20 par visiteur.
- Limite globale de 30 commandes par heure supprimée.
- Capture : commande existante avec son jeton, un fichier, 5 Mo, type lu dans le fichier. Plus de dépôt libre.
- Ménage chaque nuit des captures orphelines. Les captures antérieures à l'installation et celles des commandes supprimées sont gardées.
- Droits d'écriture directs retirés (correctif-06).

## Testé
npm run build ; wrangler deploy --dry-run ; 41 essais d'attaque (serveur + PostgreSQL + PostgREST ; Turnstile, stockage et comptes simulés) ; retour arrière SQL ; dans Chromium : commande, capture, newsletter, demande de prix.

## Non testé
Vrai Turnstile, vraie base, vrai stockage, déploiement, tâche de nuit chez Cloudflare, connexion et inscription avec Captcha, /admin, téléphone réel, script PowerShell, wrangler rollback.

## Vos actions, dans cet ordre
1. Supabase > SQL Editor : a-executer-phase-2.sql (si pas encore fait), puis correctif-05-anti-abus.sql.
2. Cloudflare > Turnstile > Add widget, mode Managed, avec l'adresse de votre boutique. Vous obtenez une clé de site (publique) et une clé secrète.
3. Dans le fichier .env.local du projet, ajoutez : VITE_TURNSTILE_SITE_KEY=votre_cle_de_site
4. Lancez le script PowerShell. Il demande la clé secrète Supabase (Project Settings > API Keys : secret, ou service_role) et la clé secrète Turnstile. Ne les écrivez dans aucun fichier. Les commandes ne passent qu'après cette saisie.
5. Faites une commande d'essai.
6. Supabase > Authentication > Attack Protection : activez Captcha, fournisseur Turnstile, avec la clé secrète. Testez la connexion à /admin.
7. SQL Editor : correctif-06-fermer-acces-directs.sql. Il remplace le correctif-03.

Ne relancez plus les anciens scripts (preuve, mise-a-jour-admin, demandes, variantes, phase 2) : ils rouvriraient les accès. En cas de doute, relancez correctif-06.

## Revenir en arrière
retour-arriere-phase-3.sql, désactiver le Captcha dans Supabase, puis `npx wrangler rollback`.

## À savoir
- En Guinée ou au Sénégal, plusieurs clients mobiles peuvent partager la même adresse IP. Si de vrais clients voient « Trop d'essais », il faudra relever les limites.
- Quelqu'un qui connaît votre numéro de client peut épuiser son quota pendant une heure.
- Messagerie et avis restent écrits directement par les comptes connectés (inscription désormais protégée). Le suivi est traité en phase 4.
- La politique de confidentialité devra mentionner Turnstile (phase 7).
- Anciennes captures sans commande (à regarder, ce sont peut-être des paiements) :
  select name, created_at from storage.objects o where bucket_id='preuves' and not exists (select 1 from public.commandes c where c.preuve=o.name);
