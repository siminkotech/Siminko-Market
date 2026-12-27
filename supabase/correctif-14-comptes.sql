-- Gestion des comptes depuis /admin. Relançable ; ne supprime rien à l'exécution.
begin;
create or replace function public.liste_comptes()
returns table (id uuid, email text, nom text, telephone text, admin boolean, cree_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select u.id, u.email::text, u.raw_user_meta_data->>'nom', u.raw_user_meta_data->>'telephone', p.role = 'admin', u.created_at
  from auth.users u join public.profils p on p.id = u.id
  where public.est_admin() order by u.created_at desc limit 500 $$;

create or replace function public.modifier_compte(p_id uuid, p_nom text, p_telephone text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.est_admin(), false) then raise exception 'Réservé à l''administrateur'; end if;
  if length(p_nom) > 80 or length(p_telephone) > 20 then raise exception 'Informations invalides'; end if;
  update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
    || jsonb_build_object('nom', trim(p_nom), 'telephone', trim(p_telephone)) where id = p_id;
  return found;
end $$;

-- Les commandes du compte sont conservées, sans compte. Ses messages et avis sont effacés.
create or replace function public.supprimer_compte(p_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.est_admin(), false) then raise exception 'Réservé à l''administrateur'; end if;
  if exists (select 1 from public.profils where id = p_id and role = 'admin') then
    raise exception 'Un compte administrateur ne peut pas être supprimé ici'; end if;
  update public.commandes set client_id = null where client_id = p_id;
  delete from auth.users where id = p_id;
  return found;
end $$;

revoke execute on function public.liste_comptes, public.modifier_compte, public.supprimer_compte from public, anon;
grant execute on function public.liste_comptes, public.modifier_compte, public.supprimer_compte to authenticated;
commit;
