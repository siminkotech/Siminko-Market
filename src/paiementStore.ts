import { useSyncExternalStore } from 'react'
import type { CodePays } from './pays'

// Le paiement en cours survit à un rechargement : sur téléphone, passer dans
// Orange Money ou Wave peut recharger l'onglet du navigateur.
export type Paiement = {
  nom: string; tel: string; adresse: string; pays: CodePays; etape: 1 | 2 | 3
  lien?: string; titre?: string
  // Commande déjà enregistrée dans la base : le montant affiché vient d'elle.
  commande: { id: number; jeton: string; total: number; code?: string; signature: string; lignes: string[] }
}
const CLE = 'siminko-paiement'
const lire = (): Paiement | null => {
  try {
    const p = JSON.parse(localStorage.getItem(CLE) ?? 'null')
    return p?.commande ? p : null
  } catch { return null }
}
let actuel = lire()
const abonnes = new Set<() => void>()
const abonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f) } }

export const usePaiement = () => useSyncExternalStore(abonner, () => actuel)
export function enregistrerPaiement(p: Paiement | null) {
  actuel = p
  try {
    if (p) localStorage.setItem(CLE, JSON.stringify(p))
    else localStorage.removeItem(CLE)
  } catch { /* stockage indisponible */ }
  abonnes.forEach(f => f())
}
