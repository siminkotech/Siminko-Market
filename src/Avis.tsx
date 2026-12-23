import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from './supabase'

type Ligne = { id: number; nom: string; note: number; texte: string; visible: boolean; cree_le: string }
const etoiles = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n)

export default function Avis({ produit }: { produit: number }) {
  const [liste, setListe] = useState<Ligne[] | null>(null)
  const [connecte, setConnecte] = useState(false)
  const [admin, setAdmin] = useState(false)
  const [message, setMessage] = useState('')

  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('avis').select('id,nom,note,texte,visible,cree_le').eq('produit_id', produit).order('cree_le', { ascending: false }).limit(50)
    setListe(error ? null : data as Ligne[])
  }, [produit])
  useEffect(() => {
    void charger()
    void supabase.auth.getSession().then(async ({ data }) => {
      setConnecte(!!data.session)
      if (data.session) setAdmin(!!(await supabase.rpc('est_admin')).data)
    })
  }, [charger])

  async function publier(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const { error } = await supabase.from('avis').insert({ produit_id: produit, nom: String(f.get('nom')).trim(), note: Number(f.get('note')), texte: String(f.get('texte')).trim() })
    if (error) return setMessage(error.code === '23505' ? 'Vous avez déjà donné votre avis sur ce produit.' : 'Avis non publié. Il faut une commande livrée contenant ce produit.')
    form.reset()
    setMessage('Merci, votre avis est publié.')
    await charger()
  }
  async function basculer(a: Ligne) {
    const { error } = await supabase.from('avis').update({ visible: !a.visible }).eq('id', a.id)
    if (error) setMessage('Modification refusée.')
    else await charger()
  }

  // Table absente (avis.sql non exécuté) : la fiche reste inchangée.
  if (liste === null) return null
  const visibles = liste.filter(a => a.visible)
  const moyenne = visibles.reduce((s, a) => s + a.note, 0) / (visibles.length || 1)
  return (
    <section>
      <h2 className="mb-2 mt-10 text-2xl font-extrabold">Avis clients</h2>
      <p className="mb-3">{visibles.length ? `${moyenne.toFixed(1).replace('.', ',')} sur 5 (${visibles.length} avis)` : 'Aucun avis pour le moment.'}</p>
      {liste.map(a => (
        <article key={a.id} className={`mb-2 rounded-xl bg-white p-4 ${a.visible ? '' : 'opacity-50'}`}>
          <p><b>{a.nom}</b> <span aria-label={`${a.note} sur 5`} className="text-amber-600">{etoiles(a.note)}</span></p>
          <p className="break-words">{a.texte}</p>
          {admin && <button className="mt-1 text-sm underline" onClick={() => void basculer(a)}>{a.visible ? 'Masquer' : 'Réafficher'}</button>}
        </article>
      ))}
      {connecte ? (
        <form onSubmit={publier} className="mt-3 max-w-md space-y-2">
          <p className="font-semibold">Donner mon avis (après livraison)</p>
          <input name="nom" required minLength={2} maxLength={40} aria-label="Nom affiché" placeholder="Nom affiché" className="w-full rounded-lg border border-ink/20 bg-white px-3 py-2" />
          <select name="note" aria-label="Note" defaultValue="5" className="rounded-lg border border-ink/20 bg-white px-3 py-2">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} sur 5</option>)}</select>
          <textarea name="texte" required minLength={3} maxLength={500} aria-label="Votre avis" placeholder="Votre avis" className="w-full rounded-lg border border-ink/20 bg-white px-3 py-2" />
          <button className="rounded-full bg-indigo px-6 py-2 font-semibold text-white">Publier</button>
        </form>
      ) : <p><Link to="/compte" className="underline">Connectez-vous</Link> pour donner votre avis après livraison.</p>}
      <p role="status" className="mt-2 font-semibold">{message}</p>
    </section>
  )
}
