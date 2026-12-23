import { useSyncExternalStore } from 'react'
import { useReglages } from './reglagesStore'
import { useProduits } from './supabase'

export const PAYS = {
  sn: { nom: 'Sénégal', devise: 'FCFA', moyen: 'Wave' },
  ci: { nom: 'Côte d’Ivoire', devise: 'FCFA', moyen: 'Wave' },
  gn: { nom: 'Guinée', devise: 'GNF', moyen: 'Orange Money' },
}
export type CodePays = keyof typeof PAYS

const lire = (): CodePays => {
  try { const v = localStorage.getItem('siminko-pays'); if (v === 'sn' || v === 'ci' || v === 'gn') return v } catch { /* stockage indisponible */ }
  return 'gn'
}
let actuel = lire()
const abonnes = new Set<() => void>()
export function choisirPays(p: CodePays) {
  actuel = p
  try { localStorage.setItem('siminko-pays', p) } catch { /* stockage indisponible */ }
  abonnes.forEach(f => f())
}
const useChoix = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => actuel)
// Un pays sans numéro reste fermé ; la Guinée est le pays par défaut.
export function usePays(): CodePays {
  const choix = useChoix()
  const reglages = useReglages()
  return reglages[choix] ? choix : 'gn'
}
export const argent = (n: number, devise: string) => `${n.toLocaleString('fr-FR')} ${devise}`

// En Guinée, seuls les produits ayant un prix en GNF sont vendus.
export function useBoutique() {
  const pays = usePays()
  const donnees = useProduits()
  const produits = pays !== 'gn' ? donnees.produits :
    donnees.produits.filter(p => p.prixGnf).map(p => ({ ...p, prix: p.prixGnf!, ancienPrix: undefined }))
  return { ...donnees, produits }
}
