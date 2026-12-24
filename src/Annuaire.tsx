import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

export type Fiche = { id: number; nom: string; pays: string; contact: string; site: string }
const CHAMPS = [['nom', 'Nom'], ['pays', 'Pays'], ['contact', 'Contact'], ['site', 'Site (https://)']] as const

// null : en cours de chargement, ou table absente.
export function useFournisseurs() {
  const [liste, setListe] = useState<Fiche[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('fournisseurs').select('*').order('nom')
    setErreur(!!error)
    if (!error) setListe(data as Fiche[])
  }, [])
  useEffect(() => { void charger() }, [charger])
  return { liste, erreur, charger }
}

export default function Annuaire() {
  const { liste, erreur, charger } = useFournisseurs()
  const [message, setMessage] = useState('')
  async function enregistrer(e: FormEvent<HTMLFormElement>, id?: number) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const lire = (c: string) => String(f.get(c)).trim()
    const v = { nom: lire('nom'), pays: lire('pays'), contact: lire('contact'), site: lire('site') }
    const table = supabase.from('fournisseurs')
    const { error } = await (id ? table.update(v).eq('id', id).select().single() : table.insert(v).select().single())
    setMessage(error ? 'Refusé. Le nom doit être unique et le site commencer par https://.' : 'Enregistré ✓')
    if (error) return
    if (!id) form.reset()
    await charger()
  }
  async function supprimer(x: Fiche) {
    if (!window.confirm(`Supprimer « ${x.nom} » ?`)) return
    const { error } = await supabase.from('fournisseurs').delete().eq('id', x.id)
    setMessage(error ? 'Suppression refusée.' : 'Supprimé ✓')
    await charger()
  }
  if (erreur) return <p role="alert" className="mb-4">Exécutez supabase/fournisseurs.sql dans Supabase, puis actualisez.</p>
  if (!liste) return <p>Chargement…</p>
  return (
    <div className="mb-6 space-y-2">
      <p role="status">{message}</p>
      {[...liste, undefined].map(x => (
        <form key={x ? Object.values(x).join('|') : 'nouveau'} onSubmit={e => void enregistrer(e, x?.id)} className="flex flex-wrap gap-2">
          {CHAMPS.map(([c, label]) => <input key={c} name={c} aria-label={label} placeholder={label} required={c === 'nom'} defaultValue={x?.[c]} className="min-w-0 flex-1" />)}
          <button className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white">{x ? 'Enregistrer' : 'Ajouter'}</button><button type="reset" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button>
          {x && <button type="button" className="text-red-700 underline" onClick={() => void supprimer(x)}>Supprimer</button>}
        </form>
      ))}
    </div>
  )
}
