import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type Compte = { id: string; email: string; nom: string | null; telephone: string | null; admin: boolean; cree_le: string }
const champ = 'min-w-0 flex-1 rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Comptes() {
  const [liste, setListe] = useState<Compte[] | null>(null)
  const [message, setMessage] = useState('')

  const charger = useCallback(async () => {
    const { data, error } = await supabase.rpc('liste_comptes')
    if (error) return setMessage('Chargement impossible. Exécutez supabase/correctif-14-comptes.sql, puis actualisez.')
    setListe(data as Compte[])
  }, [])
  useEffect(() => { void charger() }, [charger])

  async function modifier(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { data, error } = await supabase.rpc('modifier_compte', { p_id: id, p_nom: String(f.get('nom')), p_telephone: String(f.get('telephone')) })
    setMessage(error || !data ? 'Modification refusée.' : 'Enregistré ✓')
    await charger()
  }
  async function supprimer(c: Compte) {
    if (!window.confirm(`Supprimer le compte ${c.email} ? Ses messages et avis seront effacés. Ses commandes sont conservées.`)) return
    const { data, error } = await supabase.rpc('supprimer_compte', { p_id: c.id })
    setMessage(error || !data ? 'Suppression refusée.' : 'Compte supprimé ✓')
    await charger()
  }

  return (
    <div className="space-y-2">
      <p role="status" className="font-semibold">{message || (!liste && 'Chargement…')}</p>
      {liste?.map(c => (
        <form key={`${c.id}-${c.nom}-${c.telephone}`} onSubmit={e => void modifier(e, c.id)} className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-2">
          <p className="w-full break-all text-sm"><b>{c.email}</b>{c.admin && ' (administrateur)'}, créé le {new Date(c.cree_le).toLocaleDateString('fr-FR')}</p>
          <input name="nom" maxLength={80} aria-label="Nom" placeholder="Nom" defaultValue={c.nom ?? ''} className={champ} />
          <input name="telephone" maxLength={20} aria-label="Téléphone" placeholder="Téléphone" defaultValue={c.telephone ?? ''} className={champ} />
          <button className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white">Enregistrer</button>
          {!c.admin && <button type="button" className="text-red-700 underline" onClick={() => void supprimer(c)}>Supprimer</button>}
        </form>
      ))}
    </div>
  )
}
