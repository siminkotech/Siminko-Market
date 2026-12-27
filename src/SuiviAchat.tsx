import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

const STATUTS = { a_acheter: 'À acheter', achete: 'Acheté et payé', expedie: 'Expédié', recu: 'Reçu' }
const champ = 'rounded-lg border border-ink/20 bg-white px-2 py-1'
type Cle = { commande_id: number; produit_id: number; taille: string; couleur: string }
type Achat = { numero_achat: string; numero_suivi: string; statut: string }

export default function SuiviAchat({ commande_id, produit_id, taille, couleur, apres }: Cle & { apres?: () => unknown }) {
  const [a, setA] = useState<Achat | null>(null)
  const [message, setMessage] = useState('')

  const [essai, setEssai] = useState(0)
  useEffect(() => {
    void supabase.from('achats').select('numero_achat, numero_suivi, statut')
      .match({ commande_id, produit_id, taille, couleur }).maybeSingle()
      .then(({ data, error }) => {
        if (error) return setMessage('Suivi indisponible : exécutez supabase/achats.sql, puis actualisez.')
        setA(data ?? { numero_achat: '', numero_suivi: '', statut: 'a_acheter' })
      })
  }, [commande_id, produit_id, taille, couleur, essai])

  async function enregistrer(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('achats').upsert({ commande_id, produit_id, taille, couleur, ...a, modifie_le: new Date().toISOString() })
    setMessage(error ? 'Échec de l’enregistrement.' : 'Enregistré')
    if (!error) await apres?.()
  }

  if (!a) return <p role="status">{message || 'Chargement du suivi…'}</p>
  const changer = (cle: keyof Achat, valeur: string) => { setA({ ...a, [cle]: valeur }); setMessage('') }
  return (
    <form onSubmit={enregistrer} className="my-1 flex flex-wrap items-center gap-2">
      <select aria-label="État de l’achat" className={champ} value={a.statut} onChange={e => changer('statut', e.target.value)}>
        {Object.entries(STATUTS).map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
      </select>
      <input aria-label="Numéro de commande fournisseur" placeholder="N° commande fournisseur" maxLength={80} className={champ} value={a.numero_achat} onChange={e => changer('numero_achat', e.target.value)} />
      <input aria-label="Numéro de suivi du colis" placeholder="N° de suivi du colis" maxLength={80} className={champ} value={a.numero_suivi} onChange={e => changer('numero_suivi', e.target.value)} />
      <button className="rounded-lg bg-indigo px-3 py-1 font-semibold text-white">Enregistrer</button><button type="button" onClick={() => { setMessage(''); setEssai(n => n + 1) }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button>
      {a.numero_suivi.trim() && <a className="underline" target="_blank" rel="noreferrer" href={`https://t.17track.net/fr#nums=${encodeURIComponent(a.numero_suivi.trim())}`}>Suivre le colis</a>}
      <span role="status">{message}</span>
    </form>
  )
}
