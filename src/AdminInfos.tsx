import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase, useProduits } from './supabase'

type F = { moq: number; stock_limite: boolean; verifie: boolean; documents: string }
const vide: F = { moq: 1, stock_limite: false, verifie: false, documents: '' }
const champ = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2'

export default function AdminInfos() {
  const { produits } = useProduits()
  const [admin, setAdmin] = useState<boolean>()
  const [id, setId] = useState(0)
  const [fiche, setFiche] = useState<F>()
  const [etat, setEtat] = useState('')
  useEffect(() => { void supabase.rpc('est_admin').then(({ data }) => setAdmin(!!data)) }, [])
  async function choisir(n: number) {
    setId(n); setFiche(undefined); setEtat('')
    if (!n) return
    const { data, error } = await supabase.from('fiches_infos').select('moq,stock_limite,verifie,documents').eq('produit_id', n).maybeSingle()
    if (error) return setEtat('Exécutez d’abord supabase/infos-produits.sql.')
    setFiche(data ?? vide)
  }
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.from('fiches_infos').upsert({ produit_id: id, moq: Number(f.get('moq')), stock_limite: f.has('stock_limite'), verifie: f.has('verifie'), documents: String(f.get('documents')).trim() })
    setEtat(error ? 'Enregistrement refusé.' : 'Enregistré.')
  }
  if (admin === undefined) return <p className="p-6">Chargement…</p>
  if (!admin) return <p className="p-6">Réservé à l’administrateur. <Link to="/compte" className="underline">Se connecter</Link></p>
  return (
    <main className="mx-auto grid max-w-xl gap-4 p-4">
      <Link to="/admin" className="underline">← Retour à l’administration</Link>
      <h1 className="text-2xl font-extrabold">Informations des produits</h1>
      <label>Produit<select value={id} onChange={e => void choisir(Number(e.target.value))} className={champ}><option value={0}>Choisir…</option>{produits.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}</select></label>
      {fiche && <form key={id} onSubmit={enregistrer} className="grid gap-3 rounded-2xl bg-white p-4">
        <label>Quantité minimale (MOQ, de 1 à 20)<input name="moq" type="number" min={1} max={20} required defaultValue={fiche.moq} className={champ} /></label>
        <label className="flex gap-2"><input name="stock_limite" type="checkbox" defaultChecked={fiche.stock_limite} />Stock limité</label>
        <label className="flex gap-2"><input name="verifie" type="checkbox" defaultChecked={fiche.verifie} />Vendeur vérifié (j’ai contrôlé ce fournisseur)</label>
        <label>Documents, un par ligne : Nom | https://lien<textarea name="documents" rows={4} maxLength={2000} defaultValue={fiche.documents} className={champ} /></label>
        <button className="rounded-lg bg-indigo py-3 font-semibold text-white">Enregistrer</button>
      </form>}
      <p role="status" className="font-semibold">{etat}</p>
    </main>
  )
}
