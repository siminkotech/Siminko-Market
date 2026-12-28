import { Radio } from './champs'
import Champ from './Champ'
import { User, MessageSquare } from 'lucide-react'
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
        <form onSubmit={publier} className="carte mt-3 max-w-md space-y-4">
          <p className="font-semibold">Donner mon avis (après livraison)</p>
          <Champ label="Nom affiché" icone={User} name="nom" required minLength={2} maxLength={40} autoComplete="nickname" />
          <fieldset><legend className="font-semibold">Note sur 5</legend><div className="flex flex-wrap gap-2">{[5, 4, 3, 2, 1].map(n => <Radio key={n} name="note" value={n} defaultChecked={n === 5} label={`${n} ★`} />)}</div></fieldset>
          <Champ long label="Votre avis" icone={MessageSquare} name="texte" required minLength={3} maxLength={500} rows={3} />
          <button className="btn btn-plein w-full">Publier</button>
        </form>
      ) : <p><Link to="/compte" className="underline">Connectez-vous</Link> pour donner votre avis après livraison.</p>}
      <p role="status" className="mt-2 font-semibold">{message}</p>
    </section>
  )
}
