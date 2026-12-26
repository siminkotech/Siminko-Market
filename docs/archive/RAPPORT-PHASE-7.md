# Siminko Market : phase 7, textes légaux (26/12/2026)

## Fait
- /admin > Paramètres > Informations légales : éditeur, immatriculation, adresse, contact, livraison, annulation, retours, remboursements, conservation (3000 caractères). Un champ vide reste caché sur le site ; la liste des champs vides s'affiche dans /admin.
- Mention de l'assistant IA retirée ; Turnstile ajouté à la confidentialité ; aide « suivi » corrigée (numéro + code).
- supabase/correctif-12-textes-legaux.sql.

## Testé
Compilation, SQL en local (relancé deux fois, texte personnalisé conservé), pages et paramètres dans Chromium avec données simulées.

## Non testé
Vrai Supabase, site en ligne, enregistrement des paramètres.

## Reste à faire par vous
La phase n'est terminée qu'une fois les champs remplis. Si vous aviez déjà modifié les textes, relisez-les.

## À faire vérifier par un juriste
Mentions obligatoires en Guinée, au Sénégal et en Côte d'Ivoire ; droit de rétractation et remboursements ; protection des données (durée, déclaration auprès des autorités) ; usage des marques et photos.

## Retour arrière
git revert HEAD, git push, npm run build, npx wrangler deploy. Le SQL peut rester.
