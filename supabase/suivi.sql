-- Suivi de commande par le client. À exécuter après variantes.sql. Peut être relancé sans risque.
begin;
-- Essais ratés, pour empêcher de deviner un numéro de téléphone.
create table if not exists public.essais_suivi (numero bigint not null, cree_le timestamptz not null default now());
alter table public.essais_suivi enable row level security;
revoke all on public.essais_suivi from anon, authenticated;

-- Ne renvoie ni le nom, ni l'adresse, ni la capture.
create or replace function public.suivre_commande(p_numero bigint, p_telephone text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_tel text := regexp_replace(coalesce(p_telephone, ''), '[^0-9]', '', 'g'); v_res jsonb;
begin
  if p_numero is null or length(v_tel) < 8 then return null; end if;
  delete from public.essais_suivi where cree_le < now() - interval '1 hour';
  if (select count(*) from public.essais_suivi where numero = p_numero) >= 10 then raise exception 'Trop d''essais'; end if;
  select jsonb_build_object('numero', c.id, 'statut', c.statut, 'paiement', c.paiement, 'total', c.total,
      'devise', c.devise, 'creee_le', c.creee_le,
      'lignes', (select coalesce(jsonb_agg(jsonb_build_object('nom', p.nom, 'quantite', l.quantite, 'taille', l.taille, 'couleur', l.couleur)), '[]')
                 from public.lignes l join public.produits p on p.id = l.produit_id where l.commande_id = c.id))
    into v_res from public.commandes c
    -- Les 8 derniers chiffres : avec ou sans indicatif du pays.
    where c.id = p_numero and right(regexp_replace(c.telephone, '[^0-9]', '', 'g'), 8) = right(v_tel, 8);
  -- Pas d'exception ici : elle annulerait l'enregistrement de l'essai.
  if v_res is null then insert into public.essais_suivi (numero) values (p_numero); end if;
  return v_res;
end $$;
revoke execute on function public.suivre_commande from public;
grant execute on function public.suivre_commande to anon, authenticated;
commit;
