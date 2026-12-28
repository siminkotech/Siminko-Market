import { useSyncExternalStore } from 'react'

// Favoris gardés sur cet appareil seulement.
const lire = (): number[] => { try { return JSON.parse(localStorage.getItem('favoris') ?? '[]') as number[] } catch { return [] } }
let liste = lire()
const abonnes = new Set<() => void>()
export function basculerFavori(id: number) {
  liste = liste.includes(id) ? liste.filter(x => x !== id) : [...liste, id]
  try { localStorage.setItem('favoris', JSON.stringify(liste)) } catch { /* stockage indisponible */ }
  abonnes.forEach(f => f())
}
export const useFavoris = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => liste)
