import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export const LISTES = {
  paiement: { attente: 'En attente', confirme: 'Confirmé (payé)', echoue: 'Échoué' },
  statut: { nouvelle: 'Nouvelle', payee: 'Payée', preparation: 'En préparation', expedition: 'Expédiée', livree: 'Livrée', annulee: 'Annulée' },
}
type Cle = keyof typeof LISTES

export default function Statuts({ c, cles, apres }: { c: { id: number; statut: string; paiement: string }; cles: Cle[]; apres: () => unknown }) {
  const [v, setV] = useState({ statut: c.statut, paiement: c.paiement })
  const [etat, setEtat] = useState('')
  useEffect(() => setV({ statut: c.statut, paiement: c.paiement }), [c.statut, c.paiement])
  const change = cles.some(k => v[k] !== c[k])
  async function enregistrer() {
    setEtat('…')
    const { error } = await supabase.from('commandes').update(Object.fromEntries(cles.filter(k => v[k] !== c[k]).map(k => [k, v[k]]))).eq('id', c.id).select().single()
    setEtat(error ? 'Refusé. Reconnectez-vous puis réessayez.' : '')
    if (!error) await apres()
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      {cles.map(k => <select key={k} aria-label={k} value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })}>{Object.entries(LISTES[k]).map(([code, nom]) => <option key={code} value={code}>{nom}</option>)}</select>)}
      <button type="button" disabled={!change || etat === '…'} onClick={enregistrer} className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-bold text-white disabled:opacity-40">Enregistrer</button>
      <button type="button" disabled={!change} onClick={() => { setV({ statut: c.statut, paiement: c.paiement }); setEtat('') }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold disabled:opacity-40">Annuler</button>
      {etat && <span role="alert">{etat}</span>}
    </span>
  )
}
