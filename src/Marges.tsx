import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type Stats = { recette: number; cout: number; sans_cout: number }
const gnf = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} GNF`

export default function Marges() {
  const [jours, setJours] = useState(30)
  const [s, setS] = useState<Stats | null>(null)
  const [erreur, setErreur] = useState(false)
  useEffect(() => {
    let actif = true
    setS(null)
    void supabase.rpc('stats_marges', { p_jours: jours }).then(({ data, error }) => { if (!actif) return; setErreur(!!error); if (!error) setS(data as Stats) })
    return () => { actif = false }
  }, [jours])
  return (
    <section className="mb-4 rounded-xl border border-[#E8E7F3] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">Bénéfice des ventes payées</h2>
        <select aria-label="Période des marges" value={jours} onChange={e => setJours(Number(e.target.value))}>
          {[1, 7, 30, 90, 365].map(n => <option key={n} value={n}>{n === 1 ? 'Aujourd’hui' : `${n} jours`}</option>)}
        </select>
      </div>
      {erreur ? <p role="alert">Exécutez supabase/marges.sql dans Supabase, puis actualisez.</p> : !s ? <p>Calcul…</p> : (
        <>
          <p className="montant text-xl">{gnf(s.recette - s.cout)}</p>
          <p>Ventes comptées : {gnf(s.recette)}. Coûts d’achat : {gnf(s.cout)}.</p>
          {s.sans_cout > 0 && <p className="text-amber-700">{s.sans_cout} ligne(s) exclue(s) : coût ou taux manquant.</p>}
        </>
      )}
    </section>
  )
}
