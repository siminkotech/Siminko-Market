import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import Grille from './Grille'
import { useBoutique } from './pays'
import { supabase } from './supabase'

const PAGES: Record<string, [string, [string, string][]]> = {
  faq: ['Questions fréquentes', [['Comment commander ?', 'Ajoutez les articles au panier, renseignez vos coordonnées, payez puis joignez la capture du paiement.'], ['Comment payer ?', 'Orange Money en Guinée, Wave au Sénégal et en Côte d’Ivoire.'], ['Quand serai-je livré ?', 'Le délai prévu est indiqué sur la fiche du produit.'], ['Comment suivre ma commande ?', 'Ouvrez « Suivi » avec votre numéro de commande et votre téléphone.']]],
  'mentions-legales': ['Mentions légales', [['Éditeur', 'Siminko Market. Informations légales à compléter.']]],
  confidentialite: ['Politique de confidentialité', [['Données collectées', 'Nom, téléphone, adresse et capture de paiement, pour traiter votre commande. E-mail si vous vous abonnez.']]],
  conditions: ['Conditions d’utilisation', [['Commandes', 'Une commande est traitée après vérification du paiement. Conditions de retour et de remboursement à compléter.']]],
}

export function Page() {
  const [titre, blocs] = PAGES[useParams().page ?? ''] ?? PAGES.faq
  return <><h1 className="mb-4 text-3xl font-extrabold">{titre}</h1>{blocs.map(([q, r]) => <details key={q} open className="mb-2 rounded-xl bg-white p-4"><summary className="font-semibold">{q}</summary><p className="mt-2">{r}</p></details>)}</>
}

export function Contact() {
  const [numero, setNumero] = useState('')
  useEffect(() => { void supabase.from('reglages').select('valeur').eq('cle', 'whatsapp').maybeSingle().then(({ data }) => setNumero(String(data?.valeur ?? '').replace(/\D/g, ''))) }, [])
  return <><h1 className="mb-4 text-3xl font-extrabold">Contact</h1>{numero ? <a href={`https://wa.me/${numero}`} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-indigo px-6 py-3 font-semibold text-white">Écrire sur WhatsApp</a> : <p>Le numéro de contact sera bientôt disponible.</p>}</>
}

export function Promotions() {
  const { produits, etat } = useBoutique()
  const liste = produits.filter(p => p.remise)
  return <><h1 className="mb-4 text-3xl font-extrabold">Promotions</h1><p role="status">{etat || (liste.length ? '' : 'Aucune promotion pour le moment.')}</p><Grille liste={liste} /></>
}

export function Abonnement() {
  const [message, setMessage] = useState('')
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const { error } = await supabase.from('abonnes').insert({ email: String(new FormData(form).get('email')).trim().toLowerCase() })
    if (error && error.code !== '23505') return setMessage('Inscription impossible pour le moment.')
    form.reset()
    setMessage('Inscription enregistrée.')
  }
  return (
    <form onSubmit={envoyer} className="flex flex-wrap items-center justify-center gap-3 bg-indigo p-5 text-white">
      <b className="text-lg">Restez connectés !</b>
      <input name="email" type="email" required aria-label="Adresse e-mail" placeholder="Votre adresse e-mail" className="rounded-full bg-white px-4 py-2 text-ink" />
      <button className="rounded-full bg-night px-5 py-2 font-semibold">S’abonner</button>
      <p role="status">{message}</p>
    </form>
  )
}
