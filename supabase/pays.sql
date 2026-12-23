begin;
alter table public.produits add column prix_gnf integer check (prix_gnf > 0);
alter table public.commandes add column pays text check (pays in ('sn','ci','gn')), add column devise text not null default 'FCFA';
drop function public.creer_commande(jsonb, text, text, text, text);
create function public.creer_commande(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_n int;
begin
  if length(trim(p_nom)) not between 2 and 80 or p_telephone !~ '^\+?[0-9 ]{8,20}$'
     or length(trim(p_adresse)) not between 5 and 300 or p_pays is null or p_pays not in ('sn','ci','gn')
     or jsonb_array_length(p_articles) not between 1 and 20 then raise exception 'Informations invalides'; end if;
  if (select count(*) from public.commandes where telephone = p_telephone and creee_le > now() - interval '1 hour') >= 3
     or (select count(*) from public.commandes where creee_le > now() - interval '1 hour') >= 30
     then raise exception 'Trop de commandes'; end if;
  insert into public.commandes (client_id, nom, telephone, adresse, pays, devise, paiement_mode)
    values (auth.uid(), p_nom, p_telephone, p_adresse, p_pays,
      case when p_pays = 'gn' then 'GNF' else 'FCFA' end, case when p_pays = 'gn' then 'orange' else 'wave' end)
    returning id into v_id;
  insert into public.lignes select v_id, p.id, a.quantite, case when p_pays = 'gn' then p.prix_gnf else p.prix end
    from jsonb_to_recordset(p_articles) as a(produit_id bigint, quantite int)
    join public.produits p on p.id = a.produit_id and not p.rupture and (p_pays <> 'gn' or p.prix_gnf is not null);
  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_articles) then raise exception 'Article indisponible'; end if;
  update public.commandes set total = (select sum(quantite * prix_unitaire) from public.lignes where commande_id = v_id) where id = v_id;
  return v_id;
end $$;
revoke execute on function public.creer_commande from public;
grant execute on function public.creer_commande to anon, authenticated;
commit;
