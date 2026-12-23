begin;
alter table public.commandes add column preuve text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('preuves', 'preuves', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy envoyer_preuve on storage.objects for insert to anon, authenticated with check (bucket_id = 'preuves');
create policy admin_voir_preuve on storage.objects for select to authenticated using (bucket_id = 'preuves' and public.est_admin());

create function public.commander_avec_preuve(p_articles jsonb, p_nom text, p_telephone text, p_adresse text, p_pays text, p_preuve text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  if not exists (select 1 from storage.objects where bucket_id = 'preuves' and name = p_preuve)
     or exists (select 1 from public.commandes where preuve = p_preuve) then raise exception 'Capture manquante'; end if;
  v_id := public.creer_commande(p_articles, p_nom, p_telephone, p_adresse, p_pays);
  update public.commandes set preuve = p_preuve where id = v_id;
  return v_id;
end $$;
revoke execute on function public.commander_avec_preuve from public;
grant execute on function public.commander_avec_preuve to anon, authenticated;
revoke execute on function public.creer_commande from anon, authenticated;
commit;
