-- Phase 4, étape 1. À exécuter AVANT de déployer (après le correctif 05). Relançable, n'efface aucune commande.
begin;
-- Code de 8 caractères sans I, O, 0, 1 (32 signes : tirage uniforme).
create or replace function public.nouveau_code() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(b, i) % 32 + 1, 1), '' order by i)
  from (select uuid_send(gen_random_uuid()) as b) x, unnest(array[0,1,2,3,4,5,10,11]) as i $$;
revoke execute on function public.nouveau_code from public, anon, authenticated;

alter table public.commandes add column if not exists code text;
alter table public.commandes alter column code set default public.nouveau_code();
-- Les anciennes commandes reçoivent aussi un code : le vendeur le lit dans /admin.
update public.commandes set code = public.nouveau_code() where code is null;

-- Essais faux comptés par compte, jamais par commande : un inconnu ne bloque pas le vrai client.
create table if not exists public.essais_code (compte uuid not null, cree_le timestamptz not null default now());
create index if not exists essais_code_compte on public.essais_code (compte, cree_le);
alter table public.essais_code enable row level security;
revoke all on public.essais_code from anon, authenticated;

create or replace function public.suivre_commande_code(p_numero bigint, p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); v_res jsonb;
begin
  if v_uid is null then raise exception 'Connexion requise'; end if;
  if p_numero is null or length(v_code) <> 8 then return null; end if;
  perform pg_advisory_xact_lock(hashtext(v_uid::text));
  delete from public.essais_code where cree_le < now() - interval '1 hour';
  if (select count(*) from public.essais_code where compte = v_uid) >= 10 then raise exception 'Trop d''essais'; end if;
  select jsonb_build_object('numero', c.id, 'statut', c.statut, 'paiement', c.paiement, 'total', c.total,
      'devise', c.devise, 'creee_le', c.creee_le,
      'lignes', (select coalesce(jsonb_agg(jsonb_build_object('nom', p.nom, 'quantite', l.quantite, 'taille', l.taille, 'couleur', l.couleur)), '[]')
                 from public.lignes l join public.produits p on p.id = l.produit_id where l.commande_id = c.id))
    into v_res from public.commandes c where c.id = p_numero and c.code = v_code;
  if v_res is null then insert into public.essais_code (compte) values (v_uid);
  else update public.commandes set client_id = v_uid where id = p_numero and client_id is null;
  end if;
  return v_res;
end $$;
revoke execute on function public.suivre_commande_code from public, anon;
grant execute on function public.suivre_commande_code to authenticated;

create or replace function public.api_commande(p_client uuid, p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_res jsonb;
begin
  v_res := public.creer_commande_attente(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  if p_client is not null then
    update public.commandes set client_id = p_client where id = (v_res->>'id')::bigint;
  end if;
  return v_res || (select jsonb_build_object('code', code) from public.commandes where id = (v_res->>'id')::bigint);
end $$;
commit;
