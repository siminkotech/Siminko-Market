-- Achats fournisseurs. Relançable ; ne supprime rien à l'exécution.
begin;
-- 1. Le statut de la commande avance quand TOUS ses articles sont achetés, puis expédiés.
--    Il ne recule jamais. « Livrée » reste à choisir à la main.
create or replace function public.suivre_achats() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_total int; v_achetes int; v_expedies int;
begin
  select count(*),
    count(*) filter (where a.statut in ('achete','expedie','recu')),
    count(*) filter (where a.statut in ('expedie','recu'))
    into v_total, v_achetes, v_expedies
  from public.lignes l left join public.achats a
    on a.commande_id = l.commande_id and a.produit_id = l.produit_id and a.taille = l.taille and a.couleur = l.couleur
  where l.commande_id = new.commande_id;
  if v_expedies = v_total then
    update public.commandes set statut = 'expedition'
      where id = new.commande_id and paiement = 'confirme' and statut in ('nouvelle','payee','preparation');
  elsif v_achetes = v_total then
    update public.commandes set statut = 'preparation'
      where id = new.commande_id and paiement = 'confirme' and statut in ('nouvelle','payee');
  end if;
  return new;
end $$;
revoke execute on function public.suivre_achats from public, anon, authenticated;
drop trigger if exists suivre_achats on public.achats;
create trigger suivre_achats after insert or update on public.achats for each row execute function public.suivre_achats();

-- 2. La copie de secours d'une commande supprimée garde aussi ses achats et ses coûts.
alter table sauvegarde.commandes_supprimees
  add column if not exists achats jsonb not null default '[]',
  add column if not exists couts jsonb not null default '[]';
create or replace function public.supprimer_commande(p_id bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.est_admin(), false) then raise exception 'Réservé à l''administrateur'; end if;
  insert into sauvegarde.commandes_supprimees (commande, lignes, achats, couts)
    select to_jsonb(c),
      coalesce((select jsonb_agg(to_jsonb(l)) from public.lignes l where l.commande_id = c.id), '[]'),
      coalesce((select jsonb_agg(to_jsonb(a)) from public.achats a where a.commande_id = c.id), '[]'),
      coalesce((select jsonb_agg(to_jsonb(k)) from public.couts k where k.commande_id = c.id), '[]')
    from public.commandes c where c.id = p_id;
  delete from public.commandes where id = p_id;
  return found;
end $$;
revoke execute on function public.supprimer_commande from public, anon;
grant execute on function public.supprimer_commande to authenticated;
commit;
