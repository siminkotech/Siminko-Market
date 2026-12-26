-- Phase 4, étape 3. UNIQUEMENT après avoir vérifié le suivi avec code sur le nouveau site. Relançable.
revoke execute on function public.suivre_commande(bigint, text) from public, anon, authenticated;
