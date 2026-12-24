-- À exécuter APRÈS le déploiement du nouveau site. Ensuite, ne plus relancer preuve.sql ni mise-a-jour-admin.sql.
revoke execute on function public.commander_avec_preuve from public, anon, authenticated;
