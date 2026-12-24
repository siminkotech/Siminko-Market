# Siminko Market : corriger tous les points de l'audit, étape par étape

## Contexte
Boutique de dropshipping avec Mobile Money (Guinée, puis Sénégal et Côte d'Ivoire). React, TypeScript, Tailwind, Supabase, Cloudflare Workers (fichiers statiques). Le propriétaire est intermédiaire : il achète chez AliExpress ou Alibaba après la commande.
Dossier sur le PC : C:\Users\user\Desktop\Travail\Siminko-Market
Lis d'abord CAHIER-DES-CHARGES.md, RAPPORT-AUDIT.md et RAPPORT.md.

## Règles (pour toutes les phases)
- Une seule phase à la fois. Arrête-toi à la fin et attends mon « continue ».
- Aucun service payant, aucune API d'IA.
- Ne modifie pas le design ni ce qui n'est pas demandé. Ne modifie pas CAHIER-DES-CHARGES.md.
- Base de données : jamais de script déjà exécuté ni de script destructif. Chaque changement va dans un nouveau fichier supabase/correctif-NN-nom.sql, relançable sans risque.
- Aucune clé secrète dans le code, l'archive ou git. Dis-moi où la saisir (Supabase ou Cloudflare).
- N'invente ni prix, ni stock, ni information légale : demande-moi.
- Avant de livrer : npm run build, et tests SQL sur un PostgreSQL local. Dis clairement ce qui n'a pas été testé.
- Indique l'ordre de mise en ligne (SQL, fonction, site) sans casser les commandes entre deux étapes, et comment revenir en arrière.

## À la fin de chaque phase
1. Un zip contenant : le prompt de ce qui reste à faire, un rapport (fait, testé, non testé, mes actions) et le zip complet du site.
2. Un script PowerShell prêt à copier : extraction depuis Téléchargements vers le dossier du projet, git add, commit, push, déploiement wrangler, avec un message si le fichier est introuvable.
3. Préviens-moi quand la limite de messages approche.

## Phase 0 : état réel de la base
- Donne-moi des requêtes en lecture seule : droits d'exécution des fonctions, règles RLS et de stockage, articles et prix.
- Vérifie que creer_commande n'est pas appelable par un visiteur.
Terminé quand : tu as mes résultats et la liste des écarts.

## Phase 1 : prix et articles
- Liste les articles (nom, prix, tailles, stock) dans un tableau à remplir.
- Sans vrai prix confirmé : article en rupture.
- Rappelle-moi de vérifier l'authenticité des articles de marque (Adidas) et le droit d'utiliser toutes les photos.
Terminé quand : aucun prix au hasard n'est commandable.

## Phase 2 : commande enregistrée avant le paiement
- Créer la commande « en attente de paiement » (montant fixé par la base) avant d'afficher le numéro Orange Money ou Wave.
- Le client joint ensuite la capture à cette commande, avec un jeton secret ; il peut reprendre s'il ferme la page.
- Le montant affiché, le message WhatsApp et /admin viennent de la même valeur enregistrée.
- Les commandes non payées expirent après un délai que tu me proposes, sauf si un dépôt est signalé.
Terminé quand : un échec d'envoi de capture ne fait perdre aucune commande, et un changement de prix ne change pas le montant d'une commande créée.

## Phase 3 : anti-abus
- Cloudflare Turnstile (gratuit), vérifié côté serveur pour les commandes, demandes de prix, newsletter et inscriptions.
- Une fonction serveur devient la seule entrée des visiteurs ; retirer les droits d'écriture directs (fonctions SQL, tables, stockage).
- Limites par visiteur et par téléphone (numéro normalisé). Remplacer la limite globale de 30 commandes par heure, qui bloque tout le monde.
- Envoi de capture seulement pour une commande existante : un fichier, 5 Mo maximum, type vérifié ; nettoyage des fichiers orphelins.
Terminé quand : les essais de l'audit échouent (30 fausses commandes ne bloquent pas un vrai client, pas d'insertion en masse, pas de dépôt de fichier libre).

## Phase 4 : suivi des commandes
- Code secret aléatoire par commande, demandé pour suivre ou rattacher la commande à un compte.
- Les essais faux d'un inconnu ne doivent pas bloquer le vrai client.
- Prévoir les anciennes commandes (code communiqué par le vendeur).
Terminé quand : numéro et téléphone seuls ne donnent accès à rien.

## Phase 5 : sécurité du site
- public/_headers : anti-cadre, nosniff, Referrer-Policy, politique de contenu compatible avec Supabase, les polices et Turnstile.
Terminé quand : boutique, images, paiement et /admin fonctionnent avec ces en-têtes.

## Phase 6 : administration
- Pagination, recherche et filtres pour commandes, demandes, clients et achats (plus de limite à 50, 100 ou 500).
- Un seul calcul du bénéfice, avec le coût figé à la vente. Champs douane, taxes et livraison ; afficher « coût incomplet » s'ils manquent.
Terminé quand : tableau de bord et ventes donnent le même chiffre.

## Phase 7 : textes légaux
- Demande-moi les informations (éditeur, adresse, contact, retours, remboursements, délais).
- Retirer la mention de l'assistant IA, dans le code et dans /admin.
- Signale les points à faire vérifier par un juriste.
Terminé quand : plus aucun « à compléter ».

## Phase 8 : finition
- Un seul script d'installation pour une base neuve ; scripts destructifs rangés à part.
- Tests automatiques : prix, commande, droits d'accès, suivi.
- Alléger le JavaScript principal (539 Ko) et les photos de plus de 150 Ko.
- Fusionner les documents de suivi en un seul.
Terminé quand : installation sur base vide réussie et tests au vert.

## Phase 9 : vérification en ligne
- Redéployer la fonction « assistant », supprimer le secret ANTHROPIC_API_KEY.
- Liste d'essais à faire sur un vrai téléphone : commande, capture, suivi, compte, e-mails, messagerie, alerte WhatsApp, /admin.
Terminé quand : chaque essai est noté réussi ou corrigé.

Commence par la phase 0.
