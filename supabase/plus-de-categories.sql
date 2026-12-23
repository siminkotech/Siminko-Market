insert into public.categories (slug, nom, icone) values
('informatique','Informatique & Bureautique','💻'),('audio','Audio & Hi-Fi','🎧'),('electromenager','Électroménager','🔌'),
('cuisine','Cuisine','🍳'),('sport','Sport & Loisirs','⚽'),('auto-moto','Auto & Moto','🚗'),('bebe','Bébé & Enfants','🍼'),
('jouets','Jouets','🧸'),('bijoux','Bijoux & Montres','⌚'),('sacs','Sacs & Bagages','👜'),('chaussures','Chaussures','👞'),
('bricolage','Bricolage & Outils','🛠️'),('jardin','Jardin','🌿'),('animaux','Animaux','🐾'),('scolaire','Fournitures scolaires','✏️'),
('securite','Sécurité & Surveillance','📹')
on conflict (slug) do nothing;
create table if not exists public.abonnes (email text primary key check (email ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' and length(email) <= 120), cree_le timestamptz not null default now());
alter table public.abonnes enable row level security;
drop policy if exists sabonner on public.abonnes;
create policy sabonner on public.abonnes for insert to anon, authenticated with check (true);
grant insert on public.abonnes to anon, authenticated;
