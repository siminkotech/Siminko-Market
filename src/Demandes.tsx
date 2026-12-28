import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Pagination, { PAR_PAGE } from './Pagination'
import { supabase } from './supabase'

type D = { id: number; cree_le: string; nom: string; telephone: string; pays: string; lien: string; description: string; quantite: number; statut: string; reponse: string; photo?: string }

export default function Demandes() {
  const [liste, setListe] = useState<D[]>([])
  const [etat, setEtat] = useState('Chargement…')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [statut, setStatut] = useState('')
  const charger = useCallback(async () => {
    let r = supabase.from('demandes').select('*', { count: 'exact' })
    const t = q.replace(/[^\p{L}\p{N} +-]/gu, '').trim()
    if (t) r = r.or(`nom.ilike.%${t}%,telephone.ilike.%${t}%,description.ilike.%${t}%`)
    if (statut) r = r.eq('statut', statut)
    const { data, error, count } = await r.order('id', { ascending: false }).range(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE - 1)
    if (page > 0 && (error || !data?.length)) return setPage(page - 1)
    setListe(data ?? [])
    setTotal(count ?? 0)
    setEtat(error ? 'Demandes indisponibles : exécutez supabase/demandes.sql.' : data.length ? '' : 'Aucune demande trouvée.')
  }, [page, q, statut])
  useEffect(() => { const id = setTimeout(() => void charger(), 250); return () => clearTimeout(id) }, [charger])
  const [images, setImages] = useState<Record<number, string>>({})
  async function voir(id: number, chemin: string) {
    const { data } = await supabase.storage.from('demandes').createSignedUrl(chemin, 600)
    if (!data) return setEtat('Photo indisponible.')
    setImages(i => ({ ...i, [id]: data.signedUrl }))
  }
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
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Rechercher une demande" placeholder="Nom, téléphone ou article" value={q} onChange={e => { setQ(e.target.value); setPage(0) }} className="rounded-lg border border-ink/20 bg-white px-3 py-2" />
        <select aria-label="Filtrer les demandes par statut" value={statut} onChange={e => { setStatut(e.target.value); setPage(0) }} className="rounded-lg border border-ink/20 bg-white px-3 py-2"><option value="">Tous les statuts</option><option>nouvelle</option><option>devis envoyé</option><option>terminée</option></select>
      </div>
      <p role="status">{etat}</p>
      {liste.map(d => (
        <form key={d.id + d.statut + d.reponse} onSubmit={e => repondre(e, d.id)} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <b>N° {d.id} · {d.nom} · {d.telephone} · {d.pays} · {new Date(d.cree_le).toLocaleDateString('fr-FR')}</b>
          <p className="whitespace-pre-line">{d.quantite} × {d.description}</p>
          {d.lien.startsWith('https://') && <a href={d.lien} target="_blank" rel="noreferrer noopener" className="break-all underline">{d.lien}</a>}
          {d.photo && (images[d.id] ? <img src={images[d.id]} alt={`Photo de la demande ${d.id}`} className="max-h-80 max-w-full rounded-lg" /> : <button type="button" onClick={() => void voir(d.id, d.photo!)} className="justify-self-start underline">Voir la photo</button>)}
          <label>Votre devis (prix, frais, délai)<textarea name="reponse" rows={3} maxLength={2000} defaultValue={d.reponse} className="block w-full" /></label>
          <label>Statut <select name="statut" defaultValue={d.statut}><option>nouvelle</option><option>devis envoyé</option><option>terminée</option></select></label>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">Enregistrer</button>
            <button type="reset" className="rounded-lg border border-slate-300 px-4 py-2">Annuler</button>
            {d.reponse && <a href={`https://wa.me/${d.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(`Siminko Market, demande n° ${d.id} : ${d.reponse}`)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-green-700 px-4 py-2 font-semibold text-white">Envoyer par WhatsApp</a>}
          </div>
        </form>
      ))}
      <Pagination page={page} total={total} aller={setPage} />
    </section>
  )
}
