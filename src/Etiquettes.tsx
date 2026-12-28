import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Info = { produit_id: number; fournisseur: string | null; note: number | null; nb: number; moq?: number; stock_limite?: boolean; verifie?: boolean; documents?: string; ventes?: number }
let attente: Promise<Info[]> | null = null
const lire = () => attente ??= Promise.resolve(supabase.rpc('infos_cartes')).then(({ data, error }) => {
  if (error) attente = null
  return (data ?? []) as Info[]
})

export function useInfos() {
  const [liste, setListe] = useState<Info[]>([])
  useEffect(() => { void lire().then(setListe) }, [])
  return liste
}

const badge = 'rounded-full px-2 py-0.5 font-bold'

export default function Etiquettes({ id }: { id: number }) {
  const liste = useInfos()
  const info = liste.find(i => i.produit_id === id)
  if (!info) return <div className="min-h-5" />
  const nom = info.fournisseur === 'alibaba' ? 'Alibaba' : info.fournisseur === 'aliexpress' ? 'AliExpress' : ''
  // Top vente : parmi les 4 meilleures ventes réelles, à partir de 5 unités.
  const seuil = Math.max(5, liste.map(i => i.ventes ?? 0).sort((a, b) => b - a)[3] ?? 0)
  return (
    <div className="flex min-h-5 flex-wrap items-center gap-1.5 text-xs">
      {(info.ventes ?? 0) >= seuil && <span className={`${badge} bg-orange text-night`}>Top vente</span>}
      {info.verifie && <span className={`${badge} bg-green-100 text-green-800`}>✓ Vendeur vérifié</span>}
      {info.stock_limite && <span className={`${badge} bg-red-100 text-red-800`}>Stock limité</span>}
      {nom && <span className={`${badge} bg-orange-100 text-orange-800`}>Source : {nom}</span>}
      {!!info.nb && <span className="font-semibold text-amber-700">★ {String(info.note).replace('.', ',')} ({info.nb} avis)</span>}
      {!!info.ventes && <span className="text-gris">{info.ventes} vendu{info.ventes > 1 ? 's' : ''}</span>}
      {(info.moq ?? 1) > 1 && <span className="text-gris">Minimum : {info.moq}</span>}
    </div>
  )
}
