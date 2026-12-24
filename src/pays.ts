import { useSyncExternalStore } from 'react'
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
// Le client choisit librement sa devise. Le paiement reste fermé sans numéro.
export const usePays = useChoix
export const argent = (n: number, devise: string) => `${n.toLocaleString('fr-FR')} ${devise}`

// Sans prix en GNF, un article est montré mais ne peut pas être commandé (prix 0).
export function useBoutique() {
  const pays = usePays()
  const donnees = useProduits()
  const produits = donnees.produits.map(p => {
    if (!p.prixGnf) return { ...p, prix: 0, ancienPrix: undefined, remise: 0, rupture: true }
    if (pays === 'gn') return { ...p, prix: p.prixGnf, ancienPrix: undefined, remise: 0 }
    return { ...p, remise: p.ancienPrix && p.ancienPrix > p.prix ? Math.round((1 - p.prix / p.ancienPrix) * 100) : 0 }
  })
  return { ...donnees, produits }
}
