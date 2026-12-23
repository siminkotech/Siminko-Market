begin;
alter table public.commandes alter column client_id drop not null;
alter table public.commandes
  add column paiement_mode text check (paiement_mode in ('orange','mtn','wave')),
  add column paiement text not null default 'attente' check (paiement in ('attente','confirme','echoue'));
grant update (paiement) on public.commandes to authenticated;
drop function public.creer_commande(jsonb, text, text, text);

create function public.creer_commande(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_mode text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_n int;
begin
  if length(trim(p_nom)) not between 2 and 80 or p_telephone !~ '^\+?[0-9 ]{8,20}$'
     or length(trim(p_adresse)) not between 5 and 300 or p_mode is null
     or jsonb_array_length(p_articles) not between 1 and 20 then raise exception 'Informations invalides'; end if;
  -- Limite simple contre les abus.
  if (select count(*) from public.commandes where telephone = p_telephone and creee_le > now() - interval '1 hour') >= 3
     or (select count(*) from public.commandes where creee_le > now() - interval '1 hour') >= 30
     then raise exception 'Trop de commandes'; end if;
  insert into public.commandes (client_id, nom, telephone, adresse, paiement_mode)
    values (auth.uid(), p_nom, p_telephone, p_adresse, p_mode) returning id into v_id;
  insert into public.lignes select v_id, p.id, a.quantite, p.prix
    from jsonb_to_recordset(p_articles) as a(produit_id bigint, quantite int)
    join public.produits p on p.id = a.produit_id and not p.rupture;
  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_articles) then raise exception 'Article indisponible'; end if;
  update public.commandes set total = (select sum(quantite * prix_unitaire) from public.lignes where commande_id = v_id) where id = v_id;
  return v_id;
end $$;
revoke execute on function public.creer_commande from public;
grant execute on function public.creer_commande to anon, authenticated;
commit;
