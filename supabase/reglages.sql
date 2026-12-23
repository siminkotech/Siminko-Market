begin;
create table public.reglages (cle text primary key check (cle in ('sn','ci','gn','whatsapp')), valeur text not null default '' check (valeur ~ '^[+0-9 ]{0,20}$'));
insert into public.reglages (cle) values ('sn'),('ci'),('gn'),('whatsapp');
alter table public.reglages enable row level security;
create policy lire_reglages on public.reglages for select using (true);
create policy admin_reglages on public.reglages for update to authenticated using (public.est_admin()) with check (public.est_admin());
revoke all on public.reglages from anon, authenticated;
grant select on public.reglages to anon, authenticated;
grant update (valeur) on public.reglages to authenticated;
-- Pas de commande pour un pays sans numéro de paiement.
create function public.verifier_pays() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.reglages where cle = new.pays and valeur <> '') then raise exception 'Pays non ouvert'; end if;
  return new;
end $$;
create trigger avant_commande before insert on public.commandes for each row execute function public.verifier_pays();
commit;
