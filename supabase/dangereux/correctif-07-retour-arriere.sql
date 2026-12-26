-- SEULEMENT pour revenir à l'ancien site après le correctif 06. Rouvre les écritures directes (moins sûr).
begin;
grant execute on function public.creer_commande_attente, public.signaler_depot, public.joindre_preuve, public.annuler_attente to anon, authenticated;
grant insert on public.demandes to anon, authenticated;
grant insert on public.abonnes to anon, authenticated;
drop policy if exists envoyer_demande on public.demandes;
create policy envoyer_demande on public.demandes for insert to anon, authenticated with check (statut = 'nouvelle' and reponse = '');
drop policy if exists sabonner on public.abonnes;
create policy sabonner on public.abonnes for insert to anon, authenticated with check (true);
drop policy if exists envoyer_preuve on storage.objects;
create policy envoyer_preuve on storage.objects for insert to anon, authenticated with check (bucket_id = 'preuves');
commit;
