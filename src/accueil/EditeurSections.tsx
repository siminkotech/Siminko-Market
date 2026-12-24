import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { lireSections, SECTIONS } from './sections'

const petit = 'rounded-lg border border-slate-300 bg-white px-3 py-1 disabled:opacity-30'

export default function EditeurSections() {
  const [liste, setListe] = useState(lireSections())
  const [enregistre, setEnregistre] = useState('')
  const [message, setMessage] = useState('Chargement…')
  useEffect(() => {
    void supabase.from('contenu').select('valeur').eq('cle', 'sections').maybeSingle().then(({ data, error }) => {
      setEnregistre(data?.valeur ?? '')
      setListe(lireSections(data?.valeur))
      setMessage(error ? 'Réglage indisponible : exécutez supabase/contenu.sql.' : '')
    })
  }, [])
  function monter(i: number, sens: number) {
    const l = [...liste]
    ;[l[i], l[i + sens]] = [l[i + sens], l[i]]
    setListe(l)
  }
  async function enregistrer() {
    const valeur = liste.map(s => (s.active ? '' : '-') + s.cle).join(',')
    const { error } = await supabase.from('contenu').upsert({ cle: 'sections', valeur })
    if (!error) setEnregistre(valeur)
    setMessage(error ? 'Enregistrement refusé.' : 'Enregistré ✓ Actualisez la boutique.')
  }
  return (
    <section className="mb-6 grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-xl font-bold">Sections de l’accueil</h2>
      {liste.map((s, i) => (
        <div key={s.cle} className="flex items-center gap-2">
          <label className="flex flex-1 items-center gap-2"><input type="checkbox" checked={s.active} onChange={e => setListe(liste.map(x => x.cle === s.cle ? { ...x, active: e.target.checked } : x))} />{SECTIONS[s.cle]}</label>
          <button type="button" aria-label={`Monter ${SECTIONS[s.cle]}`} disabled={i === 0} onClick={() => monter(i, -1)} className={petit}>↑</button>
          <button type="button" aria-label={`Descendre ${SECTIONS[s.cle]}`} disabled={i === liste.length - 1} onClick={() => monter(i, 1)} className={petit}>↓</button>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="button" onClick={enregistrer} className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">Enregistrer</button>
        <button type="button" onClick={() => { setListe(lireSections(enregistre)); setMessage('') }} className={petit}>Annuler</button>
      </div>
      <p role="status">{message}</p>
    </section>
  )
}
