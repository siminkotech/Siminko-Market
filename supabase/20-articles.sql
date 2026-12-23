-- 20 articles de test avec images (4 par catégorie). Demande articles.sql, devise.sql et variantes.sql.
begin;
-- Retire les anciens articles de test et de démonstration jamais commandés.
delete from public.produits p
  where not exists (select 1 from public.lignes l where l.produit_id = p.id)
    and not exists (select 1 from public.sources s where s.produit_id = p.id)
    and cardinality(p.photos) = 0
    and (p.description = 'Article de test, non disponible à la vente.' or (p.description = '' and p.nom in ('Écouteurs sans fil','Batterie externe 20 000 mAh','Baskets légères','Sac bandoulière','Mixeur portable','Lampe solaire','Tondeuse rechargeable')));
insert into public.produits (nom, categorie, prix_gnf, prix, tailles, couleurs, photos, description, delai)
select v.*, 'Article de test, non disponible à la vente.', '15 à 25 jours' from (values
('Casque audio sans fil','telephones',180000,12000,'{}'::text[],'{Noir,Blanc}'::text[],'{/test/ecouteurs.jpg}'::text[]),
('Batterie externe 10 000 mAh','telephones',150000,10000,'{}'::text[],'{}'::text[],'{/test/batterie.jpg}'::text[]),
('Smartphone 128 Go','telephones',1500000,100000,'{}'::text[],'{Noir,Bleu}'::text[],'{/test/smartphone.jpg}'::text[]),
('Montre connectée','telephones',250000,16670,'{}'::text[],'{Noir,Rose}'::text[],'{/test/montre.jpg}'::text[]),
('T-shirt en coton','mode',70000,4670,'{S,M,L,XL}'::text[],'{Noir,Blanc}'::text[],'{/test/tshirt.jpg}'::text[]),
('Baskets de sport','mode',220000,14670,'{39,40,41,42,43}'::text[],'{}'::text[],'{/test/baskets.jpg}'::text[]),
('Sac à dos','mode',140000,9335,'{}'::text[],'{Noir,Gris}'::text[],'{/test/sac.jpg}'::text[]),
('Robe d’été','mode',130000,8670,'{S,M,L}'::text[],'{Rouge,Vert}'::text[],'{/test/robe.jpg}'::text[]),
('Housse de canapé','maison',190000,12670,'{}'::text[],'{Gris,Beige}'::text[],'{/test/canape.jpg}'::text[]),
('Ampoule LED rechargeable','maison',40000,2670,'{}'::text[],'{}'::text[],'{/test/ampoule.jpg}'::text[]),
('Poêle antiadhésive','maison',95000,6335,'{}'::text[],'{}'::text[],'{/test/poele.jpg}'::text[]),
('Horloge décorative','maison',120000,8000,'{}'::text[],'{}'::text[],'{/test/horloge.jpg}'::text[]),
('Rouge à lèvres mat','beaute',35000,2335,'{}'::text[],'{Rouge,Rose}'::text[],'{/test/rouge-levres.jpg}'::text[]),
('Lotion hydratante','beaute',55000,3670,'{}'::text[],'{}'::text[],'{/test/lotion.jpg}'::text[]),
('Eau de parfum','beaute',160000,10670,'{}'::text[],'{}'::text[],'{/test/parfum.jpg}'::text[]),
('Kit de coiffure','beaute',110000,7335,'{}'::text[],'{}'::text[],'{/test/coiffure.jpg}'::text[]),
('Parapluie pliant','divers',80000,5335,'{}'::text[],'{}'::text[],'{/test/parapluie.jpg}'::text[]),
('Ballon de football','divers',90000,6000,'{}'::text[],'{}'::text[],'{/test/ballon.jpg}'::text[]),
('Ours en peluche','divers',85000,5670,'{}'::text[],'{}'::text[],'{/test/peluche.jpg}'::text[]),
('Lot de cahiers','divers',45000,3000,'{}'::text[],'{}'::text[],'{/test/cahiers.jpg}'::text[])
) as v(nom, categorie, prix_gnf, prix, tailles, couleurs, photos)
where not exists (select 1 from public.produits p where p.nom = v.nom);
commit;
