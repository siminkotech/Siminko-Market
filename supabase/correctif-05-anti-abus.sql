-- Phase 3, étape 1. AVANT de déployer. Ajoute seulement : l'ancien site continue de fonctionner. Relançable.
begin;
do $$ begin
  if to_regprocedure('public.creer_commande_attente(jsonb,text,text,text,text)') is null
     or to_regclass('sauvegarde.commandes_supprimees') is null
  then raise exception 'Exécutez d''abord a-executer-phase-2.sql'; end if;
end $$;

create table if not exists public.abonnes (email text primary key check (email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' and length(email) <= 120), cree_le timestamptz not null default now());
alter table public.abonnes enable row level security;

create table if not exists public.limites (cle text not null, cree_le timestamptz not null default now());
create index if not exists limites_cle on public.limites (cle, cree_le);
alter table public.limites enable row level security;
revoke all on public.limites from anon, authenticated;

-- Compte une action. Si elle dépasse la limite, tout est annulé avec l'erreur « limite ».
create or replace function public.limiter(p_cle text, p_heure int, p_jour int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(p_cle));
  if (select count(*) from public.limites where cle = p_cle and cree_le > now() - interval '1 hour') >= p_heure
     or (select count(*) from public.limites where cle = p_cle and cree_le > now() - interval '24 hours') >= p_jour
  then raise exception 'limite'; end if;
  insert into public.limites (cle) values (p_cle);
end $$;

-- Téléphone normalisé : 8 derniers chiffres (avec ou sans indicatif, espaces, 00 ou +).
create or replace function public.cle_telephone(p_tel text) returns text language sql immutable set search_path = '' as
$$ select right(regexp_replace(coalesce(p_tel, ''), '[^0-9]', '', 'g'), 8) $$;

create or replace function public.commander_serveur(p_visiteur text, p_client uuid, p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v jsonb;
begin
  perform public.limiter('cmd:ip:' || p_visiteur, 10, 30);
  perform public.limiter('cmd:tel:' || public.cle_telephone(p_telephone), 5, 15);
  v := public.creer_commande_attente(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  -- Client connecté : la commande est rattachée à son compte (vérifié par le serveur).
  if p_client is not null then update public.commandes set client_id = p_client where id = (v->>'id')::bigint; end if;
  return v;
end $$;

create or replace function public.demander_serveur(p_visiteur text, p_nom text, p_telephone text, p_pays text, p_lien text, p_description text, p_quantite int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.limiter('dem:ip:' || p_visiteur, 5, 20);
  perform public.limiter('dem:tel:' || public.cle_telephone(p_telephone), 3, 10);
  insert into public.demandes (nom, telephone, pays, lien, description, quantite)
    values (p_nom, p_telephone, p_pays, coalesce(p_lien, ''), p_description, p_quantite);
end $$;

create or replace function public.abonner_serveur(p_visiteur text, p_email text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.limiter('news:ip:' || p_visiteur, 5, 20);
  insert into public.abonnes (email) values (lower(trim(p_email))) on conflict do nothing;
end $$;

-- Date d'installation : le ménage ne touche jamais aux captures plus anciennes (preuves de paiement possibles).
create table if not exists public.menage_debut (id boolean primary key default true check (id), quand timestamptz not null default now());
alter table public.menage_debut enable row level security;
revoke all on public.menage_debut from anon, authenticated;
insert into public.menage_debut (id) values (true) on conflict do nothing;

-- Ménage quotidien. Renvoie les captures de plus de 24 h liées à aucune commande, même supprimée.
create or replace function public.menage()
returns setof text language plpgsql security definer set search_path = '' as $$
begin
  delete from public.limites where cree_le < now() - interval '25 hours';
  return query select o.name from storage.objects o
    where o.bucket_id = 'preuves' and o.created_at < now() - interval '24 hours'
      and o.created_at > (select quand from public.menage_debut)
      and not exists (select 1 from public.commandes c where c.preuve = o.name)
      and not exists (select 1 from sauvegarde.commandes_supprimees s where s.commande->>'preuve' = o.name)
    limit 500;
end $$;

-- Ces fonctions sont réservées au serveur (clé secrète).
revoke execute on function public.limiter, public.cle_telephone, public.commander_serveur, public.demander_serveur, public.abonner_serveur, public.menage from public, anon, authenticated;
grant execute on function public.commander_serveur, public.demander_serveur, public.abonner_serveur, public.menage,
  public.signaler_depot, public.joindre_preuve, public.annuler_attente to service_role;
grant select on public.commandes to service_role;
commit;
