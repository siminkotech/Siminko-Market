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
