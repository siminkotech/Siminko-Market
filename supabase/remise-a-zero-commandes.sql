-- Efface TOUTES les commandes et remet la numérotation à 1. À exécuter une seule fois.
begin;
create schema if not exists sauvegarde;
-- Si les copies existent déjà, le script s'arrête : rien n'est effacé une seconde fois.
create table sauvegarde.commandes_2412 as select * from public.commandes;
create table sauvegarde.lignes_2412 as select * from public.lignes;
create table sauvegarde.achats_2412 as select * from public.achats;
create table sauvegarde.couts_2412 as select * from public.couts;
create table sauvegarde.archives_2412 as select * from public.produits where archive;
delete from public.commandes where id > 0;
alter table public.commandes alter column id restart with 1;
delete from public.produits where archive;
commit;
select (select count(*) from public.commandes) as commandes, (select count(*) from public.produits) as articles;
