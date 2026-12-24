-- Messagerie client / vendeur et suivi réservé aux comptes. Peut être relancé sans risque.
begin;
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.profils on delete cascade,
  auteur text not null check (auteur in ('client','vendeur','ia')),
  texte text not null check (length(trim(texte)) between 1 and 1000),
  reponse_a bigint unique,               -- une seule réponse de l'assistant par message
  transmis boolean not null default false, -- true : à traiter par une personne
  cree_le timestamptz not null default now());
create index if not exists messages_client on public.messages (client_id, id);
alter table public.messages enable row level security;
drop policy if exists lire_messages on public.messages;
create policy lire_messages on public.messages for select to authenticated using (client_id = auth.uid() or public.est_admin());
drop policy if exists ecrire_messages on public.messages;
create policy ecrire_messages on public.messages for insert to authenticated with check (
  (auteur = 'client' and client_id = auth.uid()) or (auteur = 'vendeur' and public.est_admin()));
revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (client_id, auteur, texte) on public.messages to authenticated;

create or replace function public.limiter_messages() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.auteur = 'client' and (select count(*) from public.messages
      where client_id = new.client_id and auteur = 'client' and cree_le > now() - interval '1 hour') >= 30
    then raise exception 'Trop de messages'; end if;
  return new;
end $$;
drop trigger if exists limiter_messages on public.messages;
create trigger limiter_messages before insert on public.messages for each row execute function public.limiter_messages();

-- Dernier passage du vendeur sur la page Messages.
create table if not exists public.presence (id boolean primary key default true check (id), vu_le timestamptz not null);
alter table public.presence enable row level security;
revoke all on public.presence from anon, authenticated;
create or replace function public.vendeur_present() returns void language sql security definer set search_path = '' as $$
  insert into public.presence (id, vu_le) select true, now() where public.est_admin()
  on conflict (id) do update set vu_le = now() $$;
revoke execute on function public.vendeur_present from public, anon;
grant execute on function public.vendeur_present to authenticated;

create or replace function public.conversations()
returns table (client_id uuid, nom text, email text, telephone text, dernier text, quand timestamptz, a_traiter boolean)
language sql stable security definer set search_path = '' as $$
  select m.client_id, u.raw_user_meta_data->>'nom', u.email::text, u.raw_user_meta_data->>'telephone', m.texte, m.cree_le,
    m.auteur = 'client' or exists (select 1 from public.messages t where t.client_id = m.client_id and t.transmis
      and t.id > coalesce((select max(v.id) from public.messages v where v.client_id = m.client_id and v.auteur = 'vendeur'), 0))
  from (select distinct on (x.client_id) x.* from public.messages x order by x.client_id, x.id desc) m
  join auth.users u on u.id = m.client_id
  where public.est_admin() order by m.cree_le desc limit 200 $$;
revoke execute on function public.conversations from public, anon;
grant execute on function public.conversations to authenticated;

-- Suivi : compte obligatoire. Une commande passée sans compte est rattachée au compte qui la retrouve.
create or replace function public.suivre_commande(p_numero bigint, p_telephone text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_tel text := regexp_replace(coalesce(p_telephone, ''), '[^0-9]', '', 'g'); v_res jsonb;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_numero is null or length(v_tel) < 8 then return null; end if;
  delete from public.essais_suivi where cree_le < now() - interval '1 hour';
  if (select count(*) from public.essais_suivi where numero = p_numero) >= 10 then raise exception 'Trop d''essais'; end if;
  select jsonb_build_object('numero', c.id, 'statut', c.statut, 'paiement', c.paiement, 'total', c.total,
      'devise', c.devise, 'creee_le', c.creee_le,
      'lignes', (select coalesce(jsonb_agg(jsonb_build_object('nom', p.nom, 'quantite', l.quantite, 'taille', l.taille, 'couleur', l.couleur)), '[]')
                 from public.lignes l join public.produits p on p.id = l.produit_id where l.commande_id = c.id))
    into v_res from public.commandes c
    where c.id = p_numero and right(regexp_replace(c.telephone, '[^0-9]', '', 'g'), 8) = right(v_tel, 8);
  if v_res is null then insert into public.essais_suivi (numero) values (p_numero);
  else update public.commandes set client_id = auth.uid() where id = p_numero and client_id is null;
  end if;
  return v_res;
end $$;
revoke execute on function public.suivre_commande from public, anon;
grant execute on function public.suivre_commande to authenticated;
commit;
