import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type D = { id: number; cree_le: string; nom: string; telephone: string; pays: string; lien: string; description: string; quantite: number; statut: string; reponse: string }

export default function Demandes() {
  const [liste, setListe] = useState<D[]>([])
  const [etat, setEtat] = useState('Chargement…')
  async function charger() {
    const { data, error } = await supabase.from('demandes').select('*').order('id', { ascending: false }).limit(100)
    setListe(data ?? [])
    setEtat(error ? 'Demandes indisponibles : exécutez supabase/demandes.sql.' : data.length ? '' : 'Aucune demande.')
  }
  useEffect(() => { void charger() }, [])
  async function repondre(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault()
    const { error } = await supabase.from('demandes').update(Object.fromEntries(new FormData(e.currentTarget))).eq('id', id)
    if (error) return setEtat('Enregistrement refusé.')
    await charger()
    setEtat('Réponse enregistrée.')
  }
  return (
    <section className="mb-6 grid gap-3">
      <h2 className="text-xl font-bold">Demandes de prix</h2>
      <p role="status">{etat}</p>
      {liste.map(d => (
        <form key={d.id + d.statut + d.reponse} onSubmit={e => repondre(e, d.id)} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <b>N° {d.id} · {d.nom} · {d.telephone} · {d.pays} · {new Date(d.cree_le).toLocaleDateString('fr-FR')}</b>
          <p className="whitespace-pre-line">{d.quantite} × {d.description}</p>
          {d.lien.startsWith('https://') && <a href={d.lien} target="_blank" rel="noreferrer noopener" className="break-all underline">{d.lien}</a>}
          <label>Votre devis (prix, frais, délai)<textarea name="reponse" rows={3} maxLength={2000} defaultValue={d.reponse} className="block w-full" /></label>
          <label>Statut <select name="statut" defaultValue={d.statut}><option>nouvelle</option><option>devis envoyé</option><option>terminée</option></select></label>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">Enregistrer</button>
            <button type="reset" className="rounded-lg border border-slate-300 px-4 py-2">Annuler</button>
            {d.reponse && <a href={`https://wa.me/${d.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(`Siminko Market, demande n° ${d.id} : ${d.reponse}`)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-green-700 px-4 py-2 font-semibold text-white">Envoyer par WhatsApp</a>}
          </div>
        </form>
      ))}
    </section>
  )
}
