import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'

export type Reglages = Record<'sn' | 'ci' | 'gn' | 'whatsapp' | 'taux', string>
let valeurs: Reglages = { sn: '', ci: '', gn: '', whatsapp: '', taux: '' }
const abonnes = new Set<() => void>()

export async function chargerReglages() {
  const { data } = await supabase.from('reglages').select('cle, valeur')
  if (!data) return
  valeurs = { ...valeurs, ...Object.fromEntries(data.map(l => [l.cle, l.valeur])) }
  abonnes.forEach(f => f())
}
void chargerReglages()
export const useReglages = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => valeurs)
