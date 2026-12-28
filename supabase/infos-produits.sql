-- Quantité minimale, stock limité, vendeur vérifié, documents et ventes. N'efface aucune donnée.
begin;
create table if not exists public.fiches_infos (
  produit_id bigint primary key references public.produits on delete cascade,
  moq int not null default 1 check (moq between 1 and 20),
  stock_limite boolean not null default false,
  verifie boolean not null default false,
  documents text not null default '' check (char_length(documents) <= 2000));
alter table public.fiches_infos enable row level security;
drop policy if exists lire_fiches on public.fiches_infos;
create policy lire_fiches on public.fiches_infos for select using (true);
drop policy if exists admin_fiches on public.fiches_infos;
create policy admin_fiches on public.fiches_infos for all to authenticated using (public.est_admin()) with check (public.est_admin());
grant select on public.fiches_infos to anon, authenticated;
grant insert, update on public.fiches_infos to authenticated;

drop function if exists public.infos_cartes();
create function public.infos_cartes()
returns table (produit_id bigint, fournisseur text, note numeric, nb int, moq int, stock_limite boolean, verifie boolean, documents text, ventes int)
language sql stable security definer set search_path = public as $$
  select p.id, s.fournisseur::text, a.note, coalesce(a.nb, 0), coalesce(f.moq, 1), coalesce(f.stock_limite, false),
         coalesce(f.verifie, false), coalesce(f.documents, ''), coalesce(v.ventes, 0)
  from produits p
  left join sources s on s.produit_id = p.id
  left join fiches_infos f on f.produit_id = p.id
  left join (select x.produit_id, round(avg(x.note), 1) as note, count(*)::int as nb from avis x where x.visible group by x.produit_id) a on a.produit_id = p.id
  left join (select l.produit_id, sum(l.quantite)::int as ventes from lignes l join commandes c on c.id = l.commande_id
             where c.paiement = 'confirme' and c.statut <> 'annulee' group by l.produit_id) v on v.produit_id = p.id
$$;
grant execute on function public.infos_cartes() to anon, authenticated;

create or replace function public.verifier_moq() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.quantite < coalesce((select moq from fiches_infos where produit_id = new.produit_id), 1) then
    raise exception 'Quantité minimale non atteinte';
  end if;
  return new;
end $$;
revoke execute on function public.verifier_moq() from public, anon, authenticated;
drop trigger if exists verifier_moq on public.lignes;
create trigger verifier_moq before insert on public.lignes for each row execute function public.verifier_moq();
commit;
