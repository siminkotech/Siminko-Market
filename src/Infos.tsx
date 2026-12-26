import { api } from './api'
import { useTurnstile } from './Turnstile'
import { Link } from 'react-router-dom'
import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import Grille from './Grille'
import { useBoutique } from './pays'
import { useContenu } from './contenu'
import Reseaux from './Reseaux'

export function Page() {
  const { contenu } = useContenu()
  const pages: Record<string, [string, [string, string][]]> = {
    faq: ['Questions fréquentes', [['Comment commander ?', contenu.faq1], ['Comment payer ?', contenu.faq2], ['Quand serai-je livré ?', contenu.faq3], ['Comment suivre ma commande ?', contenu.faq4]]],
    'mentions-legales': ['Mentions légales', [['Éditeur', contenu.editeur], ['Immatriculation', contenu.immatriculation], ['Adresse', contenu.adresse], ['Contact', contenu.contact], ['Informations', contenu.mentions]]],
    confidentialite: ['Politique de confidentialité', [['Données collectées', contenu.confidentialite], ['Conservation', contenu.conservation]]],
    conditions: ['Conditions d’utilisation', [['Commandes', contenu.conditions], ['Livraison', contenu.livraison], ['Annulation', contenu.annulation], ['Retours', contenu.retours], ['Remboursements', contenu.remboursements]]],
  }
  const [titre, blocs] = pages[useParams().page ?? ''] ?? pages.faq
  return <><h1 className="mb-4 text-3xl font-extrabold">{titre}</h1>{!blocs.some(([, r]) => r) && <p>Informations en cours de publication.</p>}{blocs.filter(([, r]) => r).map(([q, r]) => <details key={q} open className="mb-2 rounded-xl bg-white p-4"><summary className="font-semibold">{q}</summary><p className="mt-2 whitespace-pre-line">{r}</p></details>)}</>
}

export function Contact() {
  return <><h1 className="mb-4 text-3xl font-extrabold">Contact</h1><p className="mb-3">Connectez-vous à votre compte pour écrire au vendeur.</p><Link to="/compte#discussion" className="inline-block rounded-full bg-indigo px-6 py-3 font-semibold text-white">Écrire au vendeur</Link><div className="mt-4 rounded-2xl bg-night px-4 pb-4 pt-1 text-white empty:hidden"><Reseaux /></div></>
}

export function Promotions() {
  const { produits, etat } = useBoutique()
  const liste = produits.filter(p => p.remise)
  return <><h1 className="mb-4 text-3xl font-extrabold">Promotions</h1><p role="status">{etat || (liste.length ? '' : 'Aucune promotion pour le moment.')}</p><Grille liste={liste} /></>
}

export function Abonnement() {
  const [message, setMessage] = useState('')
  const [actif, setActif] = useState(false)
  const { contenu } = useContenu()
  const verif = useTurnstile()
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const { data } = await api('newsletter', { email: String(new FormData(form).get('email')), turnstile: verif.jeton })
    verif.renouveler()
    if (!data) return setMessage('Inscription impossible pour le moment.')
    form.reset()
    setMessage('Inscription enregistrée.')
  }
  return (
    <form onSubmit={envoyer} className="mx-3 my-4 flex max-w-6xl flex-wrap items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-bleu to-indigo p-4 text-white md:mx-4 md:my-6 md:gap-3 md:p-6 xl:mx-auto">
      <b className="text-lg">{contenu.abonnement}</b>
      <input onFocus={() => setActif(true)} name="email" type="email" required aria-label="Adresse e-mail" placeholder="Votre adresse e-mail" className="min-h-11 w-full max-w-sm rounded-2xl bg-white px-4 py-2 text-ink" />
      <button disabled={!verif.jeton} className="btn bg-night disabled:opacity-60">S’abonner</button>
      {actif && <div className="flex w-full justify-center">{verif.widget}</div>}
      <p role="status">{message}</p>
    </form>
  )
}
