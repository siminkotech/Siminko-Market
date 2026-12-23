import { useSyncExternalStore } from 'react'
const CLE = 'siminko-panier'
const lire = () => { try { return localStorage.getItem(CLE) ?? '{}' } catch { return '{}' } }
let brut = lire()
const abonnes = new Set<() => void>()
const abonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f) } }

export function usePanier() {
  const texte = useSyncExternalStore(abonner, () => brut)
  return JSON.parse(texte) as Record<string, number>
}
export function changerQuantite(id: number, quantite: number) {
  const p = JSON.parse(brut) as Record<string, number>
  if (quantite > 0) p[id] = Math.min(quantite, 20)
  else delete p[id]
  brut = JSON.stringify(p)
  try { localStorage.setItem(CLE, brut) } catch { /* stockage indisponible */ }
  abonnes.forEach(f => f())
}
export const viderPanier = () => Object.keys(JSON.parse(brut)).forEach(id => changerQuantite(Number(id), 0))
