import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import Grille from './Grille'
import { useBoutique } from './pays'
import { supabase } from './supabase'
import { useContenu } from './contenu'
import Reseaux from './Reseaux'

export function Page() {
  const { contenu } = useContenu()
  const pages: Record<string, [string, [string, string][]]> = {
    faq: ['Questions fréquentes', [['Comment commander ?', contenu.faq1], ['Comment payer ?', contenu.faq2], ['Quand serai-je livré ?', contenu.faq3], ['Comment suivre ma commande ?', contenu.faq4]]],
    'mentions-legales': ['Mentions légales', [['Éditeur', contenu.mentions]]],
    confidentialite: ['Politique de confidentialité', [['Données collectées', contenu.confidentialite]]],
    conditions: ['Conditions d’utilisation', [['Commandes', contenu.conditions]]],
  }
  const [titre, blocs] = pages[useParams().page ?? ''] ?? pages.faq
  return <><h1 className="mb-4 text-3xl font-extrabold">{titre}</h1>{blocs.map(([q, r]) => <details key={q} open className="mb-2 rounded-xl bg-white p-4"><summary className="font-semibold">{q}</summary><p className="mt-2 whitespace-pre-line">{r}</p></details>)}</>
}

export function Contact() {
  const [numero, setNumero] = useState('')
  useEffect(() => { void supabase.from('reglages').select('valeur').eq('cle', 'whatsapp').maybeSingle().then(({ data }) => setNumero(String(data?.valeur ?? '').replace(/\D/g, ''))) }, [])
  return <><h1 className="mb-4 text-3xl font-extrabold">Contact</h1>{numero ? <a href={`https://wa.me/${numero}`} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-indigo px-6 py-3 font-semibold text-white">Écrire sur WhatsApp</a> : <p>Le numéro de contact sera bientôt disponible.</p>}<div className="mt-4 rounded-2xl bg-night px-4 pb-4 pt-1 text-white empty:hidden"><Reseaux /></div></>
}

export function Promotions() {
  const { produits, etat } = useBoutique()
  const liste = produits.filter(p => p.remise)
  return <><h1 className="mb-4 text-3xl font-extrabold">Promotions</h1><p role="status">{etat || (liste.length ? '' : 'Aucune promotion pour le moment.')}</p><Grille liste={liste} /></>
}

export function Abonnement() {
  const [message, setMessage] = useState('')
  const { contenu } = useContenu()
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const { error } = await supabase.from('abonnes').insert({ email: String(new FormData(form).get('email')).trim().toLowerCase() })
    if (error && error.code !== '23505') return setMessage('Inscription impossible pour le moment.')
    form.reset()
    setMessage('Inscription enregistrée.')
  }
  return (
    <form onSubmit={envoyer} className="mx-3 my-4 flex max-w-6xl flex-wrap items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-bleu to-indigo p-4 text-white md:mx-4 md:my-6 md:gap-3 md:p-6 xl:mx-auto">
      <b className="text-lg">{contenu.abonnement}</b>
      <input name="email" type="email" required aria-label="Adresse e-mail" placeholder="Votre adresse e-mail" className="min-h-11 w-full max-w-sm rounded-2xl bg-white px-4 py-2 text-ink" />
      <button className="btn bg-night">S’abonner</button>
      <p role="status">{message}</p>
    </form>
  )
}
