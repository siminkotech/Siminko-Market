import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type Info = { produit_id: number; fournisseur: string | null; note: number | null; nb: number }
let attente: Promise<Info[]> | null = null
const lire = () => attente ??= Promise.resolve(supabase.rpc('infos_cartes')).then(({ data, error }) => {
  if (error) attente = null
  return (data ?? []) as Info[]
})

export default function Etiquettes({ id }: { id: number }) {
  const [info, setInfo] = useState<Info>()
  useEffect(() => { void lire().then(l => setInfo(l.find(i => i.produit_id === id))) }, [id])
  const nom = info?.fournisseur === 'alibaba' ? 'Alibaba' : info?.fournisseur === 'aliexpress' ? 'AliExpress' : ''
  return (
    <div className="flex min-h-5 flex-wrap items-center gap-2 text-xs">
      {nom && <span className="rounded-full bg-orange-100 px-2 py-0.5 font-bold text-orange-800">Source : {nom}</span>}
      {!!info?.nb && <span className="font-semibold text-amber-700">★ {String(info.note).replace('.', ',')} ({info.nb} avis)</span>}
    </div>
  )
}
