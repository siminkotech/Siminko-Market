# Siminko Market : audit du 24/12/2026

## Verdict
La base est saine (prix et totaux calculés par la base, coûts invisibles aux clients), mais la boutique n'est pas prête à vendre : 4 points bloquants.
Aucun code n'a été modifié pendant cet audit.

## Ce qui a été vérifié
- npm run build : réussi (fausses clés Supabase). npm audit : 0 vulnérabilité.
- Scripts SQL exécutés sur un PostgreSQL local avec Supabase simulé, avec essais d'attaque.
- Lecture du code (les fichiers principaux ; certaines pages de la boutique n'ont pas été relues).
- NON vérifié : votre vraie base, le site en ligne, l'affichage, un vrai téléphone, le stockage réel, les e-mails, l'alerte WhatsApp.

## Bloquant (avant toute vente)
1. **Prix au hasard.** supabase/ajout-articles-prix.sql donne des prix entre 200 000 et 500 000 GNF et des tailles par défaut. Saisir les vrais prix, ou mettre ces articles en rupture.
2. **La boutique peut être bloquée par n'importe qui.** Limite de 30 commandes par heure pour TOUS les clients. Essai : 30 fausses commandes, puis le vrai client reçoit « Trop de commandes ». Il a déjà payé à ce moment-là. Correction : anti-robot Cloudflare Turnstile (gratuit) vérifié côté serveur, limite par visiteur.
3. **Paiement avant enregistrement.** Le client envoie l'argent, puis la commande est créée. Si elle échoue (limite, rupture, réseau), il a payé sans commande ; il ne reste que le message WhatsApp. Et si le prix change entre-temps, la base enregistre un autre montant que celui du message. Correction : créer la commande « en attente » avant d'afficher le numéro de paiement.
4. **Textes légaux.** Mentions et conditions de retour « à compléter ». La politique de confidentialité annonce encore un assistant IA qui n'existe plus (vérifier aussi le texte enregistré dans /admin > Paramètres).

## Sécurité, à corriger ensuite
5. **Suivi de commande** : avec le numéro de commande (ils se suivent) et le téléphone, un autre compte rattache la commande à son nom et peut lire nom, adresse et lignes. Essai réussi. Ne concerne que les commandes passées sans compte. Correction : code secret par commande.
6. **Envoi de fichiers ouvert** : toute personne peut déposer des images de 5 Mo dans « preuves », sans limite ; l'espace gratuit peut se remplir.
7. **Formulaires sans limite** : 5 000 demandes de prix insérées d'un coup à l'essai. Même absence de limite pour la newsletter.
8. **Essais de suivi** : 10 essais faux sur un numéro bloquent le suivi du vrai client pendant 1 h.
9. **En-têtes de sécurité absents** (pas de public/_headers) : la page /admin peut être placée dans un cadre par un autre site.

## Fonctionnement
10. /admin > Commandes n'affiche que les 50 dernières, sans pagination. D'autres modules s'arrêtent à 500 et les demandes à 100.
11. Deux calculs de bénéfice : le tableau de bord utilise le coût actuel, une autre fonction (stats_marges) le coût figé à la vente. Douane, taxes et livraison sont absents.
12. Base neuve : l'ordre des scripts SQL n'est écrit nulle part. Ordre qui passe en local : schema, paiement, reglages, preuve, pays, articles, devise, variantes, suivi, marges, fournisseurs, achats, categories, plus-de-categories, contenu, avis, messagerie, demandes, mise-a-jour-admin.
13. Scripts destructifs (tout-a-zero, remise-a-zero-commandes, supprimer-test) dans le même dossier que les autres : les ranger à part.
14. Aucun test automatique.
15. Fichier JavaScript principal : 539 Ko (159 Ko compressé), lourd sur un réseau mobile faible. Certaines photos dépassent 150 Ko.
16. Documents de suivi nombreux et dépassés (ETAT, PHASES, PROMPT-*) : en garder un seul.

## Commerce
17. Au moins un article porte une marque (Adidas) : vérifier qu'il est authentique et que vous pouvez utiliser les photos, pour ce produit et les autres.

## À vérifier sur votre base (lecture seule, SQL Editor)
```sql
select has_function_privilege('anon','public.creer_commande(jsonb,text,text,text,text)','execute') as contournement_capture;
select id, nom, prix_gnf, rupture from public.produits order by id;
```
La première ligne doit répondre false. Si elle répond true, relancer supabase/mise-a-jour-admin.sql.

## Ce qui tient
RLS activée sur les tables ; un client ne peut pas se donner le rôle admin ni lire les coûts (essayé) ; commande sans capture refusée après mise-a-jour-admin.sql (essayé) ; la capture n'est lisible que par l'admin ; aucun service payant.
