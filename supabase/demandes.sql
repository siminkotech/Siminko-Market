-- Demandes de prix des clients. Sans risque : n'efface rien.
create table if not exists public.demandes (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  nom text not null check (char_length(nom) between 2 and 80),
  telephone text not null check (char_length(telephone) between 8 and 20),
  pays text not null check (char_length(pays) <= 40),
  lien text not null default '' check (char_length(lien) <= 500 and (lien = '' or lien like 'https://%')),
  description text not null check (char_length(description) between 3 and 1000),
  quantite int not null check (quantite between 1 and 100000),
  statut text not null default 'nouvelle' check (statut in ('nouvelle','devis envoyé','terminée')),
  reponse text not null default '' check (char_length(reponse) <= 2000)
);
alter table public.demandes enable row level security;
drop policy if exists envoyer_demande on public.demandes;
create policy envoyer_demande on public.demandes for insert to anon, authenticated with check (statut = 'nouvelle' and reponse = '');
drop policy if exists admin_demandes on public.demandes;
create policy admin_demandes on public.demandes for all to authenticated using (public.est_admin()) with check (public.est_admin());
grant insert on public.demandes to anon;
grant select, insert, update, delete on public.demandes to authenticated;
