-- Phase 7. Textes plus longs, anciens textes par défaut remplacés. Relançable.
begin;
alter table public.contenu drop constraint if exists contenu_valeur_check;
alter table public.contenu add constraint contenu_valeur_check check (length(valeur) <= 3000);
-- Seuls les textes d'origine jamais modifiés sont remplacés.
update public.contenu set valeur = '' where cle = 'mentions' and valeur = 'Siminko Market. Informations légales à compléter.';
update public.contenu set valeur = 'Nous utilisons votre nom, téléphone, adresse et capture de paiement pour traiter votre commande, et votre e-mail si vous vous abonnez. Avec un compte, vos messages sont enregistrés. Cloudflare Turnstile vérifie que les formulaires ne sont pas remplis par un robot.' where cle = 'confidentialite' and valeur like '%un assistant IA peut les lire et y répondre.';
update public.contenu set valeur = 'Une commande est traitée après vérification du paiement.' where cle = 'conditions' and valeur like '%Conditions de retour et de remboursement à compléter.';
update public.contenu set valeur = 'Ouvrez « Suivi » avec votre numéro de commande et votre code de suivi.' where cle = 'faq4' and valeur = 'Ouvrez « Suivi » avec votre numéro de commande et votre téléphone.';
commit;
