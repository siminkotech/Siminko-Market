import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

export type Message = { id: number; auteur: 'client' | 'vendeur' | 'ia'; texte: string; cree_le: string }
const NOMS = { client: 'Client', vendeur: 'Siminko Market', ia: 'Message automatique' }

// Conversation d'un client, utilisée par le client et par le vendeur. Actualisée toutes les 5 secondes.
export default function Fil({ client, moi }: { client: string; moi: 'client' | 'vendeur' }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [texte, setTexte] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const relance = useRef(0)
  const liste = useRef<HTMLDivElement>(null)

  async function charger() {
    const { data, error } = await supabase.from('messages').select('id,auteur,texte,cree_le').eq('client_id', client).order('id', { ascending: false }).limit(100)
    if (error) return setErreur('Messagerie indisponible pour le moment.')
    const m = (data as Message[]).reverse()
    setMessages(m)
    // Message resté sans réponse : on redemande une fois le message automatique.
    const d = m.at(-1)
    if (moi === 'client' && d?.auteur === 'client' && relance.current !== d.id && Date.now() - Date.parse(d.cree_le) > 190000) {
      relance.current = d.id
      void supabase.functions.invoke('assistant')
    }
  }
  useEffect(() => {
    setMessages([]); setErreur(''); void charger()
    const t = setInterval(() => { if (!document.hidden) void charger() }, 5000)
    return () => clearInterval(t)
  }, [client])
  const fin = messages.at(-1)?.id
  useEffect(() => { liste.current?.scrollTo(0, liste.current.scrollHeight) }, [fin])

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    if (!texte.trim() || envoi) return
    setEnvoi(true); setErreur('')
    const { error } = await supabase.from('messages').insert({ client_id: client, auteur: moi, texte: texte.trim() })
    if (error) setErreur('Message non envoyé. Réessayez plus tard.')
    else {
      setTexte(''); await charger()
      if (moi === 'client') void supabase.functions.invoke('assistant').then(charger)
    }
    setEnvoi(false)
  }

  return (
    <div>
      <div ref={liste} aria-live="polite" className="max-h-96 min-h-32 space-y-2 overflow-y-auto rounded-lg bg-slate-100 p-3 text-[#0A102F]">
        {!messages.length && <p>Aucun message pour le moment.</p>}
        {messages.map(m => (
          <div key={m.id} className={`w-fit max-w-[85%] rounded-xl p-2 ${m.auteur === moi ? 'ml-auto bg-indigo text-white' : 'bg-white'}`}>
            <p className="text-xs opacity-70">{m.auteur === moi ? 'Vous' : NOMS[m.auteur]}, {new Date(m.cree_le).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</p>
            <p className="whitespace-pre-wrap break-words">{m.texte}</p>
          </div>
        ))}
      </div>
      <form onSubmit={envoyer} className="mt-2 flex gap-2">
        <input value={texte} onChange={e => setTexte(e.target.value)} maxLength={1000} aria-label="Votre message" placeholder="Votre message" className="min-w-0 flex-1 rounded-lg border border-ink/20 bg-white px-3 py-2 text-[#0A102F]" />
        <button disabled={envoi || !texte.trim()} className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white disabled:opacity-50">Envoyer</button>
      </form>
      <p role="alert">{erreur}</p>
    </div>
  )
}
