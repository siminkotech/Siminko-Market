import { useEffect, useState } from 'react'
import Fil from './Fil'
import { supabase } from './supabase'

type Conv = { client_id: string; nom: string | null; email: string; telephone: string | null; dernier: string; quand: string; a_traiter: boolean }

export default function Messages() {
  const [liste, setListe] = useState<Conv[]>([])
  const [choix, setChoix] = useState<Conv | null>(null)
  const [erreur, setErreur] = useState('')
  useEffect(() => {
    const charger = async () => {
      if (document.hidden) return
      // Tant que cette page est visible, la réponse automatique vous laisse 3 minutes pour répondre.
      await supabase.rpc('vendeur_present')
      const { data, error } = await supabase.rpc('conversations')
      setErreur(error ? 'Exécutez supabase/messagerie.sql dans Supabase, puis actualisez.' : '')
      if (!error) setListe(data as Conv[])
    }
    void charger()
    const t = setInterval(() => void charger(), 5000)
    return () => clearInterval(t)
  }, [])
  return (
    <section className="grid gap-3 rounded-xl border border-[#E8E7F3] bg-white p-4 md:grid-cols-[18rem_1fr]">
      <div>
        <h1 className="mb-2 text-xl font-bold">Messages</h1>
        <p role="alert">{erreur}</p>
        {!liste.length && !erreur && <p>Aucune conversation.</p>}
        {liste.map(c => (
          <button key={c.client_id} onClick={() => setChoix(c)} className={`block w-full border-b border-[#E8E7F3] p-2 text-left ${choix?.client_id === c.client_id ? 'bg-[#F1F1FA]' : ''}`}>
            <b>{c.nom || c.email}</b>{c.a_traiter && <span className="ml-2 rounded-full bg-[#6C2BD9] px-2 text-xs text-white">à traiter</span>}
            <span className="block truncate text-sm">{c.dernier}</span>
          </button>
        ))}
      </div>
      {choix ? <div><p className="mb-2 font-semibold">{choix.nom || choix.email} {choix.telephone && <a className="underline" href={`tel:${choix.telephone}`}>{choix.telephone}</a>}</p><Fil key={choix.client_id} client={choix.client_id} moi="vendeur" /></div> : <p>Choisissez une conversation.</p>}
    </section>
  )
}
