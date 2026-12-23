# Siminko Market : reprise (23/12/2026)
Lire PROMPT-ADMIN-PRO.md, CAHIER-DES-CHARGES.md et ce fichier avant de coder.

## Demandes du propriétaire depuis le prompt (elles priment)
Tableau de bord sans défilement ; « Bonjour Siminko Tech » ; Times New Roman, titres gras ; texte 14 à 19 px ; montants très gras ; barre, bannière et cartes compactes ; bouton Enregistrer pour les commandes ; notification 2 s ; catégories et textes modifiables.

## Fait (v7)
Admin avec 14 menus, tableau de bord, ventes détaillées, paiements, livraisons, clients, achats, fournisseurs, promotions, catégories, textes de la boutique.
Tests : compilation ; clics et enregistrements avec une base simulée, écran 1366x700. Non testés : vraie base, mobile, tablette.

## A confirmer
Déploiement de la v7 ; exécution de supabase/mise-a-jour-admin.sql.

## Phases restantes
1. Vérification réelle : SQL, commande avec capture, rôle admin, mobile et tablette, déploiement.
2. Fidélité visuelle : sous-menus, menu de profil, thème sombre soigné, animations, skeletons.
3. Tableaux : pagination, tri, filtres ; périodes « cette année » et personnalisée.
4. Paramètres : logo, couleurs, bannière, engagements modifiables.
5. Fournisseurs et achats : liste réutilisable, pays, date, statut, numéro de suivi.
6. Stock : disponibilité fournisseur distincte, historique d'activités réel (dont paiements reçus).
7. Statistiques calculées par des fonctions SQL ; coût figé au moment de la vente.
8. Utilisateurs et rôles.
9. Espace client : inscription, connexion, profil, historique, notifications.
10. Paiement : MTN Money, agrégateur automatique (API Worker), historique.
11. Import AliExpress, Alibaba, Amazon.
12. Finition : vitesse, anti-robot, SEO, tests automatiques, mentions légales.
