-- Etiquettes fournisseur, notes sur les cartes et photos des demandes. N'efface rien.
begin;
alter table public.demandes add column if not exists photo text not null default ''
  check (photo = '' or photo ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$');
insert into storage.buckets (id, name, public) values ('demandes', 'demandes', false) on conflict (id) do nothing;
drop policy if exists admin_photos_demandes on storage.objects;
create policy admin_photos_demandes on storage.objects for select to authenticated
  using (bucket_id = 'demandes' and public.est_admin());
-- Ne publie que le nom du fournisseur : jamais le lien ni le prix d'achat.
create or replace function public.infos_cartes()
returns table (produit_id bigint, fournisseur text, note numeric, nb int)
language sql stable security definer set search_path = public as $$
  select p.id, s.fournisseur::text, a.note, coalesce(a.nb, 0)
  from produits p
  left join sources s on s.produit_id = p.id
  left join (select v.produit_id, round(avg(v.note), 1) as note, count(*)::int as nb
             from avis v where v.visible group by v.produit_id) a on a.produit_id = p.id
$$;
grant execute on function public.infos_cartes() to anon, authenticated;
commit;
