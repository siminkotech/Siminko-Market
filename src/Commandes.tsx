import { useCallback, useEffect, useState } from 'react'
import { argent } from './pays'
import { supabase } from './supabase'

type Commande = { id: number; nom: string; telephone: string; adresse: string; total: number; statut: string; paiement: string; paiement_mode: string; devise: string; pays: string | null; lignes: { quantite: number; produits: { nom: string } | null }[] }

export default function Commandes() {
  const [liste, setListe] = useState<Commande[]>([])
  const [erreur, setErreur] = useState('')
  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('commandes').select('*, lignes(quantite, produits(nom))').order('id', { ascending: false }).limit(50)
    setErreur(error ? 'Impossible de charger les commandes.' : '')
    if (data) setListe(data as Commande[])
  }, [])
  useEffect(() => { void charger() }, [charger])

  async function changer(id: number, valeurs: { statut?: string; paiement?: string }) {
    const { error } = await supabase.from('commandes').update(valeurs).eq('id', id)
    if (error) return setErreur('Modification refusée.')
    await charger()
  }
  const choix = (id: number, cle: 'statut' | 'paiement', valeur: string, options: string[]) => (
    <select aria-label={cle} value={valeur} className="rounded border border-ink/20 p-1" onChange={e => changer(id, { [cle]: e.target.value })}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-extrabold">Commandes</h2>
      <p role="status">{erreur || (!liste.length && 'Aucune commande.')}</p>
      {liste.map(c => (
        <article key={c.id} className="rounded-lg bg-white p-3 text-sm">
          <p className="font-semibold">N° {c.id}, {c.nom}, {argent(c.total, c.devise)} ({c.paiement_mode}, {c.pays})</p>
          <p>{c.telephone}, {c.adresse}</p>
          <p>{c.lignes.map(l => `${l.quantite} × ${l.produits?.nom}`).join(', ')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            Commande {choix(c.id, 'statut', c.statut, ['nouvelle', 'payee', 'preparation', 'expedition', 'livree', 'annulee'])}
            Paiement {choix(c.id, 'paiement', c.paiement, ['attente', 'confirme', 'echoue'])}
          </div>
        </article>
      ))}
    </section>
  )
}
