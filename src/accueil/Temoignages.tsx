import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import Titre from './Titre'

type A = { id: number; nom: string; note: number; texte: string }

// Uniquement les vrais avis visibles (clients dont la commande est livrée).
export default function Temoignages() {
  const [avis, setAvis] = useState<A[]>([])
  useEffect(() => { void supabase.from('avis').select('id,nom,note,texte').eq('visible', true).order('id', { ascending: false }).limit(3).then(({ data }) => setAvis(data ?? [])) }, [])
  return (
    <section>
      <Titre>Avis de nos clients</Titre>
      {avis.length ? <ul className="grid gap-4 md:grid-cols-3">{avis.map(a => (
        <li key={a.id} className="rounded-2xl bg-white p-5 shadow-sm">
          <p aria-label={`Note : ${a.note} sur 5`} className="text-sun">{'★'.repeat(a.note)}{'☆'.repeat(Math.max(0, 5 - a.note))}</p>
          <p className="mt-2">{a.texte}</p><b className="mt-2 block">{a.nom}</b>
        </li>))}</ul>
        : <p className="rounded-2xl bg-white p-3 text-center text-sm text-gris md:p-5 md:text-base">Les avis apparaîtront après les premières livraisons.</p>}
    </section>
  )
}
