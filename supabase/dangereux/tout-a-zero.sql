-- Efface TOUS les articles et TOUTES les commandes. Réglages, catégories, comptes : conservés.
begin;
create schema sauvegarde_raz; -- s'arrête ici si le script a déjà été exécuté
create table sauvegarde_raz.produits as select * from public.produits;
create table sauvegarde_raz.sources as select * from public.sources;
create table sauvegarde_raz.avis as select * from public.avis;
create table sauvegarde_raz.commandes as select * from public.commandes;
create table sauvegarde_raz.lignes as select * from public.lignes;
create table sauvegarde_raz.achats as select * from public.achats;
create table sauvegarde_raz.couts as select * from public.couts;
delete from public.commandes where id > 0;
delete from public.produits where id > 0;
alter table public.commandes alter column id restart with 1;
commit;
select (select count(*) from public.produits) as articles, (select count(*) from public.commandes) as commandes;
