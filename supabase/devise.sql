-- Le prix en GNF est la référence ; le prix en FCFA est calculé par la base.
begin;
alter table public.reglages drop constraint if exists reglages_cle_check;
alter table public.reglages add constraint reglages_cle_check check (cle in ('sn','ci','gn','whatsapp','taux'));
insert into public.reglages (cle) values ('taux') on conflict (cle) do nothing;

-- Taux : valeur en GNF de 1 000 FCFA.
create or replace function public.taux_fcfa() returns numeric language sql stable security definer set search_path = '' as $$
  select case when n between 1000 and 100000 then n end
  from (select nullif(regexp_replace(valeur, '[^0-9]', '', 'g'), '')::numeric as n from public.reglages where cle = 'taux') t $$;

create or replace function public.convertir_prix() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_taux numeric := public.taux_fcfa();
begin
  if v_taux is not null and new.prix_gnf is not null then
    -- Arrondi aux 5 FCFA supérieurs.
    new.prix := ceil(new.prix_gnf * 1000 / v_taux / 5) * 5;
    if new.ancien_prix <= new.prix then new.ancien_prix := null; end if;
  end if;
  return new;
end $$;
drop trigger if exists prix_fcfa on public.produits;
create trigger prix_fcfa before insert or update on public.produits for each row execute function public.convertir_prix();

-- Quand le taux change, tous les prix sont recalculés.
create or replace function public.appliquer_taux() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_taux numeric := public.taux_fcfa();
begin
  if v_taux is not null then
    update public.produits set prix_gnf = coalesce(prix_gnf, greatest(500, round(prix * v_taux / 1000 / 500) * 500)) where id > 0;
  end if;
  return new;
end $$;
drop trigger if exists nouveau_taux on public.reglages;
create trigger nouveau_taux after update on public.reglages for each row
  when (new.cle = 'taux' and old.valeur is distinct from new.valeur) execute function public.appliquer_taux();
commit;
