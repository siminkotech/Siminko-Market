-- Phase 3, étape 3. UNIQUEMENT après avoir vérifié qu'une commande passe sur le nouveau site. Relançable.
begin;
revoke execute on function public.creer_commande, public.creer_commande_attente, public.signaler_depot,
  public.joindre_preuve, public.annuler_attente from public, anon, authenticated;
do $$ declare f regprocedure; begin
  for f in select oid::regprocedure from pg_proc where pronamespace = 'public'::regnamespace and proname = 'commander_avec_preuve' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;
revoke insert on public.demandes, public.abonnes from anon, authenticated;
drop policy if exists envoyer_demande on public.demandes;
drop policy if exists sabonner on public.abonnes;
drop policy if exists envoyer_preuve on storage.objects;
commit;
