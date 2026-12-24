-- Tout ce qu'il faut exécuter AVANT de déployer (une seule fois ou plusieurs, sans risque).
-- Annule le blocage de la phase 1, s'il avait été installé.
drop trigger if exists prix_confirme on public.lignes;
drop function if exists public.exiger_prix_confirme();
-- Phase 2. La commande est enregistrée AVANT le paiement. Relançable. À exécuter avant de déployer le site.
begin;
alter table public.commandes
  add column if not exists jeton uuid,
  add column if not exists depot_signale_le timestamptz,
  add column if not exists annulee_auto boolean not null default false;

create or replace function public.creer_commande_attente(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_jeton uuid := gen_random_uuid(); v_res jsonb;
begin
  -- Sans dépôt signalé ni capture après 24 h : commande annulée (jamais effacée).
  update public.commandes set statut = 'annulee', annulee_auto = true
    where jeton is not null and preuve is null and depot_signale_le is null and statut = 'nouvelle'
      and paiement = 'attente' and creee_le < now() - interval '24 hours';
  v_id := public.creer_commande(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  update public.commandes set jeton = v_jeton where id = v_id
    returning jsonb_build_object('id', id, 'jeton', jeton, 'total', total, 'devise', devise) into v_res;
  return v_res;
end $$;

create or replace function public.signaler_depot(p_id bigint, p_jeton uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.commandes set depot_signale_le = coalesce(depot_signale_le, now()),
    statut = case when annulee_auto then 'nouvelle' else statut end, annulee_auto = false
    where id = p_id and jeton = p_jeton;
  return found;
end $$;

create or replace function public.joindre_preuve(p_id bigint, p_jeton uuid, p_preuve text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_preuve text;
begin
  select preuve into v_preuve from public.commandes where id = p_id and jeton = p_jeton for update;
  if not found then raise exception 'Commande introuvable'; end if;
  -- Déjà jointe (réponse perdue puis nouvel essai) : ne rien changer.
  if v_preuve is not null then return true; end if;
  if not exists (select 1 from storage.objects where bucket_id = 'preuves' and name = p_preuve)
     or exists (select 1 from public.commandes where preuve = p_preuve) then raise exception 'Capture manquante'; end if;
  update public.commandes set preuve = p_preuve, statut = case when annulee_auto then 'nouvelle' else statut end, annulee_auto = false where id = p_id;
  return true;
end $$;

-- Le client modifie sa commande avant d'avoir payé : l'ancienne est annulée.
create or replace function public.annuler_attente(p_id bigint, p_jeton uuid)
returns void language sql security definer set search_path = '' as $$
  update public.commandes set statut = 'annulee', annulee_auto = true
  where id = p_id and jeton = p_jeton and preuve is null and depot_signale_le is null and statut = 'nouvelle' and paiement = 'attente' $$;

revoke execute on function public.creer_commande_attente, public.signaler_depot, public.joindre_preuve, public.annuler_attente from public;
grant execute on function public.creer_commande_attente, public.signaler_depot, public.joindre_preuve, public.annuler_attente to anon, authenticated;
commit;
-- Suppression d'une commande depuis /admin, avec copie de secours invisible aux visiteurs. Relançable.
begin;
create schema if not exists sauvegarde;
create table if not exists sauvegarde.commandes_supprimees (supprimee_le timestamptz not null default now(), commande jsonb not null, lignes jsonb not null);
revoke all on schema sauvegarde from anon, authenticated;
create or replace function public.supprimer_commande(p_id bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.est_admin(), false) then raise exception 'Réservé à l''administrateur'; end if;
  insert into sauvegarde.commandes_supprimees (commande, lignes)
    select to_jsonb(c), coalesce((select jsonb_agg(to_jsonb(l)) from public.lignes l where l.commande_id = c.id), '[]')
    from public.commandes c where c.id = p_id;
  delete from public.commandes where id = p_id;
  return found;
end $$;
revoke execute on function public.supprimer_commande from public, anon;
grant execute on function public.supprimer_commande to authenticated;
commit;
